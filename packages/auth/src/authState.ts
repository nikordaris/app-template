import type { UserId } from '@app/domain';

/**
 * Lifecycle of the auth session. The `'error'` state was removed when the
 * provider was changed to route every error path through `'signed_out'` with
 * a populated `error` string; consumers should branch on `status` alone and
 * surface `error` separately when present.
 */
export type AuthStatus = 'unknown' | 'signed_out' | 'signed_in' | 'refreshing';

/** Claims derived from the Cognito ID token for app profile bootstrap (not the access token). */
export type IdTokenIdentity = {
  email: string;
  firstName: string;
  lastName: string;
  /** Cognito groups (`cognito:groups`), e.g. `DEVTOOLS` for dev-tools users. Empty for most users. */
  groups: string[];
};

export interface AuthState {
  status: AuthStatus;
  userId: UserId | null;
  accessToken: string | null;
  expiresAt: number | null;
  error: string | null;
  /**
   * Populated once ID-token claims are resolved after a signed-in session is established.
   * Cleared on sign-out. While tokens exist but claims are not ready yet, `status` is `refreshing`.
   */
  idTokenIdentity: IdTokenIdentity | null;
}

export const initialAuthState: AuthState = {
  status: 'unknown',
  userId: null,
  accessToken: null,
  expiresAt: null,
  error: null,
  idTokenIdentity: null,
};

export type AuthListener = (state: AuthState) => void;

/**
 * Lightweight in-memory auth state holder. Phase 01 will replace the
 * direct mutation with token refresh wiring; today this exists so the
 * mobile app can mount providers against a stable shape.
 */
export const createAuthStateStore = (): {
  get(): AuthState;
  set(next: AuthState): void;
  subscribe(listener: AuthListener): () => void;
} => {
  let state: AuthState = initialAuthState;
  const listeners = new Set<AuthListener>();
  return {
    get: () => state,
    set(next) {
      state = next;
      for (const listener of listeners) listener(state);
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
};
