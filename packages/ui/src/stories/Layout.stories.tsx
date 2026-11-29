import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { View } from 'react-native';
import { IconButton } from '../primitives/IconButton';
import { Screen } from '../primitives/Screen';
import { Stack } from '../primitives/Stack';
import { Text } from '../primitives/Text';

const meta = {
  title: 'App UI/Primitives/Layout',
} satisfies Meta;

export default meta;

type Story = StoryObj<typeof meta>;

export const StackLayouts: Story = {
  render: () => (
    <View className="max-w-md rounded-md border border-border bg-card p-4">
      <Stack gap={4}>
        <Stack gap={2}>
          <Text variant="label" weight="semibold">
            Column (default)
          </Text>
          <Stack gap={2}>
            <View className="h-3 rounded-sm bg-primary" />
            <View className="h-3 rounded-sm bg-muted" />
          </Stack>
        </Stack>
        <Stack direction="row" gap={2} align="center">
          <Text variant="label" weight="semibold">
            Row
          </Text>
          <IconButton label="Add" iconName="plus" size="sm" />
        </Stack>
      </Stack>
    </View>
  ),
};

export const ScreenShell: Story = {
  render: () => (
    <View className="h-[640px] overflow-hidden rounded-lg border border-border">
      <Screen padded>
        <Text variant="title" weight="semibold">
          Screen + SafeArea
        </Text>
        <Text variant="body" tone="muted">
          Uses the same Screen primitive as the mobile app (safe area + bg token).
        </Text>
      </Screen>
    </View>
  ),
};
