import { contextBridge, ipcRenderer } from 'electron';

contextBridge.exposeInMainWorld('electronAPI', {
  getConfig: () => ipcRenderer.invoke('get-config'),
  openFile: (filePath: string) => ipcRenderer.invoke('open-file', filePath),
  downloadAndOpen: (url: string, filename: string, localPath?: string, token?: string) => ipcRenderer.invoke('download-and-open', url, filename, localPath, token),
  // Secure storage for sensitive data (tokens)
  secureStorage: {
    set: (key: string, value: string) => ipcRenderer.invoke('secure-storage-set', key, value),
    get: (key: string) => ipcRenderer.invoke('secure-storage-get', key),
    remove: (key: string) => ipcRenderer.invoke('secure-storage-remove', key),
  },
});

