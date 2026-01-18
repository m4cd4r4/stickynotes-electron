import { useState, useEffect, useCallback, useRef } from 'react'
import {
  useNoteStore,
  NOTE_COLORS,
  PRIORITY_LABELS,
  getFileIcon
} from '../store/noteStore'

export default function NoteEditor() {
  const { editingNote, setEditingNote, setShowEditor, updateNote, deleteNote } = useNoteStore()
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [tags, setTags] = useState('')
  const [priority, setPriority] = useState(0)
  const [color, setColor] = useState('yellow')
  const [pinned, setPinned] = useState(false)
  const [attachments, setAttachments] = useState<string[]>([])
  const [isDragging, setIsDragging] = useState(false)

  const dropRef = useRef<HTMLDivElement>(null)

  // Initialize form with editing note
  useEffect(() => {
    if (editingNote) {
      setTitle(editingNote.noteTitle)
      setContent(editingNote.content)
      setTags(editingNote.tags)
      setPriority(editingNote.priority)
      setColor(editingNote.color || 'yellow')
      setPinned(editingNote.pinned)
      setAttachments(editingNote.attachments || [])
    }
  }, [editingNote])

  const handleSave = useCallback(() => {
    if (!editingNote) return

    updateNote(editingNote.note_id, {
      noteTitle: title,
      content,
      tags,
      priority,
      color,
      pinned,
      attachments
    })

    setShowEditor(false)
    setEditingNote(null)
  }, [editingNote, title, content, tags, priority, color, pinned, attachments, updateNote, setShowEditor, setEditingNote])

  const handleClose = () => {
    handleSave()
  }

  const handleDelete = () => {
    if (!editingNote) return
    if (confirm('Delete this note?')) {
      deleteNote(editingNote.note_id)
      setShowEditor(false)
      setEditingNote(null)
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      handleClose()
    }
    if ((e.ctrlKey || e.metaKey) && e.key === 's') {
      e.preventDefault()
      handleSave()
    }
  }

  // Drag and drop for attachments
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(true)
  }

  const handleDragLeave = () => {
    setIsDragging(false)
  }

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)

    if (!editingNote) return

    const files = Array.from(e.dataTransfer.files)
    for (const file of files) {
      const result = await window.api.copyAttachment(file.path, editingNote.note_id)
      if (result.success && result.path) {
        setAttachments((prev) => [...prev, result.path!])
      } else {
        alert(`Failed to attach ${file.name}: ${result.error}`)
      }
    }
  }

  const handleRemoveAttachment = (idx: number) => {
    setAttachments((prev) => prev.filter((_, i) => i !== idx))
  }

  const handleOpenAttachment = async (path: string) => {
    await window.api.openFile(path)
  }

  if (!editingNote) return null

  return (
    <div
      className="modal-overlay"
      onClick={(e) => e.target === e.currentTarget && handleClose()}
      onKeyDown={handleKeyDown}
    >
      <div
        ref={dropRef}
        className={`modal-content max-w-2xl ${isDragging ? 'ring-2 ring-blue-400' : ''}`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold">Edit Note</h2>
          <button onClick={handleClose} className="text-white/50 hover:text-white text-xl">
            {'\u2715'}
          </button>
        </div>

        {/* Title */}
        <div className="mb-4">
          <label className="block text-sm text-white/70 mb-1">Title</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="input"
            placeholder="Note title..."
            autoFocus
          />
        </div>

        {/* Content */}
        <div className="mb-4">
          <label className="block text-sm text-white/70 mb-1">Content</label>
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className="input min-h-[150px] resize-y"
            placeholder="Note content..."
          />
        </div>

        {/* Tags */}
        <div className="mb-4">
          <label className="block text-sm text-white/70 mb-1">Tags (comma separated)</label>
          <input
            type="text"
            value={tags}
            onChange={(e) => setTags(e.target.value)}
            className="input"
            placeholder="work, important, todo..."
          />
        </div>

        {/* Priority & Pin */}
        <div className="flex gap-4 mb-4">
          <div className="flex-1">
            <label className="block text-sm text-white/70 mb-1">Priority</label>
            <select
              value={priority}
              onChange={(e) => setPriority(Number(e.target.value))}
              className="input"
            >
              {Object.entries(PRIORITY_LABELS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-end">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={pinned}
                onChange={(e) => setPinned(e.target.checked)}
                className="w-4 h-4 rounded"
              />
              <span className="text-white/70">{'\uD83D\uDCCC'} Pinned</span>
            </label>
          </div>
        </div>

        {/* Color Picker */}
        <div className="mb-4">
          <label className="block text-sm text-white/70 mb-2">Color</label>
          <div className="flex gap-2">
            {NOTE_COLORS.map((c) => (
              <button
                key={c.name}
                onClick={() => setColor(c.name)}
                className={`color-picker-item ${color === c.name ? 'active' : ''}`}
                style={{ backgroundColor: c.hex }}
                title={c.name}
              />
            ))}
          </div>
        </div>

        {/* Attachments */}
        <div className="mb-4">
          <label className="block text-sm text-white/70 mb-2">
            Attachments {isDragging && '(Drop files here!)'}
          </label>
          <div
            className={`border-2 border-dashed rounded-lg p-4 transition-colors ${
              isDragging ? 'border-blue-400 bg-blue-500/10' : 'border-white/20'
            }`}
          >
            {attachments.length === 0 ? (
              <p className="text-white/50 text-center text-sm">
                Drag and drop files here (max 10MB)
              </p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {attachments.map((path, idx) => {
                  const filename = path.split(/[/\\]/).pop() || 'file'
                  const displayName = filename.split('_').slice(1).join('_') || filename
                  return (
                    <div
                      key={idx}
                      className="flex items-center gap-2 bg-white/10 rounded-lg px-3 py-2"
                    >
                      <span>{getFileIcon(path)}</span>
                      <button
                        onClick={() => handleOpenAttachment(path)}
                        className="text-sm hover:underline truncate max-w-[150px]"
                        title={filename}
                      >
                        {displayName}
                      </button>
                      <button
                        onClick={() => handleRemoveAttachment(idx)}
                        className="text-red-400 hover:text-red-300"
                      >
                        {'\u2715'}
                      </button>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-between pt-4 border-t border-white/10">
          <button onClick={handleDelete} className="btn btn-danger">
            Delete
          </button>
          <div className="flex gap-2">
            <button onClick={handleClose} className="btn btn-secondary">
              Close
            </button>
            <button onClick={handleSave} className="btn btn-primary">
              Save (Ctrl+S)
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
