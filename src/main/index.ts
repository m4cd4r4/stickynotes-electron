import { app, BrowserWindow, ipcMain, globalShortcut, Tray, Menu, nativeImage, shell } from 'electron'
import { join } from 'path'
import { NoteStorage, Note } from './storage'
import * as chokidar from 'chokidar'

let mainWindow: BrowserWindow | null = null
let tray: Tray | null = null
let storage: NoteStorage
let watcher: chokidar.FSWatcher | null = null

function createWindow(): void {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    minWidth: 600,
    minHeight: 400,
    frame: true,
    transparent: false,
    backgroundColor: '#1a1a2e',
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      nodeIntegration: false,
      contextIsolation: true
    },
    icon: join(__dirname, '../../build/icon.ico')
  })

  mainWindow.setMenuBarVisibility(false)

  if (process.env.ELECTRON_RENDERER_URL) {
    mainWindow.loadURL(process.env.ELECTRON_RENDERER_URL)
  } else {
    mainWindow.loadFile(join(__dirname, '../renderer/index.html'))
  }

  mainWindow.on('close', (event) => {
    if (!app.isQuitting) {
      event.preventDefault()
      mainWindow?.hide()
    }
  })

  mainWindow.on('closed', () => {
    mainWindow = null
  })
}

function createTray(): void {
  const iconPath = join(__dirname, '../../build/icon.ico')

  // Create a simple colored icon if the file doesn't exist
  let trayIcon: nativeImage
  try {
    trayIcon = nativeImage.createFromPath(iconPath)
    if (trayIcon.isEmpty()) {
      // Create a simple 16x16 yellow square as fallback
      trayIcon = nativeImage.createEmpty()
    }
  } catch {
    trayIcon = nativeImage.createEmpty()
  }

  tray = new Tray(trayIcon)

  const contextMenu = Menu.buildFromTemplate([
    {
      label: 'Open Sticky Notes',
      click: () => {
        mainWindow?.show()
        mainWindow?.focus()
      }
    },
    {
      label: 'New Note',
      accelerator: 'CmdOrCtrl+Shift+N',
      click: () => {
        mainWindow?.show()
        mainWindow?.focus()
        mainWindow?.webContents.send('create-new-note')
      }
    },
    { type: 'separator' },
    {
      label: 'Open TUI',
      click: () => {
        shell.openExternal('cmd.exe /c start cmd /k stickynotes')
      }
    },
    { type: 'separator' },
    {
      label: 'Quit',
      click: () => {
        app.isQuitting = true
        app.quit()
      }
    }
  ])

  tray.setToolTip('Sticky Notes')
  tray.setContextMenu(contextMenu)

  tray.on('double-click', () => {
    mainWindow?.show()
    mainWindow?.focus()
  })
}

function setupFileWatcher(): void {
  const notesPath = storage.getFilePath()

  watcher = chokidar.watch(notesPath, {
    persistent: true,
    ignoreInitial: true,
    awaitWriteFinish: {
      stabilityThreshold: 500,
      pollInterval: 100
    }
  })

  watcher.on('change', () => {
    // File changed externally (e.g., by TUI)
    mainWindow?.webContents.send('notes-changed-externally')
  })
}

function setupIPC(): void {
  ipcMain.handle('get-notes', async () => {
    return storage.loadNotes()
  })

  ipcMain.handle('save-notes', async (_, notes: Note[]) => {
    return storage.saveNotes(notes)
  })

  ipcMain.handle('get-storage-path', async () => {
    return storage.getStorageDir()
  })

  ipcMain.handle('get-attachments-dir', async () => {
    return storage.getAttachmentsDir()
  })

  ipcMain.handle('copy-attachment', async (_, sourcePath: string, noteId: string) => {
    return storage.copyAttachment(sourcePath, noteId)
  })

  ipcMain.handle('open-file', async (_, filePath: string) => {
    try {
      await shell.openPath(filePath)
      return { success: true }
    } catch (error) {
      return { success: false, error: String(error) }
    }
  })

  ipcMain.handle('show-in-folder', async (_, filePath: string) => {
    shell.showItemInFolder(filePath)
  })
}

function registerGlobalShortcuts(): void {
  globalShortcut.register('CommandOrControl+Shift+N', () => {
    mainWindow?.show()
    mainWindow?.focus()
    mainWindow?.webContents.send('create-new-note')
  })
}

app.whenReady().then(() => {
  storage = new NoteStorage()

  createWindow()
  createTray()
  setupIPC()
  setupFileWatcher()
  registerGlobalShortcuts()

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow()
    }
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    // Don't quit, stay in tray
  }
})

app.on('before-quit', () => {
  app.isQuitting = true
  watcher?.close()
  globalShortcut.unregisterAll()
})

// Extend the app type to include isQuitting
declare module 'electron' {
  interface App {
    isQuitting?: boolean
  }
}
