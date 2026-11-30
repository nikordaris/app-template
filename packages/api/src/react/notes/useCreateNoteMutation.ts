import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { CreateNoteMutation, CreateNoteMutationVariables } from '../../generated/API';
import { createNote as createNoteDocument } from '../../generated/mutations';
import { useAppApi } from '../AppApiContext';
import { notesQueryKeys } from './keys';

/** Creates a note, then refetches the list (refetch after mutation; no client-side sync). */
export function useCreateNoteMutation() {
  const api = useAppApi();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (variables: CreateNoteMutationVariables): Promise<CreateNoteMutation> =>
      api.graphql<CreateNoteMutation>(createNoteDocument, variables),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: notesQueryKeys.all });
    },
  });
}
