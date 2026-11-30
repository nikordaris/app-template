import { NotesScreen } from '@/components/notes/NotesScreen';
import { NotesProvider } from '@/services/notes/notesStore';

export default function HomeRoute() {
  return (
    <NotesProvider>
      <NotesScreen />
    </NotesProvider>
  );
}
