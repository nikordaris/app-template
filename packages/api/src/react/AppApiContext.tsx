import type { AppApiClient } from '../appsyncClient';
import * as React from 'react';

const AppApiContext = React.createContext<AppApiClient | null>(null);

export function AppApiProvider({
  client,
  children,
}: {
  client: AppApiClient;
  children: React.ReactNode;
}) {
  return <AppApiContext.Provider value={client}>{children}</AppApiContext.Provider>;
}

export function useAppApi(): AppApiClient {
  const client = React.useContext(AppApiContext);
  if (!client) {
    throw new Error('useAppApi must be used within AppApiProvider.');
  }
  return client;
}
