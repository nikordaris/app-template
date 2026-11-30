import * as React from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { createThemedStyles } from '../styles/createThemedStyles';
import type { AppColors } from '../tokens/colors';
import { useAppColors } from '../tokens/colors';

/** UIKit tab bar content band (matches React Navigation's bottom tabs). */
const TAB_BAR_HEIGHT = 49;
const TAB_ROW_PADDING_TOP = 10;
const TAB_ICON_SIZE = 28;
const TAB_LABEL_FONT_SIZE = 12;
const TAB_LABEL_LINE_HEIGHT = 14;
const TAB_ICON_LABEL_GAP = 3;

const styles = StyleSheet.create({
  row: {
    flex: 1,
    flexDirection: 'row',
    paddingTop: TAB_ROW_PADDING_TOP,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-start',
  },
  tabInner: {
    alignItems: 'center',
  },
  label: {
    marginTop: TAB_ICON_LABEL_GAP,
    fontSize: TAB_LABEL_FONT_SIZE,
    lineHeight: TAB_LABEL_LINE_HEIGHT,
    fontWeight: '500',
    textAlign: 'center',
    ...Platform.select({
      android: { includeFontPadding: false },
      default: {},
    }),
  },
});

function createTabBarThemedStyles(colors: AppColors, bottomInset: number) {
  return createThemedStyles({
    root: {
      elevation: 0,
      height: TAB_BAR_HEIGHT + bottomInset,
      paddingBottom: bottomInset,
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: colors.border,
      backgroundColor: colors.card,
    },
    labelActive: {
      color: colors.primary,
    },
    labelInactive: {
      color: colors.mutedForeground,
    },
  });
}

/** The tab options AppTabBar reads: a structural subset of React Navigation's. */
export type AppTabOptions = {
  title?: string;
  tabBarLabel?: unknown;
  tabBarAccessibilityLabel?: string;
  tabBarIcon?: (props: { focused: boolean; color: string; size: number }) => React.ReactNode;
};

/**
 * The tab bar props AppTabBar uses. Structural rather than React Navigation's
 * `BottomTabBarProps`, so the design system doesn't depend on a navigation library version:
 * Expo Router bundles its own copy of React Navigation, whose types never match a separately
 * installed one. The app passes `onHeightChange` from its navigator's height-callback context.
 */
export type AppTabBarProps = {
  state: { index: number; routes: readonly { key: string; name: string; params?: object }[] };
  descriptors: Record<string, { options: AppTabOptions } | undefined>;
  emitter: {
    emit(event: {
      type: 'tabPress' | 'tabLongPress';
      target: string;
      canPreventDefault?: boolean;
    }): object; // carries `defaultPrevented` only for events emitted with `canPreventDefault`
  };
  navigateToTab(routeKey: string): void;
  insets: { bottom: number };
  onHeightChange?: (height: number) => void;
};

function tabLabel(options: AppTabOptions, routeName: string): string {
  const { tabBarLabel, title } = options;
  if (typeof tabBarLabel === 'string') {
    return tabBarLabel;
  }
  if (title) {
    return title;
  }
  return routeName;
}

export const AppTabBar: React.FC<AppTabBarProps> = ({
  state,
  descriptors,
  emitter,
  navigateToTab,
  insets,
  onHeightChange,
}) => {
  const colors = useAppColors();

  const themedStyles = React.useMemo(
    () => createTabBarThemedStyles(colors, insets.bottom),
    [colors, insets.bottom],
  );

  const handleLayout = React.useCallback(
    (height: number) => {
      onHeightChange?.(height);
    },
    [onHeightChange],
  );

  return (
    <View style={themedStyles.root} onLayout={(e) => handleLayout(e.nativeEvent.layout.height)}>
      <View style={styles.row}>
        {state.routes.map((route, index) => {
          const descriptor = descriptors[route.key];
          if (!descriptor) {
            return null;
          }
          const { options } = descriptor;
          const isFocused = state.index === index;
          const iconColor = isFocused ? colors.primary : colors.mutedForeground;
          const label = tabLabel(options, route.name);

          const onPress = () => {
            const event = emitter.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            });
            const prevented = 'defaultPrevented' in event && event.defaultPrevented === true;
            if (!isFocused && !prevented) {
              navigateToTab(route.key);
            }
          };

          const onLongPress = () => {
            emitter.emit({
              type: 'tabLongPress',
              target: route.key,
            });
          };

          return (
            <Pressable
              key={route.key}
              accessibilityRole="button"
              accessibilityState={isFocused ? { selected: true } : {}}
              accessibilityLabel={options.tabBarAccessibilityLabel}
              onPress={onPress}
              onLongPress={onLongPress}
              style={styles.tab}
            >
              <View style={styles.tabInner}>
                {options.tabBarIcon?.({
                  focused: isFocused,
                  color: iconColor,
                  size: TAB_ICON_SIZE,
                })}
                <Text
                  style={[
                    styles.label,
                    isFocused ? themedStyles.labelActive : themedStyles.labelInactive,
                  ]}
                >
                  {label}
                </Text>
              </View>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
};
