export const notesQueryKeys = {
  all: ['app', 'notes'] as const,
  list: () => [...notesQueryKeys.all, 'list'] as const,
};
