import * as React from 'react';
import { Pressable, Text as RNText, View } from 'react-native';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps {
  /** @deprecated Prefer `children` for parity with Figma Make Button. */
  label?: string;
  children?: React.ReactNode;
  onPress?: () => void;
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  disabled?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  className?: string;
  testID?: string;
}

const variantContainer: Record<ButtonVariant, string> = {
  primary: 'bg-primary active:bg-primary-hover',
  secondary: 'bg-secondary active:bg-secondary-hover',
  ghost: 'bg-transparent active:bg-ghost-hover',
  danger: 'bg-destructive active:opacity-90',
};

const variantText: Record<ButtonVariant, string> = {
  primary: 'text-primary-foreground',
  secondary: 'text-secondary-foreground',
  ghost: 'text-foreground',
  danger: 'text-destructive-foreground',
};

const sizeContainer: Record<ButtonSize, string> = {
  sm: 'h-9 px-3 rounded-md',
  md: 'h-11 px-4 rounded-md',
  lg: 'h-14 px-6 rounded-md',
};

const sizeText: Record<ButtonSize, string> = {
  sm: 'text-sm',
  md: 'text-base',
  lg: 'text-base',
};

export const Button: React.FC<ButtonProps> = ({
  label,
  children,
  onPress,
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  disabled = false,
  leftIcon,
  rightIcon,
  className,
  testID,
}) => {
  const content = children ?? label;
  const containerCls = [
    'items-center justify-center',
    variantContainer[variant],
    sizeContainer[size],
    fullWidth ? 'self-stretch' : 'self-start',
    disabled ? 'opacity-50' : '',
    className ?? '',
  ]
    .filter(Boolean)
    .join(' ');
  const textCls = [
    variantText[variant],
    sizeText[size],
    variant === 'primary' ? 'font-semibold' : 'font-medium',
  ]
    .filter(Boolean)
    .join(' ');
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      className={containerCls}
      testID={testID}
    >
      <View className="flex-row items-center justify-center gap-2">
        {leftIcon}
        <RNText className={textCls}>{content}</RNText>
        {rightIcon}
      </View>
    </Pressable>
  );
};
