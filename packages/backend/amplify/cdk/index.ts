import { configureAuth } from './auth.js';
import { resolveAppConfig } from './config/resolveConfig.js';
import { tagDataTables } from './data-tables.js';
import { configureRemovalPolicy } from './removal-policy.js';
import { resolveCommonTags } from './tags.js';
import type { AppBackend } from './types.js';

/** CDK extensions applied after `defineBackend` (auth flows, tags, removal policy). */
export function wireCdkExtensions(backend: AppBackend): void {
  const tags = resolveCommonTags();
  const config = resolveAppConfig(tags);

  tagDataTables(backend, tags);
  configureAuth(backend, tags);
  configureRemovalPolicy(backend, config);
}
