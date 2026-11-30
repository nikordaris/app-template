import type { AppBackend } from './types.js';
import { applyCommonTags } from './tags.js';
import type { CommonTags } from './tags.js';

/** Password auth for `@app/auth`, and V2 pre-token generation so access tokens carry email claims. */
export function configureAuth(backend: AppBackend, tags: CommonTags): void {
  const cfnClient = backend.auth.resources.cfnResources.cfnUserPoolClient;
  const cfnUserPool = backend.auth.resources.cfnResources.cfnUserPool;
  applyCommonTags(cfnClient, tags);
  applyCommonTags(cfnUserPool, tags);

  const existingFlows = cfnClient.explicitAuthFlows;
  cfnClient.explicitAuthFlows = [
    ...new Set([
      ...(Array.isArray(existingFlows) ? existingFlows : []),
      'ALLOW_USER_PASSWORD_AUTH',
      'ALLOW_USER_SRP_AUTH',
      'ALLOW_REFRESH_TOKEN_AUTH',
    ]),
  ];

  const preTokenFn = backend.preTokenGeneration.resources.lambda;
  applyCommonTags(preTokenFn, tags);
  cfnUserPool.userPoolTier = 'ESSENTIALS';
  cfnUserPool.addPropertyDeletionOverride('LambdaConfig.PreTokenGeneration');
  cfnUserPool.addPropertyOverride('LambdaConfig.PreTokenGenerationConfig', {
    LambdaArn: preTokenFn.functionArn,
    LambdaVersion: 'V2_0',
  });
}
