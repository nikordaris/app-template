import { appsyncGraphqlRequest } from './appsyncFetch';
import { graphQLOperationName, logAppApiError } from './logAppApiError';
export { parseAwsJson } from './parseAwsJson';

export interface AppApiClientConfig {
  endpoint: string;
  region: string;
  /**
   * Cognito ID token for AppSync. Identity claims (`email`, names) are in the ID token;
   * the access token does not include them unless the pool uses pre-token V2 customization.
   */
  getAuthToken: () => Promise<string | null>;
  refreshAuthToken?: () => Promise<string | null>;
  fetch?: typeof globalThis.fetch;
  /** When false, skips `console.error` for failed requests (defaults to on except in tests). */
  logErrors?: boolean;
  /** Optional hook after a failed request (runs after default console logging when enabled). */
  onError?: (
    error: unknown,
    context: { operation?: string; variables?: Record<string, unknown> },
  ) => void;
}

/**
 * AppSync HTTP client: only `graphql` remains on the surface; use `@app/api/react` hooks per operation.
 */
export interface AppApiClient {
  graphql<TData>(query: string, variables?: Record<string, unknown>): Promise<TData>;
}

export const createAppApiClient = (config: AppApiClientConfig): AppApiClient => {
  void config.region;
  const fetchImpl = config.fetch ?? globalThis.fetch;
  const logErrors = config.logErrors !== false;

  const request = async <T>(query: string, variables?: Record<string, unknown>): Promise<T> => {
    const operation = graphQLOperationName(query);
    const context = { operation, variables };
    try {
      return await appsyncGraphqlRequest<T>(
        config.endpoint,
        config.getAuthToken,
        fetchImpl,
        query,
        variables,
        config.refreshAuthToken,
      );
    } catch (error) {
      if (logErrors) {
        logAppApiError(error, context);
      }
      config.onError?.(error, context);
      throw error;
    }
  };

  return {
    graphql: request,
  };
};
