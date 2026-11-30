import type { AppEnvironmentConfig } from '../types.js';

export const appEnvironmentConfig: AppEnvironmentConfig = {
  name: 'sandbox',
  resourceTags: {
    AppEnvironment: 'sandbox',
  },
  destroyOnDelete: true,
};
