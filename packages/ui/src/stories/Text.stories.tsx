import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { Text } from '../primitives/Text';

const meta = {
  title: 'App UI/Primitives/Text',
  component: Text,
  args: {
    children: 'Body copy',
    variant: 'body' as const,
    tone: 'default' as const,
    weight: 'regular' as const,
  },
} satisfies Meta<typeof Text>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Playground: Story = {};
