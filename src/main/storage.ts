import { existsSync, mkdirSync, readFileSync, writeFileSync, copyFileSync, readdirSync, unlinkSync, statSync } from 'fs'
import { join, basename } from 'path'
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

const MAX_FILE_SIZE = 10 * 1024 * 1024 // 10 MB

export class NoteStorage {
  private storageDir: string
  private backupDir: string
  private attachmentsDir: string
  private filepath: string

  constructor(filename: string = 'notes.json') {
    // Windows: %APPDATA%\StickyNotes
    const appData = process.env.APPDATA || join(process.env.HOME || '', 'AppData', 'Roaming')
    this.storageDir = join(appData, 'StickyNotes')

    // Create directories if they don't exist
    if (!existsSync(this.storageDir)) {
      mkdirSync(this.storageDir, { recursive: true })
    }

    this.backupDir = join(this.storageDir, 'backups')
    if (!existsSync(this.backupDir)) {
      mkdirSync(this.backupDir, { recursive: true })
    }

    this.attachmentsDir = join(this.storageDir, 'attachments')
    if (!existsSync(this.attachmentsDir)) {
      mkdirSync(this.attachmentsDir, { recursive: true })
    }

    this.filepath = join(this.storageDir, filename)
  }

  getFilePath(): string {
    return this.filepath
  }

  getStorageDir(): string {
    return this.storageDir
  }

  getAttachmentsDir(): string {
    return this.attachmentsDir
  }

  private createBackup(): void {
    if (!existsSync(this.filepath)) return

    const timestamp = new Date().toISOString()
      .replace(/[:.]/g, '')
      .replace('T', '-')
      .slice(0, 15)

    const backupFile = join(this.backupDir, `notes-${timestamp}.json`)
    copyFileSync(this.filepath, backupFile)

    // Keep only last 20 backups
    const backups = readdirSync(this.backupDir)
      .filter(f => f.startsWith('notes-') && f.endsWith('.json'))
      .sort()
      .reverse()

    for (const oldBackup of backups.slice(20)) {
      unlinkSync(join(this.backupDir, oldBackup))
    }
  }

  loadNotes(): Note[] {
    try {
      if (!existsSync(this.filepath)) {
        return []
      }

      const data = readFileSync(this.filepath, 'utf-8')
      const notes = JSON.parse(data) as Note[]

      // Ensure all notes have required fields and handle legacy formats
      return notes.map((note: any) => ({
        // Handle both 'noteTitle' and 'title' fields
        noteTitle: note.noteTitle || note.title || '',
        content: note.content || '',
        // Handle tags as either string or array
        tags: Array.isArray(note.tags) ? note.tags.join(',') : (note.tags || ''),
        priority: typeof note.priority === 'string'
          ? (note.priority === 'high' ? 3 : note.priority === 'medium' ? 2 : note.priority === 'low' ? 1 : 0)
          : (note.priority || 0),
        pinned: note.pinned || false,
        note_id: note.note_id || note.id?.toString() || uuidv4(),
        color: note.color || 'yellow',
        created_at: note.created_at || new Date().toISOString(),
        updated_at: note.updated_at || new Date().toISOString(),
        attachments: note.attachments || []
      }))
    } catch (error) {
      console.error('Error loading notes:', error)
      return []
    }
  }

  saveNotes(notes: Note[]): boolean {
    // Always backup before saving
    this.createBackup()

    try {
      const data = JSON.stringify(notes, null, 2)
      writeFileSync(this.filepath, data, 'utf-8')
      return true
    } catch (error) {
      console.error('Error saving notes:', error)
      return false
    }
  }

  copyAttachment(sourcePath: string, noteId: string): { success: boolean; path?: string; error?: string } {
    try {
      // Validate file
      if (!existsSync(sourcePath)) {
        return { success: false, error: 'File does not exist' }
      }

      const stats = statSync(sourcePath)
      if (!stats.isFile()) {
        return { success: false, error: 'Path is not a file' }
      }

      if (stats.size > MAX_FILE_SIZE) {
        const sizeMB = (stats.size / (1024 * 1024)).toFixed(1)
        return { success: false, error: `File too large (${sizeMB}MB). Maximum size is 10MB` }
      }

      if (stats.size === 0) {
        return { success: false, error: 'File is empty' }
      }

      // Create note-specific directory
      const noteDir = join(this.attachmentsDir, noteId)
      if (!existsSync(noteDir)) {
        mkdirSync(noteDir, { recursive: true })
      }

      // Generate unique filename
      const timestamp = new Date().toISOString()
        .replace(/[:.]/g, '')
        .replace('T', '_')
        .slice(0, 15)
      const destFilename = `${timestamp}_${basename(sourcePath)}`
      const destPath = join(noteDir, destFilename)

      // Copy file
      copyFileSync(sourcePath, destPath)

      return { success: true, path: destPath }
    } catch (error) {
      return { success: false, error: String(error) }
    }
  }
}

export function createNewNote(title: string = 'New Note'): Note {
  const now = new Date().toISOString()
  return {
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
}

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

export function formatTimestamp(isoTimestamp: string): string {
  if (!isoTimestamp) return ''

  try {
    const dt = new Date(isoTimestamp)
    return dt.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    })
  } catch {
    return ''
  }
}

export function getFileIcon(filepath: string): string {
  if (!filepath) return '\uD83D\uDCCE' // paperclip

  const ext = filepath.toLowerCase().split('.').pop() || ''

  // Documents
  if (ext === 'pdf') return '\uD83D\uDCC4'
  if (['doc', 'docx', 'txt', 'rtf'].includes(ext)) return '\uD83D\uDCDD'

  // Images
  if (['jpg', 'jpeg', 'png', 'gif', 'bmp', 'svg'].includes(ext)) return '\uD83D\uDDBC\uFE0F'

  // Spreadsheets
  if (['xlsx', 'xls', 'csv'].includes(ext)) return '\uD83D\uDCCA'

  // Archives
  if (['zip', 'rar', '7z', 'tar', 'gz'].includes(ext)) return '\uD83D\uDCE6'

  // Code
  if (['py', 'js', 'ts', 'java', 'cpp', 'c', 'h'].includes(ext)) return '\uD83D\uDCBB'

  // Audio
  if (['mp3', 'wav', 'ogg', 'm4a'].includes(ext)) return '\uD83C\uDFB5'

  // Video
  if (['mp4', 'avi', 'mkv', 'mov'].includes(ext)) return '\uD83C\uDFAC'

  return '\uD83D\uDCCE'
}

export function formatFileSize(bytes: number): string {
  const units = ['B', 'KB', 'MB', 'GB']
  let size = bytes
  let unitIndex = 0

  while (size >= 1024 && unitIndex < units.length - 1) {
    size /= 1024
    unitIndex++
  }

  return `${size.toFixed(1)}${units[unitIndex]}`
}
