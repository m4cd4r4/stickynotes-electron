import { useNoteStore } from '../store/noteStore'
import NoteCard from './NoteCard'

export default function NoteGrid() {
  const { getSortedNotes } = useNoteStore()
  const notes = getSortedNotes()

  if (notes.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-white/50">
        <span className="text-6xl mb-4">{'\uD83D\uDCDD'}</span>
        <p className="text-lg">No notes yet</p>
        <p className="text-sm">Click "New Note" or press Ctrl+N to create one</p>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
      {notes.map((note) => (
        <NoteCard key={note.note_id} note={note} />
      ))}
    </div>
  )
}
