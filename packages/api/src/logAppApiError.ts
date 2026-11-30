import { AppApiError } from './errors';

export type AppApiLogContext = {
  operation?: string;
  variables?: Record<string, unknown>;
};

/** Best-effort operation name from a GraphQL document string. */
export function graphQLOperationName(query: string): string | undefined {
  const match = /(?:query|mutation|subscription)\s+(\w+)/i.exec(query);
  return match?.[1];
}

function shouldLogByDefault(): boolean {
  if (typeof process !== 'undefined' && process.env.NODE_ENV === 'test') {
    return false;
  }
  return true;
}

/**
 * Logs API failures to the console (Metro / Expo terminal in dev).
 * Skipped when `NODE_ENV === 'test'` unless `force` is true.
 */
export function logAppApiError(
  error: unknown,
  context?: AppApiLogContext,
  options?: { force?: boolean },
): void {
  if (!options?.force && !shouldLogByDefault()) {
    return;
  }

  const label = context?.operation ? `[App API] ${context.operation}` : '[App API]';

  if (error instanceof AppApiError) {
    console.error(label, error.message, {
      status: error.status,
      graphqlErrors: error.graphqlErrors,
      variables: context?.variables,
    });
    const cause = (error as { cause?: unknown }).cause;
    if (cause !== undefined) {
      console.error(label, 'cause:', cause);
    }
    return;
  }

  console.error(label, error, context?.variables != null ? { variables: context.variables } : '');
}
