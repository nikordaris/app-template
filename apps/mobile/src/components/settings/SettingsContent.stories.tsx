import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { View } from 'react-native';

import { SettingsContent } from './SettingsContent';

const meta = {
  title: 'Mobile/Settings/SettingsContent',
  component: SettingsContent,
  decorators: [
    (Story) => (
      <View className="bg-background">
        <Story />
      </View>
    ),
  ],
  args: {
    email: 'alex@example.com',
    appVersion: '0.0.1',
    signingOut: false,
    onSignOut: () => {},
  },
} satisfies Meta<typeof SettingsContent>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const SigningOut: Story = { args: { signingOut: true } };
