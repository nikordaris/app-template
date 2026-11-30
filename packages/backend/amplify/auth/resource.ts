import { defineAuth } from '@aws-amplify/backend';

import { preTokenGeneration } from './pre-token-generation/resource.js';

/**
 * Email + password sign-up with verification codes (Expo Go-friendly; no Hosted UI). The app
 * client has no secret. `@app/auth` signs in with `USER_PASSWORD_AUTH` over `fetch`; the auth
 * flows it needs are enabled in `amplify/cdk/auth.ts`.
 */
export const auth = defineAuth({
  loginWith: {
    email: {
      verificationEmailStyle: 'CODE',
    },
  },
  accountRecovery: 'EMAIL_ONLY',
  triggers: {
    preTokenGeneration,
  },
});
