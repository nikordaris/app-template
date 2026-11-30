import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { View } from 'react-native';
import { Button } from '../primitives/Button';

const meta = {
  title: 'App UI/Primitives/Button',
  component: Button,
  args: {
    label: 'Button',
    variant: 'primary' as const,
    size: 'md' as const,
    disabled: false,
    fullWidth: false,
  },
} satisfies Meta<typeof Button>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Variants: Story = {
  render: () => (
    <View className="max-w-sm gap-3">
      <Button label="Primary" variant="primary" fullWidth />
      <Button label="Secondary" variant="secondary" fullWidth />
      <Button label="Ghost" variant="ghost" fullWidth />
      <Button label="Danger" variant="danger" fullWidth />
    </View>
  ),
};

export const Sizes: Story = {
  render: () => (
    <View className="flex-row flex-wrap items-center gap-2">
      <Button label="Small" variant="primary" size="sm" />
      <Button label="Medium" variant="primary" size="md" />
      <Button label="Large" variant="primary" size="lg" />
    </View>
  ),
};
