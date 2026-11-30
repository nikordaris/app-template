import { defineBackend } from '@aws-amplify/backend';

import { preTokenGeneration } from './auth/pre-token-generation/resource.js';
import { auth } from './auth/resource.js';
import { wireCdkExtensions } from './cdk/index.js';
import { data } from './data/resource.js';

/**
 * Amplify Gen 2 backend entrypoint.
 * Schema + custom operations: `amplify/data/`. Functions: `amplify/functions/`. CDK wiring:
 * `amplify/cdk/`.
 */
export const backend = defineBackend({
  auth,
  preTokenGeneration,
  data,
});

wireCdkExtensions(backend);
