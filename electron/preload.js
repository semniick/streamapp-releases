const { contextBridge, ipcRenderer } = require('electron')

contextBridge.exposeInMainWorld('electronAPI', {
  minimize:        () => ipcRenderer.send('window-minimize'),
  maximize:        () => ipcRenderer.send('window-maximize'),
  close:           () => ipcRenderer.send('window-close'),
  navigate:        (page) => ipcRenderer.send('navigate', page),
  openExternal:    (url) => ipcRenderer.send('open-external', url),
  openCanalWindow: (url, titulo) => ipcRenderer.send('open-canal-window', { url, titulo }),
  openAdmin:       () => ipcRenderer.send('open-admin'),
  closeAdmin:      () => ipcRenderer.send('close-admin'),
})