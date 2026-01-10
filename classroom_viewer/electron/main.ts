import { app, BrowserWindow, dialog, globalShortcut, ipcMain, safeStorage, shell, net } from 'electron';
import path from 'path';
import fs from 'fs';
import os from 'os';
import { URL } from 'url';

let mainWindow: BrowserWindow | null = null;

const isDev = !app.isPackaged;

function configPath(): string {
  if (isDev) {
    return path.join(app.getAppPath(), 'config.json');
  }
  const resourcesPath = (process as NodeJS.Process & { resourcesPath: string }).resourcesPath;
  return path.join(resourcesPath, 'config.json');
}

function readConfigOrThrow(): any {
  const p = configPath();
  if (!fs.existsSync(p)) {
    throw new Error('config.json is required and was not found');
  }
  const raw = fs.readFileSync(p, 'utf-8');
  const parsed = JSON.parse(raw);
  return parsed;
}

function ensureSafeStorageAvailable(): void {
  if (!safeStorage.isEncryptionAvailable()) {
    throw new Error('Secure storage is not available on this system');
  }
}

function secureStorePath(): string {
  return path.join(app.getPath('userData'), 'secure.json');
}

function readSecureStore(): Record<string, string> {
  const p = secureStorePath();
  if (!fs.existsSync(p)) return {};
  const raw = fs.readFileSync(p, 'utf-8');
  return JSON.parse(raw);
}

function writeSecureStore(store: Record<string, string>): void {
  fs.mkdirSync(app.getPath('userData'), { recursive: true });
  fs.writeFileSync(secureStorePath(), JSON.stringify(store), 'utf-8');
}

async function downloadToTemp(urlString: string, headers: Record<string, string>, filename?: string): Promise<string> {
  const parsedUrl = new URL(urlString);
  const targetDir = path.join(os.tmpdir(), 'TeachersClassroomViewer');
  fs.mkdirSync(targetDir, { recursive: true });

  const nameFromUrl = filename || path.basename(parsedUrl.pathname) || 'download';
  // If filename is provided, use it directly (it should have extension). 
  // If not, try to get from URL. But to avoid conflict, we prefix with timestamp.
  // Actually, if we want Windows to open it correctly, the EXTENSION is crucial.
  // We should preserve the extension from the filename if provided.
  
  const uniqueName = `${Date.now()}-${Math.random().toString(16).slice(2)}-${nameFromUrl}`;
  const targetPath = path.join(targetDir, uniqueName);

  await new Promise<void>((resolve, reject) => {
    const request = net.request({
      method: 'GET',
      url: urlString,
      headers,
    });

    request.on('response', (response) => {
      if (response.statusCode && response.statusCode >= 400) {
        reject(new Error(`Download failed (${response.statusCode})`));
        return;
      }

      const out = fs.createWriteStream(targetPath);
      response.on('data', (chunk) => out.write(chunk));
      response.on('end', () => {
        out.end();
        resolve();
      });
      response.on('error', (err) => {
        out.end();
        reject(err);
      });
      out.on('error', reject);
    });

    request.on('error', reject);
    request.end();
  });

  return targetPath;
}

async function createWindow() {
  const preloadPath = path.join(__dirname, 'preload.js');

  mainWindow = new BrowserWindow({
    width: 1280,
    height: 800,
    fullscreen: true,
    autoHideMenuBar: true,
    webPreferences: {
      preload: preloadPath,
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      devTools: isDev,
    },
  });

  mainWindow.setMenuBarVisibility(false);

  mainWindow.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  mainWindow.webContents.on('will-navigate', (event) => {
    event.preventDefault();
  });

  if (isDev) {
    await mainWindow.loadURL('http://localhost:5174');
  } else {
    const indexPath = path.join(__dirname, '..', 'dist', 'index.html');
    await mainWindow.loadFile(indexPath);
  }

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

function registerIpcHandlers() {
  ipcMain.handle('config:get', async () => {
    return readConfigOrThrow();
  });

  ipcMain.handle('secureStorage:set', async (_event, key: string, value: string) => {
    ensureSafeStorageAvailable();
    const store = readSecureStore();
    const encrypted = safeStorage.encryptString(value).toString('base64');
    store[key] = encrypted;
    writeSecureStore(store);
    return { success: true as const };
  });

  ipcMain.handle('secureStorage:get', async (_event, key: string) => {
    ensureSafeStorageAvailable();
    const store = readSecureStore();
    const encrypted = store[key];
    if (!encrypted) return { success: true as const, value: undefined as string | undefined };
    const decrypted = safeStorage.decryptString(Buffer.from(encrypted, 'base64'));
    return { success: true as const, value: decrypted };
  });

  ipcMain.handle('secureStorage:remove', async (_event, key: string) => {
    ensureSafeStorageAvailable();
    const store = readSecureStore();
    delete store[key];
    writeSecureStore(store);
    return { success: true as const };
  });

  ipcMain.handle('file:open', async (_event, filePath: string) => {
    await shell.openPath(filePath);
    return { success: true as const };
  });

  ipcMain.handle('file:downloadAndOpen', async (_event, url: string, filename: string, _localPath?: string, token?: string) => {
    const headers: Record<string, string> = {};
    if (token) {
      headers.Authorization = `Bearer ${token}`;
      headers['X-Viewer-Token'] = token;
    }
    const downloadedPath = await downloadToTemp(url, headers, filename);
    const result = await shell.openPath(downloadedPath);
    if (result) {
      return { success: false as const, error: result };
    }
    return { success: true as const };
  });

  ipcMain.handle('app:quit', async () => {
    app.quit();
    return { success: true as const };
  });
}

app.whenReady().then(async () => {
  try {
    readConfigOrThrow();
  } catch (error: any) {
    dialog.showErrorBox('Configuration Error', error?.message || 'config.json is required and was not found');
    app.quit();
    return;
  }

  registerIpcHandlers();
  await createWindow();

  globalShortcut.register('CommandOrControl+Shift+Q', () => {
    app.quit();
  });

  app.on('activate', async () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      await createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
