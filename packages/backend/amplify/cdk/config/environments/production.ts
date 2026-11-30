import type { AppEnvironmentConfig } from '../types.js';

export const appEnvironmentConfig: AppEnvironmentConfig = {
  name: 'production',
  resourceTags: {
    AppEnvironment: 'production',
  },
  /** Turn off before launch, once production data must survive a stack replacement. */
  destroyOnDelete: true,
};
