import { useNoteStore } from '../store/noteStore'

export default function Header() {
  const { notes, addNote } = useNoteStore()

  return (
    <header className="glass-dark sticky top-0 z-40 border-b border-white/10">
      <div className="container mx-auto px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="text-2xl">{'\uD83D\uDCDD'}</span>
          <h1 className="text-xl font-semibold text-white">Sticky Notes</h1>
          <span className="text-sm text-white/50">({notes.length} notes)</span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => addNote()}
            className="btn btn-primary flex items-center gap-2"
            title="New Note (Ctrl+N)"
          >
            <span>+</span>
            <span>New Note</span>
          </button>
        </div>
      </div>
    </header>
  )
}
