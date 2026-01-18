import { useNoteStore, Note, PRIORITY_ICONS, formatRelativeTime, getFileIcon } from '../store/noteStore'

interface NoteCardProps {
  note: Note
}

export default function NoteCard({ note }: NoteCardProps) {
  const { setEditingNote, setShowEditor, updateNote, deleteNote } = useNoteStore()

  const handleClick = () => {
    setEditingNote(note)
    setShowEditor(true)
  }

  const handlePin = (e: React.MouseEvent) => {
    e.stopPropagation()
    updateNote(note.note_id, { pinned: !note.pinned })
  }

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation()
    if (confirm('Delete this note?')) {
      deleteNote(note.note_id)
    }
  }

  const handleOpenAttachment = async (e: React.MouseEvent, path: string) => {
    e.stopPropagation()
    await window.api.openFile(path)
  }

  const priorityClass = `priority-${note.priority}`
  const colorClass = `note-${note.color || 'yellow'}`

  return (
    <div
      onClick={handleClick}
      className={`note-card ${colorClass} ${priorityClass} ${note.pinned ? 'pinned' : ''} animate-fade-in`}
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-2">
        <div className="flex items-center gap-2 flex-1 min-w-0">
          {note.pinned && <span title="Pinned">{'\uD83D\uDCCC'}</span>}
          <h3 className="font-semibold truncate">{note.noteTitle || 'Untitled'}</h3>
          {PRIORITY_ICONS[note.priority] && (
            <span title={`Priority: ${note.priority}`}>{PRIORITY_ICONS[note.priority]}</span>
          )}
        </div>
        <div className="flex items-center gap-1 ml-2">
          <button
            onClick={handlePin}
            className="p-1 rounded hover:bg-black/10 transition-colors"
            title={note.pinned ? 'Unpin' : 'Pin'}
          >
            {note.pinned ? '\uD83D\uDCCC' : '\uD83D\uDCCD'}
          </button>
          <button
            onClick={handleDelete}
            className="p-1 rounded hover:bg-red-500/20 text-red-600 transition-colors"
            title="Delete"
          >
            {'\uD83D\uDDD1\uFE0F'}
          </button>
        </div>
      </div>

      {/* Content */}
      <p className="text-sm opacity-80 line-clamp-4 mb-3 whitespace-pre-wrap">
        {note.content || 'No content'}
      </p>

      {/* Attachments */}
      {note.attachments && note.attachments.length > 0 && (
        <div className="flex flex-wrap gap-1 mb-3">
          {note.attachments.map((path, idx) => {
            const filename = path.split(/[/\\]/).pop() || 'file'
            return (
              <button
                key={idx}
                onClick={(e) => handleOpenAttachment(e, path)}
                className="attachment-badge hover:bg-black/20 transition-colors"
                title={`Open: ${filename}`}
              >
                <span>{getFileIcon(path)}</span>
                <span className="truncate max-w-[100px]">{filename.split('_').slice(1).join('_') || filename}</span>
              </button>
            )
          })}
        </div>
      )}

      {/* Tags */}
      {note.tags && note.tags.trim() && (
        <div className="flex flex-wrap gap-1 mb-2">
          {note.tags.split(',').map((tag, idx) => (
            <span key={idx} className="tag">
              {tag.trim()}
            </span>
          ))}
        </div>
      )}

      {/* Footer */}
      <div className="flex items-center justify-between text-xs opacity-60 mt-auto pt-2 border-t border-black/10">
        <span>{formatRelativeTime(note.updated_at)}</span>
        {note.attachments && note.attachments.length > 0 && (
          <span>{'\uD83D\uDCCE'} {note.attachments.length}</span>
        )}
      </div>
    </div>
  )
}
