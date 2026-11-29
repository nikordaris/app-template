import * as React from 'react';
import { Image, Text as RNText, useColorScheme, View } from 'react-native';
import { avatarFillColor } from './avatarColors';
import { Text } from './Text';

export interface AvatarProps {
  name: string;
  imageUri?: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  /** Stable key (e.g. user id) for deterministic accent color on initials fallback. */
  colorKey?: string;
  /** Applied to fallback initials when `imageUri` is absent. */
  initialsClassName?: string;
  testID?: string;
}

const sizeMap = {
  sm: 'h-8 w-8',
  md: 'h-10 w-10',
  lg: 'h-14 w-14',
} as const;

const initials = (name: string): string => {
  const parts = name.trim().split(/\s+/).slice(0, 2);
  return parts.map((p) => p[0]?.toUpperCase() ?? '').join('') || '?';
};

export const Avatar: React.FC<AvatarProps> = ({
  name,
  imageUri,
  size = 'md',
  className,
  colorKey,
  initialsClassName,
  testID,
}) => {
  const scheme = useColorScheme();
  const fill = colorKey && !imageUri ? avatarFillColor(colorKey, scheme) : null;
  const cls = [
    sizeMap[size],
    'rounded-full items-center justify-center overflow-hidden',
    fill ? '' : 'border border-border bg-muted',
    className ?? '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <View
      className={cls}
      style={fill ? { backgroundColor: fill.background } : undefined}
      testID={testID}
    >
      {imageUri ? (
        <Image source={{ uri: imageUri }} className="h-full w-full" resizeMode="cover" />
      ) : fill ? (
        <RNText
          className="text-sm font-semibold"
          style={{ color: fill.foreground }}
          testID={testID ? `${testID}-initials` : undefined}
        >
          {initials(name)}
        </RNText>
      ) : (
        <Text variant="label" tone="default" weight="semibold" className={initialsClassName}>
          {initials(name)}
        </Text>
      )}
    </View>
  );
};
