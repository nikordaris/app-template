import { mkdtempSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { Manifest } from 'aws-cdk-lib/cloud-assembly-schema';
import { describe, expect, it } from 'vitest';

/**
 * `ampx pipeline-deploy` reads the synthesized asset manifest with the `cdk-assets-lib` that
 * `@aws-amplify/backend-deployer` → `@aws-cdk/toolkit-lib` resolves, not with `aws-cdk-lib`. A
 * stale lock entry there can't read the schema a newer `aws-cdk-lib` writes, and only the deploy
 * fails ("Cloud assembly schema version mismatch"). Load that same copy and read a manifest at
 * `aws-cdk-lib`'s schema version.
 */
function deployerAssetManifest(): { fromFile(path: string): unknown } {
  const fromBackend = createRequire(import.meta.url);
  const fromDeployer = createRequire(fromBackend.resolve('@aws-amplify/backend-deployer'));
  const fromToolkit = createRequire(fromDeployer.resolve('@aws-cdk/toolkit-lib'));
  return fromToolkit('@aws-cdk/cdk-assets-lib').AssetManifest;
}

describe('@app/backend deploy toolchain', () => {
  it("reads asset manifests at aws-cdk-lib's cloud assembly schema version", () => {
    const path = join(mkdtempSync(join(tmpdir(), 'app-cdk-')), 'stack.assets.json');
    writeFileSync(
      path,
      JSON.stringify({ version: Manifest.version(), files: {}, dockerImages: {} }),
    );

    expect(() => deployerAssetManifest().fromFile(path)).not.toThrow();
  });
});
