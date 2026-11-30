import { Tags } from 'aws-cdk-lib';

export type CommonTags = Record<string, string>;

/**
 * Resolves environment/stage tags for sandbox, branch, and PR-preview deploys. Amplify PR
 * previews build as branch `pr-<N>` with `AWS_PULL_REQUEST_ID` set; they get Stage `preview`,
 * which `resolveAppConfig` maps to the sandbox config.
 */
export function resolveCommonTags(env: NodeJS.ProcessEnv = process.env): CommonTags {
  const branch = env.AWS_BRANCH?.trim();
  const pullRequest = env.AWS_PULL_REQUEST_ID?.trim();
  const sandboxIdentifier =
    env.AMPLIFY_SANDBOX_ID?.trim() ??
    env.AMPLIFY_SANDBOX_IDENTIFIER?.trim() ??
    env.USER?.trim() ??
    'local';
  const environment = pullRequest ? `pr-${pullRequest}` : branch || `sandbox-${sandboxIdentifier}`;
  const stage = pullRequest
    ? 'preview'
    : branch
      ? /^(main|master|prod(uction)?)$/i.test(branch)
        ? 'prod'
        : 'nonprod'
      : 'sandbox';

  return {
    Application: 'my-app',
    Service: 'backend',
    ManagedBy: 'amplify-gen2-cdk',
    Repository: 'my-app',
    Environment: environment,
    Stage: stage,
    DeploymentType: pullRequest ? 'pr-preview' : branch ? 'branch' : 'sandbox',
    Owner: sandboxIdentifier,
  };
}

export function applyCommonTags(target: unknown, tags: CommonTags): void {
  for (const [k, v] of Object.entries(tags)) {
    Tags.of(target as never).add(k, v);
  }
}
