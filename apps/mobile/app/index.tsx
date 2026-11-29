import { Redirect } from 'expo-router';
import { ActivityIndicator, View } from 'react-native';
import { useAuth } from '@/services/auth/AuthContext';

export default function Index() {
  const { status } = useAuth();

  if (status === 'unknown') {
    return (
      <View className="flex-1 items-center justify-center bg-background">
        <ActivityIndicator />
      </View>
    );
  }

  if (status === 'signed_out') {
    return <Redirect href="/sign-in" />;
  }

  return <Redirect href="/home" />;
}
