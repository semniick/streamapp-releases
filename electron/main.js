const { app, BrowserWindow, ipcMain, shell } = require('electron')
const path = require('path')

let mainWindow
let adminWindow = null

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 900,
    minHeight: 600,
    frame: false,
    backgroundColor: '#0a0a0a',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      nodeIntegration: false,
      contextIsolation: true,
      webviewTag: true
    }
  })

  mainWindow.loadFile(path.join(__dirname, 'renderer/pages/login.html'))

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url)
    return { action: 'deny' }
  })
}

ipcMain.on('open-canal-window', (event, { url, titulo }) => {
  const canalWin = new BrowserWindow({
    width: 1000,
    height: 700,
    minWidth: 500,
    minHeight: 400,
    title: titulo,
    backgroundColor: '#000000',
    webPreferences: { nodeIntegration: false, contextIsolation: true }
  })
  canalWin.setMenuBarVisibility(false)
  canalWin.loadURL(url)
})

ipcMain.on('open-admin', () => {
  if (adminWindow && !adminWindow.isDestroyed()) {
    adminWindow.focus()
    return
  }
  adminWindow = new BrowserWindow({
    width: 1100,
    height: 700,
    minWidth: 800,
    minHeight: 500,
    frame: false,
    backgroundColor: '#0a0a0a',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      nodeIntegration: false,
      contextIsolation: true
    }
  })
  adminWindow.loadFile(path.join(__dirname, 'renderer/pages/admin.html'))
  adminWindow.on('closed', () => { adminWindow = null })
})

// Fecha o painel admin quando deslogar
ipcMain.on('close-admin', () => {
  if (adminWindow && !adminWindow.isDestroyed()) {
    adminWindow.close()
    adminWindow = null
  }
})

ipcMain.on('window-minimize', (event) => {
  const win = BrowserWindow.fromWebContents(event.sender)
  if (win) win.minimize()
})
ipcMain.on('window-maximize', (event) => {
  const win = BrowserWindow.fromWebContents(event.sender)
  if (win) {
    if (win.isMaximized()) win.unmaximize()
    else win.maximize()
  }
})
ipcMain.on('window-close', (event) => {
  const win = BrowserWindow.fromWebContents(event.sender)
  if (win) win.close()
})
ipcMain.on('navigate', (event, page) => {
  mainWindow.loadFile(path.join(__dirname, `renderer/pages/${page}.html`))
})
ipcMain.on('open-external', (event, url) => {
  shell.openExternal(url)
})

app.whenReady().then(() => {
  createWindow()
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})