import { describe, expect, it } from 'vitest';

import { assertValidConfig } from './assertValidConfig.js';
import { appEnvironmentConfig as productionConfig } from './environments/production.js';
import { appEnvironmentConfig as sandboxConfig } from './environments/sandbox.js';
import { appEnvironmentConfig as stagingConfig } from './environments/staging.js';
import { resolveAppConfig } from './resolveConfig.js';
import type { AppEnvironmentConfig } from './types.js';

describe('@app/backend environment config', () => {
  describe('resolveAppConfig', () => {
    it('maps sandbox Stage to sandbox config', () => {
      expect(resolveAppConfig({ Stage: 'sandbox' }).name).toBe('sandbox');
    });

    it('maps nonprod Stage to staging config', () => {
      expect(resolveAppConfig({ Stage: 'nonprod' }).name).toBe('staging');
    });

    it('maps preview Stage (Amplify PR previews) to sandbox config', () => {
      expect(resolveAppConfig({ Stage: 'preview' }).name).toBe('sandbox');
    });

    it('maps prod Stage to production config', () => {
      expect(resolveAppConfig({ Stage: 'prod' }).name).toBe('production');
    });
  });

  describe('assertValidConfig', () => {
    it('passes on shipped sandbox, staging, and production configs', () => {
      expect(() => assertValidConfig(sandboxConfig)).not.toThrow();
      expect(() => assertValidConfig(stagingConfig)).not.toThrow();
      expect(() => assertValidConfig(productionConfig)).not.toThrow();
    });

    it('throws when resourceTags contain an empty value', () => {
      const bad: AppEnvironmentConfig = {
        ...sandboxConfig,
        resourceTags: { AppEnvironment: '' },
      };
      expect(() => assertValidConfig(bad)).toThrow(/resourceTags\[AppEnvironment\]/);
    });
  });
});
