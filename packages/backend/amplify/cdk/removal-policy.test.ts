import { App, NestedStack, Stack } from 'aws-cdk-lib';
import { Template } from 'aws-cdk-lib/assertions';
import { UserPool } from 'aws-cdk-lib/aws-cognito';
import { LogGroup } from 'aws-cdk-lib/aws-logs';
import { describe, expect, it } from 'vitest';

import type { AppEnvironmentConfig } from './config/index.js';
import { configureRemovalPolicy } from './removal-policy.js';
import type { AppBackend } from './types.js';

/** A root stack with a nested stack, like Amplify's; both hold resources CDK retains by default. */
function buildBackend() {
  const app = new App();
  const stack = new Stack(app, 'Root');
  const nested = new NestedStack(stack, 'Auth');
  new UserPool(nested, 'UserPool');
  new LogGroup(stack, 'Logs');
  return { stack, nested, backend: { stack } as unknown as AppBackend };
}

const policies = (stack: Stack) =>
  Object.values(
    Template.fromStack(stack).toJSON().Resources as Record<
      string,
      { Type: string; DeletionPolicy?: string }
    >,
  )
    .filter((r) => r.Type === 'AWS::Cognito::UserPool' || r.Type === 'AWS::Logs::LogGroup')
    .map((r) => r.DeletionPolicy);

// Synthesizing CDK stacks is slow on a cold CI runner, well past Vitest's 5s default.
describe('@app/backend removal policy', { timeout: 30_000 }, () => {
  it('deletes resources CDK would retain, in nested stacks too, when destroyOnDelete is on', () => {
    const { stack, nested, backend } = buildBackend();
    configureRemovalPolicy(backend, { destroyOnDelete: true } as AppEnvironmentConfig);
    expect(policies(nested)).toEqual(['Delete']);
    expect(policies(stack)).toEqual(['Delete']);
  });

  it("keeps CDK's defaults when destroyOnDelete is off", () => {
    const { stack, nested, backend } = buildBackend();
    configureRemovalPolicy(backend, { destroyOnDelete: false } as AppEnvironmentConfig);
    expect(policies(nested)).toEqual(['Retain']);
    expect(policies(stack)).toEqual(['Retain']);
  });
});
