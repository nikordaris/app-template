import type { AuthStatus } from '@app/auth';
import { Redirect, Stack, useFocusEffect } from 'expo-router';
import * as React from 'react';
import { ActivityIndicator, View } from 'react-native';
import { useAuth } from '@/services/auth/AuthContext';

function hasAuthedSession(status: AuthStatus): boolean {
  return status === 'signed_in' || status === 'refreshing';
}

/**
 * Signed-in segment: children (e.g. `(tabs)` and future non-tab stacks) share
 * session + token refresh gating so deep links cannot bypass auth.
 */
export default function AppShellLayout() {
  const { status, ensureFreshAccessToken } = useAuth();
  const authed = hasAuthedSession(status);
  // `refreshFailed` is only set by a failed token check, so a fresh sign-in never starts blocked
  // (a stale "blocked" flag used to bounce /home back to /sign-in and remount the tabs).
  const [tokenReady, setTokenReady] = React.useState(false);
  const [refreshFailed, setRefreshFailed] = React.useState(false);

  React.useEffect(() => {
    if (!authed) {
      setTokenReady(false);
      setRefreshFailed(false);
      return;
    }
    setRefreshFailed(false);
    setTokenReady(false);
    void ensureFreshAccessToken().then((ok) => {
      setTokenReady(ok);
      setRefreshFailed(!ok);
    });
  }, [authed, status, ensureFreshAccessToken]);

  useFocusEffect(
    React.useCallback(() => {
      if (!authed) return;
      void ensureFreshAccessToken().then((ok) => {
        if (!ok) setRefreshFailed(true);
      });
    }, [authed, ensureFreshAccessToken]),
  );

  if (status === 'unknown') {
    return (
      <View className="flex-1 items-center justify-center bg-background">
        <ActivityIndicator />
      </View>
    );
  }

  if (!authed || refreshFailed) {
    return <Redirect href="/sign-in" />;
  }

  if (!tokenReady) {
    return (
      <View className="flex-1 items-center justify-center bg-background">
        <ActivityIndicator />
      </View>
    );
  }

  return (
    <Stack
      screenOptions={{
        headerShown: false,
      }}
    />
  );
}
