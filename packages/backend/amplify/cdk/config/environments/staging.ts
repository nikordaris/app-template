import type { AppEnvironmentConfig } from '../types.js';

export const appEnvironmentConfig: AppEnvironmentConfig = {
  name: 'staging',
  resourceTags: {
    AppEnvironment: 'staging',
  },
  destroyOnDelete: true,
};
