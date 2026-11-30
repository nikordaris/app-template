import { afterEach, describe, expect, it, vi } from 'vitest';
import { AppApiError, createAppApiClient } from '../index';
import type { GetNoteQuery, ListNotesQuery } from '../generated/API';
import { createNote as createNoteDocument } from '../generated/mutations';
import { getNote as getNoteDocument, listNotes as listNotesDocument } from '../generated/queries';

const endpoint = 'https://example.appsync-api.us-east-1.amazonaws.com/graphql';

describe('@app/api', () => {
  const originalFetch = globalThis.fetch;

  afterEach(() => {
    globalThis.fetch = originalFetch;
    vi.restoreAllMocks();
  });

  it('rejects requests when not authenticated', async () => {
    const client = createAppApiClient({
      endpoint,
      region: 'us-east-1',
      getAuthToken: async () => null,
    });
    await expect(client.graphql(listNotesDocument)).rejects.toBeInstanceOf(AppApiError);
    await expect(
      client.graphql(createNoteDocument, { input: { title: 'Hello' } }),
    ).rejects.toBeInstanceOf(AppApiError);
  });

  it('sends the token as a Bearer header with the query and variables', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ data: { getNote: null } }),
    });
    globalThis.fetch = fetchMock as unknown as typeof fetch;
    const client = createAppApiClient({
      endpoint,
      region: 'us-east-1',
      getAuthToken: async () => 'test-token',
    });
    const data = await client.graphql<GetNoteQuery>(getNoteDocument, { id: 'note-1' });
    expect(data.getNote).toBeNull();
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe(endpoint);
    expect((init.headers as Record<string, string>).Authorization).toBe('Bearer test-token');
    expect(JSON.parse(init.body as string)).toEqual({
      query: getNoteDocument,
      variables: { id: 'note-1' },
    });
  });

  it('throws AppApiError with the GraphQL errors', async () => {
    globalThis.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ errors: [{ message: 'Not Authorized to access listNotes' }] }),
    });
    const client = createAppApiClient({
      endpoint,
      region: 'us-east-1',
      getAuthToken: async () => 'test-token',
      logErrors: false,
    });
    const error = await client.graphql(listNotesDocument).catch((e: unknown) => e);
    expect(error).toBeInstanceOf(AppApiError);
    expect((error as AppApiError).graphqlErrors).toEqual([
      { message: 'Not Authorized to access listNotes' },
    ]);
  });

  it('retries once after 401 when refresh succeeds', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({
        status: 401,
        ok: false,
        json: async () => ({ errors: [{ message: 'Unauthorized' }] }),
      })
      .mockResolvedValueOnce({
        status: 200,
        ok: true,
        json: async () => ({
          data: {
            listNotes: {
              __typename: 'ModelNoteConnection',
              items: [
                {
                  __typename: 'Note',
                  id: 'note-1',
                  title: 'Hello',
                  body: null,
                  owner: 'sub-1::user-1',
                  createdAt: '2020-01-01T00:00:00.000Z',
                  updatedAt: '2020-01-01T00:00:00.000Z',
                },
              ],
              nextToken: null,
            },
          },
        }),
      });
    globalThis.fetch = fetchMock as unknown as typeof fetch;
    const client = createAppApiClient({
      endpoint,
      region: 'us-east-1',
      getAuthToken: async () => 'expired-token',
      refreshAuthToken: async () => 'fresh-token',
    });
    const data = await client.graphql<ListNotesQuery>(listNotesDocument);
    expect(data.listNotes?.items[0]?.title).toBe('Hello');
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });
});
