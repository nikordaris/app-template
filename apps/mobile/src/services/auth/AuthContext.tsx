import type { UserId } from '@app/domain';
import {
  AuthRequestError,
  TOKEN_KEYS,
  initialAuthState,
  type AuthState,
  type ConfirmSignUpInput,
  type IdTokenIdentity,
  type SignInInput,
  type SignUpInput,
} from '@app/auth';
import * as React from 'react';
import { AppState, type AppStateStatus } from 'react-native';
import type { AdapterSession } from './authAdapter';
import { createAuthAdapter } from './createAuthAdapter';
import { fetchIdTokenIdentity } from './idTokenIdentity';
import { secureTokenStorage } from './secureTokenStorage';

/** Match password adapter skew so refresh timing is consistent. */
const ACCESS_TOKEN_REFRESH_SKEW_MS = 60_000;
/** Backoff window before retrying a scheduled refresh that failed transiently. */
const TRANSIENT_REFRESH_RETRY_MS = 30_000;

/**
 * Cognito error types that indicate the refresh token itself is no longer
 * usable. Anything else (network failure, 5xx, opaque error) is treated as
 * transient and the caller can retry.
 */
const TERMINAL_COGNITO_ERROR_TYPES: ReadonlySet<string> = new Set([
  'NotAuthorizedException',
  'UserNotFoundException',
  'UserNotConfirmedException',
  'PasswordResetRequiredException',
]);

function isTerminalRefreshError(error: unknown): boolean {
  if (error instanceof AuthRequestError && error.cognitoErrorType) {
    return TERMINAL_COGNITO_ERROR_TYPES.has(error.cognitoErrorType);
  }
  return false;
}

function adapterSessionToAuthState(session: AdapterSession): AuthState {
  if (session.status !== 'signed_in') {
    return {
      status: session.status,
      userId: session.userId,
      accessToken: session.accessToken,
      expiresAt: session.expiresAt,
      error: null,
      idTokenIdentity: null,
    };
  }
  if (session.userId == null) {
    return {
      ...initialAuthState,
      status: 'signed_out',
      error: 'Could not read identity from session token.',
    };
  }
  return {
    status: 'refreshing',
    userId: session.userId,
    accessToken: session.accessToken,
    expiresAt: session.expiresAt,
    error: null,
    idTokenIdentity: null,
  };
}

type AuthContextValue = {
  status: AuthState['status'];
  userId: UserId | null;
  error: string | null;
  idTokenIdentity: IdTokenIdentity | null;
  /** True while a user-initiated sign-in is awaiting network completion. */
  signingIn: boolean;
  signIn: (input: SignInInput) => Promise<void>;
  signUp: (input: SignUpInput) => Promise<void>;
  confirmSignUp: (input: ConfirmSignUpInput) => Promise<void>;
  signOut: () => Promise<void>;
  clearError: () => void;
  /**
   * If the access token is expired or inside the refresh skew window, refreshes via the refresh token.
   * Returns false when refresh cannot produce a signed-in session.
   */
  ensureFreshAccessToken: () => Promise<boolean>;
  /**
   * Reads the current access token from secure storage.
   */
  getAccessToken: () => Promise<string | null>;
  /** Cognito ID token (includes `email` for AppSync identity claims). */
  getIdToken: () => Promise<string | null>;
  /**
   * Refreshes the session (deduped) and returns the new access token, or null on failure.
   */
  refreshAccessToken: () => Promise<string | null>;
  /** Refreshes the session and returns the new ID token for AppSync. */
  refreshIdToken: () => Promise<string | null>;
};

const AuthContext = React.createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = React.useState<AuthState>(initialAuthState);
  const [signingIn, setSigningIn] = React.useState(false);
  const adapter = React.useMemo(() => createAuthAdapter(), []);
  const inflightRefreshRef = React.useRef<Promise<AdapterSession> | null>(null);

  const sessionInfoRef = React.useRef({
    status: state.status,
    expiresAt: state.expiresAt,
  });
  sessionInfoRef.current = { status: state.status, expiresAt: state.expiresAt };

  const doRefresh = React.useCallback(async (): Promise<AdapterSession> => {
    if (inflightRefreshRef.current) return inflightRefreshRef.current;
    const promise = (async () => {
      try {
        const session = await adapter.refreshSession();
        setState(adapterSessionToAuthState(session));
        return session;
      } catch (error) {
        if (isTerminalRefreshError(error)) {
          setState({
            ...initialAuthState,
            status: 'signed_out',
            error: 'Session expired. Sign in again.',
          });
        }
        throw error;
      } finally {
        inflightRefreshRef.current = null;
      }
    })();
    inflightRefreshRef.current = promise;
    return promise;
  }, [adapter]);

  React.useEffect(() => {
    if (state.status !== 'refreshing' || state.accessToken == null) return;
    let cancelled = false;
    void fetchIdTokenIdentity()
      .then((identity) => {
        if (cancelled) return;
        setState((prev) => {
          if (prev.status !== 'refreshing') return prev;
          return { ...prev, status: 'signed_in', idTokenIdentity: identity };
        });
      })
      .catch(async () => {
        if (cancelled) return;
        try {
          await adapter.signOut();
        } catch {
          /* ignore */
        }
        setState({
          ...initialAuthState,
          status: 'signed_out',
          error: 'Could not load account profile.',
        });
      });
    return () => {
      cancelled = true;
    };
  }, [adapter, state.status, state.accessToken]);

  React.useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        const session = await adapter.hydrateSession();
        if (cancelled) return;
        setState((prev) => {
          if (prev.status !== 'unknown') return prev;
          return adapterSessionToAuthState(session);
        });
      } catch (e) {
        if (cancelled) return;
        const message = e instanceof AuthRequestError ? e.message : 'Could not restore session.';
        setState((prev) => {
          if (prev.status !== 'unknown') return prev;
          return { ...initialAuthState, status: 'signed_out', error: message };
        });
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [adapter]);

  React.useEffect(() => {
    if (
      (state.status !== 'signed_in' && state.status !== 'refreshing') ||
      state.expiresAt == null
    ) {
      return;
    }
    const ms = Math.max(5_000, state.expiresAt - Date.now() - ACCESS_TOKEN_REFRESH_SKEW_MS);
    let retryTimer: ReturnType<typeof setTimeout> | null = null;
    const t = setTimeout(() => {
      void doRefresh().catch((error) => {
        // Terminal failures already flipped state to signed_out inside doRefresh.
        // Transient failures (network / 5xx) get one short retry; further retries
        // piggy-back on AppState foreground or the next AppSync 401.
        if (error instanceof AuthRequestError && error.cognitoErrorType) return;
        retryTimer = setTimeout(() => {
          void doRefresh().catch(() => {
            /* terminal handled inside doRefresh; transient ignored */
          });
        }, TRANSIENT_REFRESH_RETRY_MS);
      });
    }, ms);
    return () => {
      clearTimeout(t);
      if (retryTimer) clearTimeout(retryTimer);
    };
  }, [doRefresh, state.status, state.expiresAt]);

  React.useEffect(() => {
    const handler = (next: AppStateStatus) => {
      if (next !== 'active') return;
      const s = sessionInfoRef.current;
      if (s.status !== 'signed_in' && s.status !== 'refreshing') return;
      if (s.expiresAt != null && Date.now() < s.expiresAt - ACCESS_TOKEN_REFRESH_SKEW_MS) return;
      void doRefresh().catch(() => {
        /* terminal handled inside doRefresh; transient ignored */
      });
    };
    const subscription = AppState.addEventListener('change', handler);
    return () => subscription.remove();
  }, [doRefresh]);

  const ensureFreshAccessToken = React.useCallback(async (): Promise<boolean> => {
    const s = sessionInfoRef.current;
    if (s.status !== 'signed_in' && s.status !== 'refreshing') return false;
    const stillFresh =
      s.expiresAt != null && Date.now() < s.expiresAt - ACCESS_TOKEN_REFRESH_SKEW_MS;
    if (stillFresh) return true;
    try {
      const session = await doRefresh();
      return session.status === 'signed_in';
    } catch {
      return false;
    }
  }, [doRefresh]);

  const getAccessToken = React.useCallback(async (): Promise<string | null> => {
    return secureTokenStorage.get(TOKEN_KEYS.AccessToken);
  }, []);

  const getIdToken = React.useCallback(async (): Promise<string | null> => {
    return secureTokenStorage.get(TOKEN_KEYS.IdToken);
  }, []);

  const refreshIdToken = React.useCallback(async (): Promise<string | null> => {
    try {
      const session = await doRefresh();
      if (session.status !== 'signed_in') return null;
      return secureTokenStorage.get(TOKEN_KEYS.IdToken);
    } catch {
      return null;
    }
  }, [doRefresh]);

  const refreshAccessToken = React.useCallback(async (): Promise<string | null> => {
    try {
      const session = await doRefresh();
      return session.status === 'signed_in' ? session.accessToken : null;
    } catch {
      return null;
    }
  }, [doRefresh]);

  const signIn = React.useCallback(
    async (input: SignInInput) => {
      setSigningIn(true);
      setState((s) => ({ ...s, error: null }));
      try {
        const session = await adapter.signIn(input);
        setState(adapterSessionToAuthState(session));
      } catch (e) {
        const message = e instanceof AuthRequestError ? e.message : 'Sign in failed.';
        setState({ ...initialAuthState, status: 'signed_out', error: message });
        throw e;
      } finally {
        setSigningIn(false);
      }
    },
    [adapter],
  );

  const signUp = React.useCallback(
    async (input: SignUpInput) => {
      setState((s) => ({ ...s, error: null }));
      await adapter.signUp(input);
    },
    [adapter],
  );

  const confirmSignUp = React.useCallback(
    async (input: ConfirmSignUpInput) => {
      setState((s) => ({ ...s, error: null }));
      await adapter.confirmSignUp(input);
    },
    [adapter],
  );

  const signOut = React.useCallback(async () => {
    await adapter.signOut();
    setState({ ...initialAuthState, status: 'signed_out' });
  }, [adapter]);

  const clearError = React.useCallback(() => {
    setState((s) => ({ ...s, error: null }));
  }, []);

  const value = React.useMemo<AuthContextValue>(
    () => ({
      status: state.status,
      userId: state.userId,
      error: state.error,
      idTokenIdentity: state.idTokenIdentity,
      signingIn,
      signIn,
      signUp,
      confirmSignUp,
      signOut,
      clearError,
      ensureFreshAccessToken,
      getAccessToken,
      getIdToken,
      refreshAccessToken,
      refreshIdToken,
    }),
    [
      state.status,
      state.userId,
      state.error,
      state.idTokenIdentity,
      signingIn,
      signIn,
      signUp,
      confirmSignUp,
      signOut,
      clearError,
      ensureFreshAccessToken,
      getAccessToken,
      getIdToken,
      refreshAccessToken,
      refreshIdToken,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = React.useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return ctx;
}
