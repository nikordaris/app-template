import { Aspects, CfnResource, RemovalPolicy, type IAspect } from 'aws-cdk-lib';
import type { IConstruct } from 'constructs';

import type { AppEnvironmentConfig } from './config/index.js';
import type { AppBackend } from './types.js';

/**
 * Deletes every resource along with its stack. Amplify already does this for sandboxes; branch
 * deploys otherwise keep each construct's default, so resources whose CDK default is RETAIN (the
 * Cognito user pool, log groups, buckets) survive a stack deletion as orphans.
 */
export class DestroyOnDeleteAspect implements IAspect {
  visit(node: IConstruct): void {
    if (CfnResource.isCfnResource(node)) {
      node.applyRemovalPolicy(RemovalPolicy.DESTROY);
    }
  }
}

/** Applies `DestroyOnDeleteAspect` to the whole backend (nested stacks included) when configured. */
export function configureRemovalPolicy(backend: AppBackend, config: AppEnvironmentConfig): void {
  if (config.destroyOnDelete) {
    Aspects.of(backend.stack).add(new DestroyOnDeleteAspect());
  }
}
