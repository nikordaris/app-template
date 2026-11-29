import type { NoteView } from '@/services/notes/notes';

/** Props-only fixtures for notes stories and tests. */
export const notesFixture: NoteView[] = [
  {
    id: 'note-2',
    title: 'Ideas for the weekend',
    body: 'Farmers market, then the new trail by the lake.',
    createdAt: '2026-11-28T17:30:00.000Z',
  },
  {
    id: 'note-1',
    title: 'Groceries',
    body: null,
    createdAt: '2026-11-27T09:15:00.000Z',
  },
];
