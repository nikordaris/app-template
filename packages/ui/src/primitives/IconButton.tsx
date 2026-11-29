import * as React from 'react';
import { Pressable } from 'react-native';
import { AppIcon, type IconName, type IconTone } from './AppIcon';

export interface IconButtonProps {
  label: string;
  iconName?: IconName;
  icon?: React.ReactNode;
  onPress?: () => void;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'ghost' | 'outline' | 'soft';
  tone?: IconTone;
  disabled?: boolean;
  className?: string;
  testID?: string;
}

const sizeMap = {
  sm: 'h-8 w-8',
  md: 'h-10 w-10',
  lg: 'h-12 w-12',
} as const;

const iconSizeMap = {
  sm: 'sm',
  md: 'md',
  lg: 'lg',
} as const;

const variantMap = {
  ghost: 'bg-transparent active:bg-ghost-hover',
  outline: 'bg-card border border-border active:bg-ghost-hover',
  soft: 'bg-muted active:bg-secondary-hover',
} as const;

export const IconButton: React.FC<IconButtonProps> = ({
  label,
  iconName,
  icon,
  onPress,
  size = 'md',
  variant = 'outline',
  tone = 'primary',
  disabled = false,
  className,
  testID,
}) => {
  const cls = [
    'items-center justify-center rounded-md',
    variantMap[variant],
    sizeMap[size],
    disabled ? 'opacity-50' : '',
    className ?? '',
  ]
    .filter(Boolean)
    .join(' ');
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityLabel={label}
      accessibilityRole="button"
      className={cls}
      testID={testID}
    >
      {icon ?? (iconName ? <AppIcon name={iconName} size={iconSizeMap[size]} tone={tone} /> : null)}
    </Pressable>
  );
};
