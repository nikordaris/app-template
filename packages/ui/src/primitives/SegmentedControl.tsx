import * as React from 'react';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from './Text';

export interface SegmentedOption {
  value: string;
  label: string;
  icon?: React.ReactNode;
}

export interface SegmentedControlProps {
  options: SegmentedOption[];
  value?: string;
  onChange?: (value: string) => void;
  fullWidth?: boolean;
  testID?: string;
}

// Avoid NativeWind shadow-* utilities here. Toggling them on a Pressable that
// is rendered inside an expo-router layout triggers a CSS-interop race that
// surfaces as `Couldn't find a navigation context.` on press. See
// expo/expo#38191 and nativewind/nativewind#1536.
const styles = StyleSheet.create({
  selectedShadow: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
});

export const SegmentedControl: React.FC<SegmentedControlProps> = ({
  options,
  value: controlledValue,
  onChange,
  fullWidth = false,
  testID,
}) => {
  const [internalValue, setInternalValue] = useState(options[0]?.value ?? '');
  const value = controlledValue ?? internalValue;

  const handleChange = (next: string) => {
    setInternalValue(next);
    onChange?.(next);
  };

  return (
    <View
      className={`flex-row rounded-lg bg-muted p-1 gap-1 ${fullWidth ? 'w-full' : ''}`}
      testID={testID}
    >
      {options.map((option) => {
        const selected = value === option.value;
        return (
          <Pressable
            key={option.value}
            onPress={() => handleChange(option.value)}
            accessibilityRole="button"
            accessibilityState={{ selected }}
            style={selected ? styles.selectedShadow : undefined}
            className={[
              'flex-row h-9 items-center justify-center gap-2 rounded-md px-4',
              fullWidth ? 'flex-1' : '',
              selected ? 'bg-card' : '',
            ]
              .filter(Boolean)
              .join(' ')}
          >
            {option.icon ? <View className="flex-row items-center">{option.icon}</View> : null}
            <Text
              variant="label"
              weight="medium"
              className={selected ? 'text-foreground' : 'text-muted-foreground'}
            >
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
};
