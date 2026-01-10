import { contextBridge, ipcRenderer } from 'electron';

contextBridge.exposeInMainWorld('electronAPI', {
  getConfig: () => ipcRenderer.invoke('config:get'),
  openFile: (filePath: string) => ipcRenderer.invoke('file:open', filePath),
  downloadAndOpen: (url: string, filename: string, localPath?: string, token?: string) =>
    ipcRenderer.invoke('file:downloadAndOpen', url, filename, localPath, token),
  secureStorage: {
    set: (key: string, value: string) => ipcRenderer.invoke('secureStorage:set', key, value),
    get: (key: string) => ipcRenderer.invoke('secureStorage:get', key),
    remove: (key: string) => ipcRenderer.invoke('secureStorage:remove', key),
  },
});

