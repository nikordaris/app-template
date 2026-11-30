import { runtimeConfig, type AppAuthMode } from '@/libs/config/runtime';
import type { AuthAdapter } from './authAdapter';
import { createOidcPkceAuthAdapter } from './oidcPkceAuthAdapter';
import { createPasswordApiAuthAdapter } from './passwordApiAuthAdapter';

export function createAuthAdapter(mode: AppAuthMode = runtimeConfig.authMode): AuthAdapter {
  if (mode === 'oidc_pkce') {
    // The OIDC PKCE adapter is still a stub. Fail fast at boot in production
    // rather than letting a screen call into NotImplementedError later.
    if (!__DEV__) {
      throw new Error(
        'authMode="oidc_pkce" is not implemented; production builds cannot use the OIDC PKCE adapter yet.',
      );
    }
    return createOidcPkceAuthAdapter();
  }
  return createPasswordApiAuthAdapter();
}
