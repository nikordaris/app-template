import { AppApiError } from './errors';

export type AppsyncGraphQlResponse<T> = {
  data?: T;
  errors?: ReadonlyArray<{ message: string; path?: ReadonlyArray<string | number> }>;
};

export async function appsyncGraphqlRequest<TData>(
  endpoint: string,
  getAuthToken: () => Promise<string | null>,
  fetchImpl: typeof fetch,
  query: string,
  variables?: Record<string, unknown>,
  refreshAuthToken?: () => Promise<string | null>,
): Promise<TData> {
  const requestOnce = async (token: string) => {
    const authHeader = /^Bearer\s+/i.test(token) ? token : `Bearer ${token}`;
    return fetchImpl(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: authHeader,
      },
      body: JSON.stringify({ query, variables }),
    });
  };

  let token = await getAuthToken();
  if (!token) throw new AppApiError('Not authenticated: missing auth token.');
  let res = await requestOnce(token);

  // Recover once on expired/invalid token by refreshing and retrying.
  if (res.status === 401 && refreshAuthToken) {
    const refreshed = await refreshAuthToken();
    if (refreshed) {
      token = refreshed;
      res = await requestOnce(token);
    }
  }

  let body: AppsyncGraphQlResponse<TData>;
  try {
    body = (await res.json()) as AppsyncGraphQlResponse<TData>;
  } catch (cause) {
    throw new AppApiError(`AppSync response was not JSON (HTTP ${res.status}).`, { cause });
  }

  if (!res.ok) {
    throw new AppApiError(`AppSync HTTP ${res.status}.`, {
      status: res.status,
      graphqlErrors: body.errors,
    });
  }

  if (body.errors?.length) {
    throw new AppApiError(body.errors.map((e) => e.message).join('; '), {
      graphqlErrors: body.errors,
    });
  }

  if (body.data === undefined) {
    throw new AppApiError('AppSync returned no data.');
  }

  return body.data;
}
