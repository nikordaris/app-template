import { defineFunction } from '@aws-amplify/backend';

/** Adds `email` (and related claims) to access + ID tokens from Cognito user attributes. */
export const preTokenGeneration = defineFunction({
  name: 'pre-token-generation',
  entry: './handler.ts',
  resourceGroupName: 'auth',
  timeoutSeconds: 10,
});
