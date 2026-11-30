import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { View } from 'react-native';
import { Text } from '../primitives/Text';

const meta = {
  title: 'App UI/Tokens/Typography',
  component: Text,
} satisfies Meta<typeof Text>;

export default meta;

type Story = StoryObj<typeof meta>;

export const TypeRamp: Story = {
  render: () => (
    <View className="gap-2">
      <Text variant="display" weight="medium">
        Display (2xl)
      </Text>
      <Text variant="title" weight="medium">
        Title (xl)
      </Text>
      <Text variant="body" weight="medium">
        Body medium
      </Text>
      <Text variant="body" tone="muted">
        Body muted
      </Text>
      <Text variant="label" tone="muted">
        Label
      </Text>
      <Text variant="caption" tone="muted">
        Caption
      </Text>
    </View>
  ),
};

export const Tones: Story = {
  render: () => (
    <View className="gap-2">
      <Text variant="body" tone="default">
        Default tone
      </Text>
      <Text variant="body" tone="muted">
        Muted tone
      </Text>
      <Text variant="body" tone="primary">
        Primary tone
      </Text>
      <Text variant="body" tone="danger">
        Danger tone
      </Text>
    </View>
  ),
};
