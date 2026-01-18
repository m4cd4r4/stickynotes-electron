import { useEffect, useCallback } from 'react'
import { useNoteStore } from './store/noteStore'
import NoteGrid from './components/NoteGrid'
import NoteEditor from './components/NoteEditor'
import SearchBar from './components/SearchBar'
import Header from './components/Header'

function App() {
  const { notes, setNotes, showEditor, addNote } = useNoteStore()

  // Load notes on mount
  useEffect(() => {
    const loadNotes = async () => {
      const loaded = await window.api.getNotes()
      setNotes(loaded)
    }
    loadNotes()
  }, [setNotes])

  // Save notes when they change
  useEffect(() => {
    if (notes.length > 0) {
      window.api.saveNotes(notes)
    }
  }, [notes])

  // Listen for external changes (from TUI)
  useEffect(() => {
    const unsubscribe = window.api.onNotesChangedExternally(async () => {
      const loaded = await window.api.getNotes()
      setNotes(loaded)
    })
    return unsubscribe
  }, [setNotes])

  // Listen for new note hotkey
  useEffect(() => {
    const unsubscribe = window.api.onCreateNewNote(() => {
      addNote()
    })
    return unsubscribe
  }, [addNote])

  // Keyboard shortcuts
  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      // Ctrl+N or Cmd+N for new note
      if ((e.ctrlKey || e.metaKey) && e.key === 'n') {
        e.preventDefault()
        addNote()
      }
    },
    [addNote]
  )

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [handleKeyDown])

  return (
    <div className="min-h-screen bg-dark-bg">
      <Header />
      <main className="container mx-auto px-4 py-6">
        <SearchBar />
        <NoteGrid />
      </main>
      {showEditor && <NoteEditor />}
    </div>
  )
}

export default App
