import * as React from 'react';
import { View } from 'react-native';
import type { Edge } from 'react-native-safe-area-context';
import { SafeAreaView } from 'react-native-safe-area-context';

export interface ScreenProps {
  children?: React.ReactNode;
  padded?: boolean;
  className?: string;
  testID?: string;
  /** When set, forwarded to SafeAreaView (e.g. omit bottom with bottom tab bars). */
  edges?: ReadonlyArray<Edge>;
  /**
   * Background on the outer SafeAreaView (fills behind the status bar).
   * Use `bg-card` with a full-bleed header so the top inset matches the header surface.
   */
  rootClassName?: string;
}

export const Screen: React.FC<ScreenProps> = ({
  children,
  padded = true,
  className,
  testID,
  edges,
  rootClassName,
}) => {
  const padCls = padded ? 'px-5 py-4' : '';
  const safeAreaCls = rootClassName ?? 'bg-bg';
  return (
    <SafeAreaView className={`flex-1 ${safeAreaCls}`} edges={edges} testID={testID}>
      <View className={`flex-1 ${padCls} ${className ?? ''}`.trim()}>{children}</View>
    </SafeAreaView>
  );
};
