import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { View } from 'react-native';

import { notesFixture } from '@/testing/fixtures/notes';

import { NotesContent } from './NotesContent';

const meta = {
  title: 'Mobile/Notes/NotesContent',
  component: NotesContent,
  decorators: [
    (Story) => (
      <View className="bg-background">
        <Story />
      </View>
    ),
  ],
  args: {
    notes: notesFixture,
    loading: false,
    loadError: false,
    draftTitle: '',
    draftBody: '',
    onDraftTitleChange: () => {},
    onDraftBodyChange: () => {},
    message: null,
    saving: false,
    onSave: () => {},
    onDelete: () => {},
    onRetry: () => {},
  },
} satisfies Meta<typeof NotesContent>;

export default meta;

type Story = StoryObj<typeof meta>;

export const WithNotes: Story = {};

export const Empty: Story = { args: { notes: [] } };

export const Loading: Story = { args: { notes: [], loading: true } };

export const LoadError: Story = { args: { notes: [], loadError: true } };

export const Saving: Story = { args: { draftTitle: 'Call the plumber', saving: true } };

export const ValidationMessage: Story = { args: { message: 'Give the note a title.' } };
