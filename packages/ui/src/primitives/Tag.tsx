import * as React from 'react';
import { Pressable, View } from 'react-native';
import { Text } from './Text';

export type TagVariant = 'default' | 'selected' | 'outlined';

export interface TagProps {
  children: React.ReactNode;
  variant?: TagVariant;
  onRemove?: () => void;
  icon?: React.ReactNode;
  size?: 'sm' | 'md';
  className?: string;
  testID?: string;
}

const variantStyles: Record<TagVariant, string> = {
  default: 'bg-muted',
  selected: 'bg-primary',
  outlined: 'border border-input bg-card',
};

const variantText: Record<TagVariant, string> = {
  default: 'text-foreground',
  selected: 'text-primary-foreground',
  outlined: 'text-foreground',
};

const sizeStyles: Record<NonNullable<TagProps['size']>, string> = {
  sm: 'h-6 px-2.5',
  md: 'h-8 px-3',
};

const labelVariant: Record<NonNullable<TagProps['size']>, 'caption' | 'label'> = {
  sm: 'caption',
  md: 'label',
};

export const Tag: React.FC<TagProps> = ({
  children,
  variant = 'default',
  onRemove,
  icon,
  size = 'md',
  className,
  testID,
}) => {
  const base = 'flex-row items-center gap-1.5 rounded-full';
  const cls = [base, variantStyles[variant], sizeStyles[size], className ?? '']
    .filter(Boolean)
    .join(' ');
  const textCls = [variantText[variant], size === 'sm' ? 'text-xs' : 'text-sm', 'font-medium']
    .filter(Boolean)
    .join(' ');

  return (
    <View className={cls} testID={testID}>
      {icon ? <View className="flex-row items-center">{icon}</View> : null}
      <Text variant={labelVariant[size]} className={textCls}>
        {children}
      </Text>
      {onRemove ? (
        <Pressable
          onPress={onRemove}
          accessibilityRole="button"
          accessibilityLabel="Remove tag"
          hitSlop={8}
          className="flex-row items-center px-0.5"
        >
          <Text variant="label" className={variantText[variant] + ' opacity-70'}>
            ×
          </Text>
        </Pressable>
      ) : null}
    </View>
  );
};
