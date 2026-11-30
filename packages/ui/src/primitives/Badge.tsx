import * as React from 'react';
import { View } from 'react-native';
import { Text } from './Text';

export type BadgeTone = 'neutral' | 'primary' | 'danger';

export interface BadgeProps {
  label: string;
  tone?: BadgeTone;
  testID?: string;
}

const toneMap: Record<BadgeTone, { container: string; textClass: string }> = {
  neutral: { container: 'bg-card border border-border', textClass: 'text-foreground' },
  primary: { container: 'bg-primary', textClass: 'text-primary-foreground' },
  danger: { container: 'bg-destructive', textClass: 'text-destructive-foreground' },
};

export const Badge: React.FC<BadgeProps> = ({ label, tone = 'neutral', testID }) => {
  const cfg = toneMap[tone];
  return (
    <View className={`px-2 py-1 rounded-sm self-start ${cfg.container}`} testID={testID}>
      <Text variant="caption" weight="semibold" className={cfg.textClass}>
        {label}
      </Text>
    </View>
  );
};
