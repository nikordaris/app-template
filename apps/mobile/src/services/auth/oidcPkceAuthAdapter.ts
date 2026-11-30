import { NotImplementedError } from '@app/auth';
import type { AuthAdapter } from './authAdapter';

/**
 * Placeholder for hosted UI / OIDC PKCE auth path (production).
 * This keeps the provider seam ready while Expo Go continues to use
 * the password API adapter.
 */
export function createOidcPkceAuthAdapter(): AuthAdapter {
  return {
    async hydrateSession() {
      throw new NotImplementedError('OidcPkceAuthAdapter.hydrateSession');
    },
    async refreshSession() {
      throw new NotImplementedError('OidcPkceAuthAdapter.refreshSession');
    },
    async signIn() {
      throw new NotImplementedError('OidcPkceAuthAdapter.signIn');
    },
    async signUp() {
      throw new NotImplementedError('OidcPkceAuthAdapter.signUp');
    },
    async confirmSignUp() {
      throw new NotImplementedError('OidcPkceAuthAdapter.confirmSignUp');
    },
    async signOut() {
      throw new NotImplementedError('OidcPkceAuthAdapter.signOut');
    },
  };
}
