import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { Text, View } from 'react-native';
import { SegmentedControl } from '../primitives/SegmentedControl';
import { Tag } from '../primitives/Tag';
import { useState } from 'react';

const meta = {
  title: 'App UI/Primitives/Tags & segmented controls',
} satisfies Meta;

export default meta;

type Story = StoryObj<typeof meta>;

export const Tags: Story = {
  render: () => (
    <View className="max-w-md gap-3">
      <View className="flex-row flex-wrap gap-2">
        <Tag>Coffee</Tag>
        <Tag variant="selected">Selected</Tag>
        <Tag variant="outlined">Outlined</Tag>
        <Tag onRemove={() => {}}>Removable</Tag>
      </View>
      <View className="flex-row flex-wrap gap-2">
        <Tag size="sm">Small</Tag>
        <Tag size="md">Medium</Tag>
      </View>
    </View>
  ),
};

export const SegmentedControls: Story = {
  render: function SegmentedStory() {
    const [intent, setIntent] = useState('social');
    return (
      <View className="max-w-md gap-4">
        <SegmentedControl
          fullWidth
          value={intent}
          onChange={setIntent}
          options={[
            {
              value: 'social',
              label: 'Social',
              icon: <Text className="text-muted-foreground">◎</Text>,
            },
            {
              value: 'active',
              label: 'Active',
              icon: <Text className="text-muted-foreground">◇</Text>,
            },
            {
              value: 'creative',
              label: 'Creative',
              icon: <Text className="text-muted-foreground">✦</Text>,
            },
          ]}
        />
        <SegmentedControl
          fullWidth
          options={[
            { value: 'today', label: 'Today' },
            { value: 'week', label: 'This week' },
            { value: 'month', label: 'This month' },
          ]}
        />
      </View>
    );
  },
};
