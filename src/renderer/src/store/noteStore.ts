import { create } from 'zustand'
import { v4 as uuidv4 } from 'uuid'

export interface Note {
  noteTitle: string
  content: string
  tags: string
  priority: number
  pinned: boolean
  note_id: string
  color: string
  created_at: string
  updated_at: string
  attachments: string[]
}

interface NoteStore {
  notes: Note[]
  searchQuery: string
  editingNote: Note | null
  showEditor: boolean

  // Actions
  setNotes: (notes: Note[]) => void
  addNote: (title?: string) => Note
  updateNote: (noteId: string, updates: Partial<Note>) => void
  deleteNote: (noteId: string) => void
  setSearchQuery: (query: string) => void
  setEditingNote: (note: Note | null) => void
  setShowEditor: (show: boolean) => void

  // Computed
  getFilteredNotes: () => Note[]
  getSortedNotes: () => Note[]
}

export const useNoteStore = create<NoteStore>((set, get) => ({
  notes: [],
  searchQuery: '',
  editingNote: null,
  showEditor: false,

  setNotes: (notes) => set({ notes }),

  addNote: (title = 'New Note') => {
    const now = new Date().toISOString()
    const newNote: Note = {
      noteTitle: title,
      content: '',
      tags: '',
      priority: 0,
      pinned: false,
      note_id: uuidv4(),
      color: 'yellow',
      created_at: now,
      updated_at: now,
      attachments: []
    }

    set((state) => ({
      notes: [...state.notes, newNote],
      editingNote: newNote,
      showEditor: true
    }))

    return newNote
  },

  updateNote: (noteId, updates) => {
    set((state) => ({
      notes: state.notes.map((note) =>
        note.note_id === noteId
          ? { ...note, ...updates, updated_at: new Date().toISOString() }
          : note
      )
    }))
  },

  deleteNote: (noteId) => {
    set((state) => ({
      notes: state.notes.filter((note) => note.note_id !== noteId)
    }))
  },

  setSearchQuery: (query) => set({ searchQuery: query }),

  setEditingNote: (note) => set({ editingNote: note }),

  setShowEditor: (show) => set({ showEditor: show }),

  getFilteredNotes: () => {
    const { notes, searchQuery } = get()
    if (!searchQuery.trim()) return notes

    const query = searchQuery.toLowerCase()
    return notes.filter(
      (note) =>
        note.noteTitle.toLowerCase().includes(query) ||
        note.content.toLowerCase().includes(query) ||
        note.tags.toLowerCase().includes(query)
    )
  },

  getSortedNotes: () => {
    const filtered = get().getFilteredNotes()

    return [...filtered].sort((a, b) => {
      // Pinned notes first
      if (a.pinned !== b.pinned) return a.pinned ? -1 : 1
      // Then by priority (higher first)
      if (a.priority !== b.priority) return b.priority - a.priority
      // Then by updated time (newest first)
      return new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime()
    })
  }
}))

// Helper functions
export const PRIORITY_LABELS: Record<number, string> = {
  0: 'Trivial',
  1: 'Low',
  2: 'Medium',
  3: 'High',
  4: 'Critical'
}

export const PRIORITY_ICONS: Record<number, string> = {
  0: '',
  1: '\uD83D\uDD35', // blue circle
  2: '\uD83D\uDFE1', // yellow circle
  3: '\uD83D\uDFE0', // orange circle
  4: '\uD83D\uDD34' // red circle
}

export const NOTE_COLORS = [
  { name: 'yellow', hex: '#fdffb6' },
  { name: 'blue', hex: '#a0c4ff' },
  { name: 'green', hex: '#caffbf' },
  { name: 'pink', hex: '#ffc6ff' },
  { name: 'white', hex: '#fffffc' },
  { name: 'red', hex: '#ffadad' },
  { name: 'orange', hex: '#ffd6a5' },
  { name: 'purple', hex: '#bdb2ff' },
  { name: 'cyan', hex: '#9bf6ff' }
]

export function formatRelativeTime(isoTimestamp: string): string {
  if (!isoTimestamp) return ''

  try {
    const dt = new Date(isoTimestamp)
    const now = new Date()
    const seconds = (now.getTime() - dt.getTime()) / 1000

    if (seconds < 60) return 'just now'
    if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`
    if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`
    if (seconds < 604800) return `${Math.floor(seconds / 86400)}d ago`
    if (seconds < 2592000) return `${Math.floor(seconds / 604800)}w ago`
    return `${Math.floor(seconds / 2592000)}mo ago`
  } catch {
    return ''
  }
}

export function getFileIcon(filepath: string): string {
  if (!filepath) return '\uD83D\uDCCE'

  const ext = filepath.toLowerCase().split('.').pop() || ''

  if (ext === 'pdf') return '\uD83D\uDCC4'
  if (['doc', 'docx', 'txt', 'rtf'].includes(ext)) return '\uD83D\uDCDD'
  if (['jpg', 'jpeg', 'png', 'gif', 'bmp', 'svg'].includes(ext)) return '\uD83D\uDDBC\uFE0F'
  if (['xlsx', 'xls', 'csv'].includes(ext)) return '\uD83D\uDCCA'
  if (['zip', 'rar', '7z', 'tar', 'gz'].includes(ext)) return '\uD83D\uDCE6'
  if (['py', 'js', 'ts', 'java', 'cpp', 'c', 'h'].includes(ext)) return '\uD83D\uDCBB'
  if (['mp3', 'wav', 'ogg', 'm4a'].includes(ext)) return '\uD83C\uDFB5'
  if (['mp4', 'avi', 'mkv', 'mov'].includes(ext)) return '\uD83C\uDFAC'

  return '\uD83D\uDCCE'
}
