import type { AppEnvironmentConfig } from './types.js';

function assertResourceTags(tags: Record<string, string>): void {
  for (const [key, value] of Object.entries(tags)) {
    if (!key.trim()) {
      throw new Error('[app-config] resourceTags keys must be non-empty');
    }
    if (!value.trim()) {
      throw new Error(`[app-config] resourceTags[${key}] must be non-empty`);
    }
  }
}

/** Semantic checks beyond TypeScript types — fails synth when misconfigured. */
export function assertValidConfig(config: AppEnvironmentConfig): void {
  assertResourceTags(config.resourceTags);
}
