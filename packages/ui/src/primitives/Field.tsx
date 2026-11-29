import * as React from 'react';
import { View } from 'react-native';
import { Text } from './Text';

export interface FieldProps {
  /** Label rendered above the control. */
  label?: string;
  /** Optional helper text below the control. */
  helperText?: string;
  /** Error message (overrides helperText). */
  errorText?: string;
  /**
   * In readOnly mode, the control surface is removed and child content is
   * expected to render plain text. Field still owns label + helper styling
   * so view and edit modes share the same vertical rhythm.
   */
  readOnly?: boolean;
  children: React.ReactNode;
  className?: string;
  testID?: string;
}

/**
 * Label + control wrapper used by smart, mode-aware fields (date, time,
 * intent, tags, etc.). Keeps consistent label + helper + error rendering so
 * each field type can stay focused on its own control.
 */
export const Field: React.FC<FieldProps> = ({
  label,
  helperText,
  errorText,
  readOnly = false,
  children,
  className,
  testID,
}) => {
  const cls = ['gap-1', className ?? ''].filter(Boolean).join(' ');
  return (
    <View className={cls} testID={testID}>
      {label ? (
        <Text variant="label" tone="muted" weight="medium">
          {label}
        </Text>
      ) : null}
      {readOnly ? <View className="py-1.5">{children}</View> : children}
      {errorText ? (
        <Text variant="caption" tone="danger">
          {errorText}
        </Text>
      ) : helperText ? (
        <Text variant="caption" tone="muted">
          {helperText}
        </Text>
      ) : null}
    </View>
  );
};
