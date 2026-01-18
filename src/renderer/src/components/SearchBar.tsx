import { useNoteStore } from '../store/noteStore'

export default function SearchBar() {
  const { searchQuery, setSearchQuery, getFilteredNotes, notes } = useNoteStore()
  const filteredCount = getFilteredNotes().length

  return (
    <div className="mb-6">
      <div className="relative">
        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-white/50">
          {'\uD83D\uDD0D'}
        </span>
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search notes by title, content, or tags..."
          className="input pl-10 pr-20"
        />
        {searchQuery && (
          <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-2">
            <span className="text-sm text-white/50">
              {filteredCount}/{notes.length}
            </span>
            <button
              onClick={() => setSearchQuery('')}
              className="text-white/50 hover:text-white transition-colors"
            >
              {'\u2715'}
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
