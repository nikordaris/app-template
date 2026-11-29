import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { useState } from 'react';
import { View } from 'react-native';
import { AppTabBar, type AppTabBarProps } from '../components/AppTabBar';
import { AppIcon } from '../primitives/AppIcon';

const meta = {
  title: 'App UI/Components/AppTabBar',
} satisfies Meta;

export default meta;

type Story = StoryObj<typeof meta>;

const routeNames = ['home', 'calendar', 'profile'] as const;

function MockTabBar() {
  const [index, setIndex] = useState(0);
  const routes = routeNames.map((name) => ({
    key: `${name}-tab`,
    name,
    params: undefined,
  }));

  const state = {
    index,
    routes,
    routeNames: [...routeNames],
    type: 'tab' as const,
    stale: false,
    key: 'tab',
  } as AppTabBarProps['state'];

  const descriptors = Object.fromEntries(
    routes.map((route) => [
      route.key,
      {
        options: {
          title: route.name.charAt(0).toUpperCase() + route.name.slice(1),
          tabBarIcon: ({ color }: { color: string }) => (
            <AppIcon name={route.name} color={color} size={22} />
          ),
        },
        route,
        navigation: {} as never,
      },
    ]),
  ) as unknown as AppTabBarProps['descriptors'];

  const emitter: AppTabBarProps['emitter'] = {
    emit: () => ({ defaultPrevented: false }),
  };
  const navigateToTab = (routeKey: string) => {
    const next = routes.findIndex((r) => r.key === routeKey);
    if (next >= 0) setIndex(next);
  };

  return (
    <View className="min-h-[200px] justify-end bg-background">
      <AppTabBar
        state={state}
        descriptors={descriptors}
        emitter={emitter}
        navigateToTab={navigateToTab}
        insets={{ bottom: 0 }}
      />
    </View>
  );
}

export const Default: Story = {
  render: () => <MockTabBar />,
};
