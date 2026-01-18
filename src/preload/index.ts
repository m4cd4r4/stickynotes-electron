import { contextBridge, ipcRenderer } from 'electron'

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

const api = {
  // Note operations
  getNotes: (): Promise<Note[]> => ipcRenderer.invoke('get-notes'),
  saveNotes: (notes: Note[]): Promise<boolean> => ipcRenderer.invoke('save-notes', notes),

  // Storage paths
  getStoragePath: (): Promise<string> => ipcRenderer.invoke('get-storage-path'),
  getAttachmentsDir: (): Promise<string> => ipcRenderer.invoke('get-attachments-dir'),

  // File operations
  copyAttachment: (sourcePath: string, noteId: string): Promise<{ success: boolean; path?: string; error?: string }> =>
    ipcRenderer.invoke('copy-attachment', sourcePath, noteId),
  openFile: (filePath: string): Promise<{ success: boolean; error?: string }> =>
    ipcRenderer.invoke('open-file', filePath),
  showInFolder: (filePath: string): Promise<void> =>
    ipcRenderer.invoke('show-in-folder', filePath),

  // Event listeners
  onNotesChangedExternally: (callback: () => void) => {
    ipcRenderer.on('notes-changed-externally', callback)
    return () => ipcRenderer.removeListener('notes-changed-externally', callback)
  },
  onCreateNewNote: (callback: () => void) => {
    ipcRenderer.on('create-new-note', callback)
    return () => ipcRenderer.removeListener('create-new-note', callback)
  }
}

contextBridge.exposeInMainWorld('api', api)

// Type declaration for renderer
declare global {
  interface Window {
    api: typeof api
  }
}
