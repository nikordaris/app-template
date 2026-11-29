import { Screen } from '@app/ui';
import * as React from 'react';
import { Alert } from 'react-native';

import { NotesContent } from '@/components/notes/NotesContent';
import { useNotesStore } from '@/services/notes/notesStore';

const tabEdges = ['top', 'left', 'right'] as const;

/** Composes the notes store with local form state. */
export function NotesScreen() {
  const store = useNotesStore();
  const [draftTitle, setDraftTitle] = React.useState('');
  const [draftBody, setDraftBody] = React.useState('');
  const [message, setMessage] = React.useState<string | null>(null);

  const onSave = () => {
    setMessage(null);
    store.onCreateNote(
      { title: draftTitle, body: draftBody },
      {
        onSuccess: () => {
          setDraftTitle('');
          setDraftBody('');
        },
        onError: setMessage,
      },
    );
  };

  const onDelete = (id: string) => {
    store.onDeleteNote(id, {
      onError: (error) => Alert.alert('Delete failed', error),
    });
  };

  return (
    <Screen edges={tabEdges}>
      <NotesContent
        notes={store.notes}
        loading={store.loading}
        loadError={store.loadError}
        draftTitle={draftTitle}
        draftBody={draftBody}
        onDraftTitleChange={setDraftTitle}
        onDraftBodyChange={setDraftBody}
        message={message}
        saving={store.creating}
        onSave={onSave}
        onDelete={onDelete}
        onRetry={store.onRetry}
      />
    </Screen>
  );
}
