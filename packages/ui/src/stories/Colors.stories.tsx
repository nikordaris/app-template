import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { Text, View } from 'react-native';

const meta = {
  title: 'App UI/Tokens/Colors',
  component: View,
} satisfies Meta;

export default meta;

type Story = StoryObj<typeof meta>;

function Swatch({ label, bgClass, fgClass }: { label: string; bgClass: string; fgClass: string }) {
  return (
    <View className={`h-14 flex-row items-center justify-between rounded-md px-4 ${bgClass}`}>
      <Text className={`font-medium ${fgClass}`}>{label}</Text>
      <Text className={`text-sm opacity-90 ${fgClass}`}>Aa</Text>
    </View>
  );
}

export const CorePalette: Story = {
  render: () => (
    <View className="max-w-md gap-3">
      <Swatch label="Primary" bgClass="bg-primary" fgClass="text-primary-foreground" />
      <Swatch label="Secondary" bgClass="bg-secondary" fgClass="text-secondary-foreground" />
      <Swatch label="Muted surface" bgClass="bg-muted" fgClass="text-muted-foreground" />
      <Swatch label="Destructive" bgClass="bg-destructive" fgClass="text-destructive-foreground" />
      <Swatch label="Accent" bgClass="bg-accent" fgClass="text-accent-foreground" />
    </View>
  ),
};

export const StatusPalette: Story = {
  render: () => (
    <View className="max-w-md gap-3">
      <Swatch label="Success" bgClass="bg-status-success-bg" fgClass="text-status-success" />
      <Swatch label="Warning" bgClass="bg-status-warning-bg" fgClass="text-status-warning" />
      <Swatch label="Info" bgClass="bg-status-info-bg" fgClass="text-status-info" />
    </View>
  ),
};
