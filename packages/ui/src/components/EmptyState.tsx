import * as React from 'react';
import { View } from 'react-native';
import { Button } from '../primitives/Button';
import { Text } from '../primitives/Text';

export interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  className?: string;
  testID?: string;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon,
  title,
  description,
  actionLabel,
  onAction,
  className,
  testID,
}) => {
  return (
    <View className={`items-center justify-center px-4 py-12 ${className ?? ''}`} testID={testID}>
      {icon ? (
        <View className="mb-4 h-16 w-16 items-center justify-center rounded-full bg-muted">
          {icon}
        </View>
      ) : null}
      <Text variant="title" weight="medium" className="mb-2 text-center text-foreground">
        {title}
      </Text>
      <Text variant="label" tone="muted" className="mb-6 max-w-sm text-center">
        {description}
      </Text>
      {actionLabel && onAction ? (
        <Button variant="primary" onPress={onAction} label={actionLabel} />
      ) : null}
    </View>
  );
};
