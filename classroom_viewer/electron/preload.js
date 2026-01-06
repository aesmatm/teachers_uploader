// This file will be compiled from preload.ts
// For now, a simple version:
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  getConfig: () => ipcRenderer.invoke('get-config'),
  openFile: (filePath) => ipcRenderer.invoke('open-file', filePath),
});

