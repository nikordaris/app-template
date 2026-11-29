/**
 * React integration: API context + React Query hooks (one GraphQL operation per hook), grouped by
 * domain under `./<domain>/` with their query keys. Add a subpath export in package.json for
 * each new domain.
 */
export { AppApiProvider, useAppApi } from './AppApiContext';
export {
  notesQueryKeys,
  useCreateNoteMutation,
  useDeleteNoteMutation,
  useListNotesQuery,
  type UseListNotesQueryOptions,
} from './notes';
