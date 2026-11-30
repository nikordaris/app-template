import { createAppApiClient } from '@app/api';
import { AppApiProvider } from '@app/api/react';
import * as React from 'react';
import { useAuth } from '@/services/auth/AuthContext';
import { runtimeConfig } from '@/libs/config/runtime';

/**
 * Builds the AppSync HTTP client from `useAuth()` closures and provides it via
 * `AppApiProvider`. Lives between `AppQueryProvider` and screens so
 * `useAppApi()` and the React Query hooks in `@app/api/react` share
 * one client per session, with token + refresh sourced from `AuthProvider`.
 */
export function AppApiBridge({ children }: { children: React.ReactNode }) {
  const { getIdToken, refreshIdToken } = useAuth();
  const client = React.useMemo(
    () =>
      createAppApiClient({
        endpoint: runtimeConfig.apiEndpoint,
        region: runtimeConfig.apiRegion,
        getAuthToken: getIdToken,
        refreshAuthToken: refreshIdToken,
      }),
    [getIdToken, refreshIdToken],
  );
  return <AppApiProvider client={client}>{children}</AppApiProvider>;
}
