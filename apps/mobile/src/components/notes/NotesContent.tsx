import { AppIcon, Button, Card, EmptyState, Input, LoadingState, Stack, Text } from '@app/ui';
import { Pressable, ScrollView } from 'react-native';

import type { NoteView } from '@/services/notes/notes';

export type NotesContentProps = {
  notes: NoteView[];
  loading: boolean;
  loadError: boolean;
  draftTitle: string;
  draftBody: string;
  onDraftTitleChange: (value: string) => void;
  onDraftBodyChange: (value: string) => void;
  message: string | null;
  saving: boolean;
  onSave: () => void;
  onDelete: (id: string) => void;
  onRetry: () => void;
};

/** Presentational notes screen body: a composer and the list. Data comes in through props. */
export function NotesContent({
  notes,
  loading,
  loadError,
  draftTitle,
  draftBody,
  onDraftTitleChange,
  onDraftBodyChange,
  message,
  saving,
  onSave,
  onDelete,
  onRetry,
}: NotesContentProps) {
  return (
    <ScrollView contentContainerClassName="gap-6 px-4 py-6">
      <Stack gap={2}>
        <Text variant="display" weight="bold">
          Notes
        </Text>
        <Text variant="body" tone="muted">
          An example feature: replace it with your app&apos;s first screen.
        </Text>
      </Stack>

      <Card>
        <Stack gap={3}>
          <Input
            label="Title"
            value={draftTitle}
            onChangeText={onDraftTitleChange}
            placeholder="What's on your mind?"
          />
          <Input
            label="Details"
            value={draftBody}
            onChangeText={onDraftBodyChange}
            placeholder="Optional"
            multiline
          />
          {message ? (
            <Text variant="caption" className="text-destructive">
              {message}
            </Text>
          ) : null}
          <Button
            label={saving ? 'Saving…' : 'Add note'}
            onPress={onSave}
            disabled={saving}
            fullWidth
          />
        </Stack>
      </Card>

      {loading ? (
        <LoadingState message="Loading notes…" />
      ) : loadError ? (
        <EmptyState
          title="Couldn't load notes"
          description="Check your connection and try again."
          actionLabel="Retry"
          onAction={onRetry}
        />
      ) : notes.length === 0 ? (
        <EmptyState
          icon={<AppIcon name="sparkles" size="lg" tone="muted" />}
          title="No notes yet"
          description="Notes you add show up here, on every device you sign in on."
        />
      ) : (
        <Stack gap={3}>
          {notes.map((note) => (
            <Card key={note.id}>
              <Stack direction="row" gap={3} className="items-start">
                <Stack gap={1} className="flex-1">
                  <Text variant="title" weight="semibold">
                    {note.title}
                  </Text>
                  {note.body ? (
                    <Text variant="body" tone="muted">
                      {note.body}
                    </Text>
                  ) : null}
                </Stack>
                <Pressable
                  onPress={() => onDelete(note.id)}
                  accessibilityRole="button"
                  accessibilityLabel={`Delete ${note.title}`}
                  className="h-8 w-8 items-center justify-center rounded-md active:opacity-70"
                >
                  <AppIcon name="close" size="sm" tone="muted" />
                </Pressable>
              </Stack>
            </Card>
          ))}
        </Stack>
      )}
    </ScrollView>
  );
}
