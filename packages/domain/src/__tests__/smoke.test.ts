import { describe, expect, it } from 'vitest';
import { asNoteId, asUserId } from '..';

describe('@app/domain', () => {
  it('casts branded ids without changing the value', () => {
    expect(asUserId('u1')).toBe('u1');
    expect(asNoteId('n1')).toBe('n1');
  });
});
