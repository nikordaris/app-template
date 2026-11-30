import { focusManager, QueryClient, QueryClientProvider } from '@tanstack/react-query';
import * as React from 'react';
import { AppState, type AppStateStatus } from 'react-native';

/** Shared defaults for the app `QueryClient` (used by `AuthProvider` shell and `AppQueryProvider`). */
export function createAppQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 60_000,
        gcTime: 5 * 60_000,
        retry: 1,
        refetchOnWindowFocus: true,
      },
    },
  });
}

function useReactNativeFocusManager() {
  React.useEffect(() => {
    const onAppStateChange = (status: AppStateStatus) => {
      focusManager.setFocused(status === 'active');
    };
    const subscription = AppState.addEventListener('change', onAppStateChange);
    return () => subscription.remove();
  }, []);
}

export function AppQueryProvider({ children }: { children: React.ReactNode }) {
  const [client] = React.useState(createAppQueryClient);
  useReactNativeFocusManager();
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}
