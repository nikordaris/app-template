import { AppIcon, AppTabBar } from '@app/ui';
import { router, Tabs } from 'expo-router';
import { BottomTabBarHeightCallbackContext, type BottomTabBarProps } from 'expo-router/tabs';
import { useContext } from 'react';
import type { ColorValue } from 'react-native';

const TAB_ROOT = {
  home: '/home',
  settings: '/settings',
} as const;

type TabName = keyof typeof TAB_ROOT;

/** Re-tapping the focused tab pops its stack back to the tab's root screen. */
function popTabStackToRootOnRetap(tabName: TabName) {
  return ({
    navigation,
  }: {
    navigation: {
      isFocused: () => boolean;
      getState: () => { index: number };
    };
  }) => ({
    tabPress: (e: { preventDefault: () => void }) => {
      if (!navigation.isFocused()) return;
      const state = navigation.getState();
      if (state.index <= 0) return;
      e.preventDefault();
      router.navigate(TAB_ROOT[tabName] as never);
    },
  });
}

/** Expo Router's navigator reports the tab bar height through its own context. */
function TabBar(props: BottomTabBarProps) {
  const onHeightChange = useContext(BottomTabBarHeightCallbackContext);
  return <AppTabBar {...props} onHeightChange={onHeightChange} />;
}

/** AppIcon takes a color string; tab bars pass React Native's broader ColorValue. */
function iconColor(color: ColorValue): string | undefined {
  return typeof color === 'string' ? color : undefined;
}

export default function TabLayout() {
  return (
    <Tabs
      tabBar={(props) => <TabBar {...props} />}
      screenOptions={{
        headerShown: false,
      }}
    >
      <Tabs.Screen
        name="home"
        listeners={popTabStackToRootOnRetap('home')}
        options={{
          title: 'Home',
          tabBarIcon: ({ color, size }) => (
            <AppIcon name="home" color={iconColor(color)} size={size} />
          ),
        }}
      />
      <Tabs.Screen
        name="settings"
        listeners={popTabStackToRootOnRetap('settings')}
        options={{
          title: 'Settings',
          tabBarIcon: ({ color, size }) => (
            <AppIcon name="settings" color={iconColor(color)} size={size} />
          ),
        }}
      />
    </Tabs>
  );
}
