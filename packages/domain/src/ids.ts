/**
 * Branded id types let TypeScript distinguish between unrelated string ids
 * (e.g. a UserId vs a NoteId) without runtime overhead. Add one per entity, with a cast helper;
 * validate format at the boundary that produces the id.
 */

declare const __brand: unique symbol;

export type Branded<T, B extends string> = T & { readonly [__brand]: B };

/** Cognito `sub`. */
export type UserId = Branded<string, 'UserId'>;
export type NoteId = Branded<string, 'NoteId'>;

export const asUserId = (value: string): UserId => value as UserId;
export const asNoteId = (value: string): NoteId => value as NoteId;
