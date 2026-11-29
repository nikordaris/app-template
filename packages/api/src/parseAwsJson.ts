import { AppApiError } from './errors';
import { logAppApiError } from './logAppApiError';

export function parseAwsJson<T>(value: unknown, label: string): T {
  if (value == null) {
    const error = new AppApiError(`${label} returned null.`);
    logAppApiError(error, { operation: label });
    throw error;
  }
  if (typeof value === 'string') {
    try {
      return JSON.parse(value) as T;
    } catch {
      const error = new AppApiError(`${label} returned invalid JSON.`);
      logAppApiError(error, { operation: label });
      throw error;
    }
  }
  return value as T;
}
