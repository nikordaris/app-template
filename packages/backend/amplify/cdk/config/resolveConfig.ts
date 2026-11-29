import type { CommonTags } from '../tags.js';

import { assertValidConfig } from './assertValidConfig.js';
import { appEnvironmentConfig as productionConfig } from './environments/production.js';
import { appEnvironmentConfig as sandboxConfig } from './environments/sandbox.js';
import { appEnvironmentConfig as stagingConfig } from './environments/staging.js';
import type { AppEnvironmentConfig } from './types.js';

export function resolveAppConfig(tags: CommonTags): AppEnvironmentConfig {
  const config =
    tags.Stage === 'prod'
      ? productionConfig
      : tags.Stage === 'nonprod'
        ? stagingConfig
        : sandboxConfig;
  assertValidConfig(config);
  console.warn(`[app-config] env=${config.name} stage=${tags.Stage}`);
  return config;
}
