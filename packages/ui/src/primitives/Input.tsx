import * as React from 'react';
import { TextInput, View } from 'react-native';
import { Text } from './Text';

export interface InputProps {
  value: string;
  onChangeText?: (next: string) => void;
  placeholder?: string;
  label?: string;
  helperText?: string;
  errorText?: string;
  secureTextEntry?: boolean;
  autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters';
  keyboardType?: 'default' | 'email-address' | 'numeric' | 'phone-pad';
  /**
   * When true, render the value as static text instead of an editable field.
   * Used by view mode of forms that share a layout with edit mode.
   */
  readOnly?: boolean;
  multiline?: boolean;
  className?: string;
  testID?: string;
}

export const Input: React.FC<InputProps> = ({
  value,
  onChangeText,
  placeholder,
  label,
  helperText,
  errorText,
  secureTextEntry,
  autoCapitalize = 'none',
  keyboardType = 'default',
  readOnly = false,
  multiline = false,
  className,
  testID,
}) => {
  const hasError = Boolean(errorText);
  const fieldCls = [
    'rounded-md border bg-card px-3 py-3 text-base text-foreground',
    multiline ? 'min-h-[88px]' : '',
    hasError ? 'border-destructive' : 'border-input',
    className ?? '',
  ]
    .filter(Boolean)
    .join(' ');
  const readOnlyCls = [
    'rounded-md border border-transparent bg-transparent px-0 py-1.5',
    className ?? '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <View className="gap-1">
      {label ? (
        <Text variant="label" tone="muted" weight="medium">
          {label}
        </Text>
      ) : null}
      {readOnly ? (
        <View className={readOnlyCls}>
          <Text variant="body" tone={value ? 'default' : 'muted'} testID={testID}>
            {value || placeholder || '—'}
          </Text>
        </View>
      ) : (
        <TextInput
          className={fieldCls}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          secureTextEntry={secureTextEntry}
          autoCapitalize={autoCapitalize}
          keyboardType={keyboardType}
          multiline={multiline}
          textAlignVertical={multiline ? 'top' : 'center'}
          testID={testID}
        />
      )}
      {hasError ? (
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
