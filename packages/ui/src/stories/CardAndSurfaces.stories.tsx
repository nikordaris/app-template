import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { useState } from 'react';
import { View } from 'react-native';
import { Avatar } from '../primitives/Avatar';
import { Badge } from '../primitives/Badge';
import { Card } from '../primitives/Card';
import { Field } from '../primitives/Field';
import { Input } from '../primitives/Input';
import { Text } from '../primitives/Text';

const meta = {
  title: 'App UI/Primitives/Card & inputs',
} satisfies Meta;

export default meta;

type Story = StoryObj<typeof meta>;

export const CardExample: Story = {
  render: () => (
    <Card className="max-w-md">
      <View className="gap-2">
        <Text variant="title" weight="semibold">
          Card title
        </Text>
        <Text variant="body" tone="muted">
          Card body uses surface tokens and md radius per the Figma Make kit.
        </Text>
        <View className="flex-row flex-wrap gap-2 pt-2">
          <Badge label="Neutral" tone="neutral" />
          <Badge label="Primary" tone="primary" />
          <Badge label="Danger" tone="danger" />
        </View>
      </View>
    </Card>
  ),
};

export const InputExample: Story = {
  render: function InputStory() {
    const [v, setV] = useState('');
    return (
      <View className="max-w-md gap-4">
        <Input
          label="Email"
          value={v}
          onChangeText={setV}
          placeholder="you@example.com"
          helperText="We never share this."
        />
        <Input label="Broken" value="" onChangeText={() => {}} errorText="Something went wrong." />
      </View>
    );
  },
};

export const FieldExample: Story = {
  render: function FieldStory() {
    const [v, setV] = useState('Alex Chen');
    return (
      <View className="max-w-md gap-4">
        <Field label="Display name" helperText="Shown on your profile.">
          <Input value={v} onChangeText={setV} />
        </Field>
        <Field label="Bio" readOnly helperText="Read-only preview.">
          <Text variant="body">Weekend hikes and coffee.</Text>
        </Field>
        <Field label="Email" errorText="Invalid email address.">
          <Input value="not-an-email" onChangeText={() => {}} />
        </Field>
      </View>
    );
  },
};

export const AvatarSizes: Story = {
  render: () => (
    <View className="flex-row flex-wrap items-end gap-4">
      <Avatar name="Alex Chen" size="sm" />
      <Avatar name="Jordan Smith" size="md" />
      <Avatar name="Sam Taylor" size="lg" imageUri="https://i.pravatar.cc/150?u=sam" />
    </View>
  ),
};
