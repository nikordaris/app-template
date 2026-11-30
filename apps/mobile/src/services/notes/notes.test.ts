import { describe, expect, it } from 'vitest';
import { notesFromList, validateNoteTitle } from './notes';

const note = (id: string, createdAt: string) => ({
  __typename: 'Note' as const,
  id,
  title: `Note ${id}`,
  body: null,
  owner: 'sub::user',
  createdAt,
  updatedAt: createdAt,
});

describe('@app/mobile notes', () => {
  it('maps listNotes newest first and skips null items', () => {
    const rows = notesFromList({
      listNotes: {
        __typename: 'ModelNoteConnection',
        items: [note('a', '2026-01-01T00:00:00.000Z'), null, note('b', '2026-02-01T00:00:00.000Z')],
        nextToken: null,
      },
    } as never);
    expect(rows.map((row) => row.id)).toEqual(['b', 'a']);
  });

  it('returns no rows before the query has data', () => {
    expect(notesFromList(undefined)).toEqual([]);
  });

  it('trims titles and rejects empty ones', () => {
    expect(validateNoteTitle('  Groceries ')).toEqual({ title: 'Groceries' });
    expect(validateNoteTitle('   ')).toEqual({ error: 'Give the note a title.' });
  });
});
