import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { DeleteNoteMutation, DeleteNoteMutationVariables } from '../../generated/API';
import { deleteNote as deleteNoteDocument } from '../../generated/mutations';
import { useAppApi } from '../AppApiContext';
import { notesQueryKeys } from './keys';

export function useDeleteNoteMutation() {
  const api = useAppApi();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (variables: DeleteNoteMutationVariables): Promise<DeleteNoteMutation> =>
      api.graphql<DeleteNoteMutation>(deleteNoteDocument, variables),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: notesQueryKeys.all });
    },
  });
}
