import { asUserId } from '@app/domain';
import {
  cognitoSubFromIdToken,
  clearCognitoTokens,
  loadStoredTokenMeta,
  persistCognitoTokens,
  TOKEN_KEYS,
} from '@app/auth';
import type { AuthAdapter, AdapterSession } from './authAdapter';
import { cognitoClient } from './cognitoClient';
import { secureTokenStorage } from './secureTokenStorage';

const REFRESH_SKEW_MS = 60_000;

function signedOut(): AdapterSession {
  return { status: 'signed_out', userId: null, accessToken: null, expiresAt: null };
}

function signedInFromTokens(tokens: {
  accessToken: string;
  idToken: string;
  expiresAt: number;
}): AdapterSession {
  const sub = cognitoSubFromIdToken(tokens.idToken);
  return {
    status: 'signed_in',
    userId: sub ? asUserId(sub) : null,
    accessToken: tokens.accessToken,
    expiresAt: tokens.expiresAt,
  };
}

export function createPasswordApiAuthAdapter(): AuthAdapter {
  return {
    async hydrateSession() {
      const { accessToken, refreshToken, expiresAt } =
        await loadStoredTokenMeta(secureTokenStorage);
      const idToken = await secureTokenStorage.get(TOKEN_KEYS.IdToken);

      if (accessToken && idToken && expiresAt != null && Date.now() < expiresAt - REFRESH_SKEW_MS) {
        return signedInFromTokens({ accessToken, idToken, expiresAt });
      }

      if (refreshToken) {
        try {
          const tokens = await cognitoClient.refresh(refreshToken);
          await persistCognitoTokens(secureTokenStorage, tokens);
          return signedInFromTokens(tokens);
        } catch {
          await clearCognitoTokens(secureTokenStorage);
        }
      }

      await clearCognitoTokens(secureTokenStorage);
      return signedOut();
    },

    async refreshSession() {
      const { refreshToken } = await loadStoredTokenMeta(secureTokenStorage);
      if (!refreshToken) {
        await clearCognitoTokens(secureTokenStorage);
        return signedOut();
      }
      const tokens = await cognitoClient.refresh(refreshToken);
      await persistCognitoTokens(secureTokenStorage, tokens);
      return signedInFromTokens(tokens);
    },

    async signIn(input) {
      const tokens = await cognitoClient.signIn(input);
      await persistCognitoTokens(secureTokenStorage, tokens);
      return signedInFromTokens(tokens);
    },

    async signUp(input) {
      await cognitoClient.signUp(input);
    },

    async confirmSignUp(input) {
      await cognitoClient.confirmSignUp(input);
    },

    async signOut() {
      const access = await secureTokenStorage.get(TOKEN_KEYS.AccessToken);
      if (access) {
        try {
          await cognitoClient.signOut(access);
        } catch (cause) {
          // Local cleanup proceeds regardless; surface a single dev warning so
          // failed server-side sign-outs (and any still-valid refresh tokens
          // on the server) are visible during development.
          if (__DEV__) {
            console.warn(
              '[auth] Cognito GlobalSignOut failed; tokens cleared locally only.',
              cause,
            );
          }
        }
      }
      await clearCognitoTokens(secureTokenStorage);
    },
  };
}
