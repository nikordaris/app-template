export type AppEnvironmentName = 'sandbox' | 'staging' | 'production';

/**
 * Per-environment backend settings, picked from the deploy's Stage tag by `resolveAppConfig`.
 * Add a section here when a CDK extension needs settings that differ between environments
 * (queue sizes, alarm thresholds, feature switches), and validate it in `assertValidConfig`.
 */
export type AppEnvironmentConfig = {
  /** Logical environment name — mapped from `tags.Stage` in `resolveAppConfig`. */
  name: AppEnvironmentName;
  /**
   * Extra AWS resource tags applied to resources wired from this config.
   * Set key/value strings here (e.g. cost or ops labels); CDK applies them as-is.
   */
  resourceTags: Record<string, string>;
  /**
   * Delete every resource when the stack is deleted, including ones whose CDK default is RETAIN
   * (Cognito user pool, log groups, buckets). On while nothing needs preserving; turn off for an
   * environment once its data must survive a stack replacement.
   */
  destroyOnDelete: boolean;
};
