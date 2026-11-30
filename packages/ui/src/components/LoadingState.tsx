import * as React from 'react';
import { ActivityIndicator, View } from 'react-native';
import { Text } from '../primitives/Text';
import { useAppColors } from '../tokens/colors';

export interface LoadingStateProps {
  message?: string;
  className?: string;
  testID?: string;
}

export const LoadingState: React.FC<LoadingStateProps> = ({
  message = 'Loading...',
  className,
  testID,
}) => {
  const colors = useAppColors();
  return (
    <View className={`items-center justify-center px-4 py-12 ${className ?? ''}`} testID={testID}>
      <View className="mb-4">
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
      <Text variant="label" tone="muted" className="text-center">
        {message}
      </Text>
    </View>
  );
};
