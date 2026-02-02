# Sticky Notes Electron

A modern desktop sticky notes app built with Electron, React, and TypeScript. Works in harmony with the [Textual Sticky Notes TUI](https://github.com/m4cd4r4/textual-sticky-notes-tui).

![Sticky Notes Screenshot](docs/screenshot.png)

## Features

- **Glassmorphism UI** - Modern dark theme with blur effects
- **Real-time sync** - Changes in TUI appear instantly in GUI (and vice versa)
- **Drag-and-drop attachments** - Attach files up to 10MB to any note
- **System tray** - Quick-add menu and minimize to tray
- **Global hotkey** - `Ctrl+Shift+N` to create new note from anywhere
- **Priority levels** - Trivial, Low, Medium, High, Critical with color indicators
- **Pin notes** - Keep important notes at the top
- **Tags** - Organize notes with comma-separated tags
- **Search** - Filter notes by title, content, or tags
- **9 colors** - Yellow, blue, green, pink, white, red, orange, purple, cyan

## Installation

```bash
# Clone the repository
git clone https://github.com/m4cd4r4/stickynotes-electron.git
cd stickynotes-electron

# Install dependencies
npm install

# Run in development mode
npm run dev

# Build for production
npm run build
```

## VSCode Terminal Fix

When running from VSCode's integrated terminal, the app may show a blank window. This is because VSCode sets `ELECTRON_RUN_AS_NODE=1`, which prevents Electron from initializing properly.

**Fix:** Unset the variable before running:

```bash
env -u ELECTRON_RUN_AS_NODE npm run dev
# or
env -u ELECTRON_RUN_AS_NODE ./node_modules/electron/dist/electron.exe .
```

The `stickynotes-gui` launcher script handles this automatically.

## Shared Data

Both the Electron GUI and TUI share the same data:

| Component | Path |
|-----------|------|
| Notes | `%APPDATA%\StickyNotes\notes.json` |
| Backups | `%APPDATA%\StickyNotes\backups\` |
| Attachments | `%APPDATA%\StickyNotes\attachments\` |

## Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| `Ctrl+Shift+N` | New note (global) |
| `Ctrl+N` | New note (in app) |
| `Ctrl+S` | Save current note |
| `Esc` | Close editor |

## Tech Stack

- **Electron 28** - Desktop framework
- **React 18** - UI library
- **TypeScript** - Type safety
- **Tailwind CSS** - Styling
- **Zustand** - State management
- **Vite** - Build tool
- **chokidar** - File watching for TUI sync

## Related Projects

- [Textual Sticky Notes TUI](https://github.com/m4cd4r4/textual-sticky-notes-tui) - Terminal-based sticky notes with vim navigation

## License

MIT
