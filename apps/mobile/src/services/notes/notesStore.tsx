import { AppApiError } from '@app/api';
import {
  useCreateNoteMutation,
  useDeleteNoteMutation,
  useListNotesQuery,
} from '@app/api/react/notes';
import * as React from 'react';

import { useAuth } from '@/services/auth/AuthContext';
import { notesFromList, validateNoteTitle, type NoteView } from './notes';

export type NotesMutationCallbacks = {
  onSuccess?: () => void;
  onError?: (message: string) => void;
};

export type NotesStoreApi = {
  notes: NoteView[];
  loading: boolean;
  loadError: boolean;
  creating: boolean;
  onRetry: () => void;
  onCreateNote: (
    input: { title: string; body?: string },
    callbacks?: NotesMutationCallbacks,
  ) => void;
  onDeleteNote: (id: string, callbacks?: NotesMutationCallbacks) => void;
};

const NotesContext = React.createContext<NotesStoreApi | null>(null);

function errorMessage(error: unknown, fallback: string): string {
  return error instanceof AppApiError ? error.message : fallback;
}

/**
 * Data for the notes screen: the list query and `onX` mutation callbacks. Screens never import
 * `@app/api/react` themselves.
 */
export function NotesProvider({ children }: { children: React.ReactNode }) {
  const { status } = useAuth();
  const listQuery = useListNotesQuery({ enabled: status === 'signed_in' });
  const createNote = useCreateNoteMutation();
  const deleteNote = useDeleteNoteMutation();

  const onCreateNote = React.useCallback(
    (input: { title: string; body?: string }, callbacks?: NotesMutationCallbacks) => {
      const checked = validateNoteTitle(input.title);
      if ('error' in checked) {
        callbacks?.onError?.(checked.error);
        return;
      }
      const body = input.body?.trim();
      createNote.mutate(
        { input: { title: checked.title, ...(body ? { body } : {}) } },
        {
          onSuccess: () => callbacks?.onSuccess?.(),
          onError: (error) => callbacks?.onError?.(errorMessage(error, 'Could not save the note.')),
        },
      );
    },
    [createNote],
  );

  const onDeleteNote = React.useCallback(
    (id: string, callbacks?: NotesMutationCallbacks) => {
      deleteNote.mutate(
        { input: { id } },
        {
          onSuccess: () => callbacks?.onSuccess?.(),
          onError: (error) =>
            callbacks?.onError?.(errorMessage(error, 'Could not delete the note.')),
        },
      );
    },
    [deleteNote],
  );

  const { refetch } = listQuery;
  const api = React.useMemo(
    (): NotesStoreApi => ({
      notes: notesFromList(listQuery.data),
      loading: listQuery.isPending,
      loadError: listQuery.isError,
      creating: createNote.isPending,
      onRetry: () => void refetch(),
      onCreateNote,
      onDeleteNote,
    }),
    [
      listQuery.data,
      listQuery.isPending,
      listQuery.isError,
      createNote.isPending,
      refetch,
      onCreateNote,
      onDeleteNote,
    ],
  );

  return <NotesContext.Provider value={api}>{children}</NotesContext.Provider>;
}

export function useNotesStore(): NotesStoreApi {
  const api = React.useContext(NotesContext);
  if (!api) throw new Error('useNotesStore must be used within NotesProvider.');
  return api;
}
