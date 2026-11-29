import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { AppApiBridge } from '@/services/api/AppApiBridge';
import { AuthProvider } from '@/services/auth/AuthContext';
import { SignedOutCacheReset } from '@/services/auth/SignedOutCacheReset';
import { AppQueryProvider } from '@/services/query/AppQueryProvider';
import '../global.css';

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <AuthProvider>
          <AppQueryProvider>
            <SignedOutCacheReset />
            <AppApiBridge>
              <StatusBar style="auto" />
              <Stack
                screenOptions={{
                  headerShown: false,
                }}
              />
            </AppApiBridge>
          </AppQueryProvider>
        </AuthProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
