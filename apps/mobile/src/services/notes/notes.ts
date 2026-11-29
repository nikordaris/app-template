import type { ListNotesQuery } from '@app/api/generated';

export type NoteView = {
  id: string;
  title: string;
  body: string | null;
  createdAt: string;
};

/** Maps the `listNotes` response to view rows, newest first, skipping null entries. */
export function notesFromList(data: ListNotesQuery | undefined): NoteView[] {
  const items = data?.listNotes?.items ?? [];
  return items
    .flatMap((item) =>
      item
        ? [{ id: item.id, title: item.title, body: item.body ?? null, createdAt: item.createdAt }]
        : [],
    )
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

/** Trimmed title, or an error message when it can't be saved. */
export function validateNoteTitle(title: string): { title: string } | { error: string } {
  const trimmed = title.trim();
  if (!trimmed) return { error: 'Give the note a title.' };
  if (trimmed.length > 200) return { error: 'Keep the title under 200 characters.' };
  return { title: trimmed };
}
