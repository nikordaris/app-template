import { useQuery } from '@tanstack/react-query';
import type { ListNotesQuery } from '../../generated/API';
import { listNotes as listNotesDocument } from '../../generated/queries';
import { useAppApi } from '../AppApiContext';
import { notesQueryKeys } from './keys';

export type UseListNotesQueryOptions = {
  enabled?: boolean;
};

/** The signed-in user's notes (owner auth scopes `listNotes` to the caller). */
export function useListNotesQuery(options: UseListNotesQueryOptions = {}) {
  const api = useAppApi();
  return useQuery({
    queryKey: notesQueryKeys.list(),
    queryFn: (): Promise<ListNotesQuery> => api.graphql<ListNotesQuery>(listNotesDocument),
    enabled: options.enabled !== false,
  });
}
