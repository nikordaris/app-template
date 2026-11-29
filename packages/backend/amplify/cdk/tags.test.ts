import { describe, expect, it } from 'vitest';

import { resolveCommonTags } from './tags.js';

describe('resolveCommonTags', () => {
  it('tags main as prod', () => {
    const tags = resolveCommonTags({ AWS_BRANCH: 'main' });
    expect(tags).toMatchObject({ Stage: 'prod', Environment: 'main', DeploymentType: 'branch' });
  });

  it('tags other branches as nonprod', () => {
    const tags = resolveCommonTags({ AWS_BRANCH: 'staging' });
    expect(tags).toMatchObject({ Stage: 'nonprod', Environment: 'staging' });
  });

  it('tags Amplify PR previews as preview, whatever the branch', () => {
    const tags = resolveCommonTags({ AWS_BRANCH: 'pr-42', AWS_PULL_REQUEST_ID: '42' });
    expect(tags).toMatchObject({
      Stage: 'preview',
      Environment: 'pr-42',
      DeploymentType: 'pr-preview',
    });
  });

  it('tags local deploys as sandbox', () => {
    const tags = resolveCommonTags({ USER: 'nick' });
    expect(tags).toMatchObject({ Stage: 'sandbox', Environment: 'sandbox-nick' });
  });
});
