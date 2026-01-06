import { app, BrowserWindow, dialog, globalShortcut, ipcMain, shell, session, safeStorage } from 'electron';
import * as path from 'path';
import * as fs from 'fs';
import axios from 'axios';

let mainWindow: BrowserWindow | null = null;
let isQuitting = false;
const isDev = process.env.NODE_ENV === 'development';

// Allow autoplay with sound
app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');
app.commandLine.appendSwitch('disable-features', 'AudioServiceOutOfProcess');


function createWindow() {
  const preloadPath = path.join(__dirname, 'preload.js');
  
  if (!fs.existsSync(preloadPath)) {
    dialog.showErrorBox('Missing preload', `preload.js not found:\n${preloadPath}`);
  }
  
  mainWindow = new BrowserWindow({
    width: 1920,
    height: 1080,
    fullscreen: false,
    frame: true,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: preloadPath,
      webSecurity: true,
    },
    backgroundColor: '#0F3D2E',
    show: true,
    icon: isDev 
      ? path.join(__dirname, '../public/icon.png')
      : path.join(__dirname, '../dist/icon.png')
  });

  // Set Content Security Policy
  session.defaultSession.webRequest.onHeadersReceived((details, callback) => {
    // Build CSP with proper directives
    const cspParts = [
      "default-src 'self'",
      "script-src 'self' 'unsafe-inline' 'unsafe-eval' blob: https://cdnjs.cloudflare.com",
      "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
      "style-src-elem 'self' 'unsafe-inline' https://fonts.googleapis.com",
      "img-src 'self' data: blob: http: https:",
      "connect-src 'self' http: https: ws: wss: data: blob:",
      "font-src 'self' data: https://fonts.gstatic.com",
      "worker-src 'self' blob: https://cdnjs.cloudflare.com",
      "media-src 'self' http: https: data: blob:",
      "frame-src 'self' http: https: data: blob:",
    ];

    const csp = cspParts.join('; ');

    callback({
      responseHeaders: {
        ...details.responseHeaders,
        'Content-Security-Policy': [csp],
      },
    });
  });
  
  mainWindow.once('ready-to-show', () => {
    mainWindow?.show();
  });
  
  mainWindow.webContents.on('did-fail-load', (event, errorCode, errorDescription) => {
    console.error('Failed to load:', errorCode, errorDescription);
    dialog.showErrorBox(
      'Failed to Load',
      `Error ${errorCode}: ${errorDescription}`
    );
  });

  // Filter out harmless DevTools Autofill errors (these are normal in Electron)
  mainWindow.webContents.on('console-message', (event, level, message, line, sourceId) => {
    const messageStr = String(message || '');
    if (messageStr.includes('Autofill.enable') || 
        messageStr.includes('Autofill.setAddresses') ||
        messageStr.includes("'Autofill.enable' wasn't found") ||
        messageStr.includes("'Autofill.setAddresses' wasn't found")) {
      return; // Suppress these harmless DevTools protocol errors
    }
  });

  if (isDev) {
    mainWindow.loadURL('http://localhost:5173');
    mainWindow.webContents.openDevTools();
  } else {
    const indexPath = path.join(app.getAppPath(), 'dist', 'index.html');
    mainWindow.loadFile(indexPath);
    // DevTools removed from production for security
    // To enable debugging, set NODE_ENV=development
  }

  // Prevent accidental close
  mainWindow.on('close', (event) => {
    // Check if it's a forced close (Ctrl+Shift+Q)
    if (!mainWindow?.webContents.isDevToolsOpened()) {
      event.preventDefault();
      
      dialog.showMessageBox(mainWindow!, {
        type: 'question',
        buttons: ['Exit', 'Cancel'],
        defaultId: 1,
        title: 'Exit Viewer',
        message: 'Are you sure you want to exit the Classroom Viewer?',
      }).then((result) => {
        if (result.response === 0) {
          mainWindow = null;
          app.quit();
        }
      });
    }
  });

  // Register admin hotkey (Ctrl+Shift+Q)
  globalShortcut.register('CommandOrControl+Shift+Q', () => {
    if (mainWindow) {
      dialog.showMessageBox(mainWindow, {
        type: 'question',
        buttons: ['Exit', 'Cancel'],
        defaultId: 1,
        title: 'Exit Viewer',
        message: 'Exit Viewer?',
      }).then((result) => {
        if (result.response === 0) {
          mainWindow = null;
          app.quit();
        }
      });
    }
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

app.whenReady().then(() => {
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
  
  app.on('before-quit', () => {
    isQuitting = true;
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('will-quit', () => {
  globalShortcut.unregisterAll();
});

// IPC Handlers
ipcMain.handle('get-config', () => {
  let configPath: string;
  
  if (isDev) {
    configPath = path.join(__dirname, '../config.json');
  } else {
    // In production, config.json is in resources folder (extraResources)
    configPath = path.join(process.resourcesPath, 'config.json');
    
    // Fallback: try app path if resources path doesn't work
    if (!fs.existsSync(configPath)) {
      configPath = path.join(app.getAppPath(), 'config.json');
    }
  }

  console.log('Reading config from:', configPath);
  
  try {
    if (!fs.existsSync(configPath)) {
      console.warn('config.json not found at:', configPath);
      console.log('App path:', app.getAppPath());
      console.log('Resources path:', process.resourcesPath);
      throw new Error(`config.json not found at ${configPath}`);
    }
    
    const configData = fs.readFileSync(configPath, 'utf-8');
    const config = JSON.parse(configData);
    console.log('Config loaded successfully');
    return config;
  } catch (error: any) {
    console.error('Error reading config.json:', error);
    console.error('Error details:', {
      path: configPath,
      exists: fs.existsSync(configPath),
      appPath: app.getAppPath(),
      resourcesPath: process.resourcesPath,
    });
    
    // Return default config
    return {
      apiBaseUrl: 'http://localhost:8000/api/viewer',
      viewer_token: null,
      classroom_code: null,
      reconnectInterval: 5000,
      cacheEnabled: true,
      persist_annotations: false,
    };
  }
});

ipcMain.handle('open-file', async (event, filePath: string) => {
  try {
    await shell.openPath(filePath);
  } catch (error) {
    console.error('Error opening file:', error);
  }
});

// Secure storage handlers for sensitive data (tokens)
ipcMain.handle('secure-storage-set', async (event, key: string, value: string) => {
  try {
    if (!safeStorage.isEncryptionAvailable()) {
      console.warn('Encryption not available, falling back to localStorage');
      // Fallback: store in a secure location or warn user
      return { success: false, error: 'Encryption not available' };
    }
    
    const encrypted = safeStorage.encryptString(value);
    // Store encrypted data in a secure location
    // For now, we'll use a simple file-based approach
    const storageDir = path.join(app.getPath('userData'), 'secure');
    if (!fs.existsSync(storageDir)) {
      fs.mkdirSync(storageDir, { recursive: true });
    }
    
    const storagePath = path.join(storageDir, `${key}.enc`);
    fs.writeFileSync(storagePath, encrypted);
    
    return { success: true };
  } catch (error: any) {
    console.error('Error storing secure data:', error);
    return { success: false, error: error.message };
  }
});

ipcMain.handle('secure-storage-get', async (event, key: string) => {
  try {
    if (!safeStorage.isEncryptionAvailable()) {
      console.warn('Encryption not available');
      return { success: false, error: 'Encryption not available' };
    }
    
    const storagePath = path.join(app.getPath('userData'), 'secure', `${key}.enc`);
    if (!fs.existsSync(storagePath)) {
      return { success: false, error: 'Key not found' };
    }
    
    const encrypted = fs.readFileSync(storagePath);
    const decrypted = safeStorage.decryptString(encrypted);
    
    return { success: true, value: decrypted };
  } catch (error: any) {
    console.error('Error retrieving secure data:', error);
    return { success: false, error: error.message };
  }
});



ipcMain.handle('download-and-open', async (event, url: string, filename: string, localPath?: string, token?: string) => {
  try {
    // If localPath is provided, try to open it directly
    if (localPath) {
        const normalizedPath = path.normalize(localPath);
        console.log('Attempting to open local path:', normalizedPath);
        
        if (fs.existsSync(normalizedPath)) {
            console.log('File exists locally.');
            const error = await shell.openPath(normalizedPath);
            if (error) {
                console.error('Error opening local file (shell.openPath):', error);
                // Continue to download fallback if local open failed
            } else {
                console.log('File opened successfully via local path.');
                return { success: true };
            }
        } else {
            console.warn('Local path provided but file does not exist:', normalizedPath);
        }
    }

    const tempDir = app.getPath('temp');
    const filePath = path.join(tempDir, filename);
    
    console.log(`Downloading ${url} to ${filePath}`);
    
    const headers: Record<string, string> = {};
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const response = await axios({
      method: 'GET',
      url: url,
      responseType: 'stream',
      headers: headers,
    });

    const writer = fs.createWriteStream(filePath);

    return new Promise((resolve, reject) => {
      response.data.pipe(writer);
      
      let error: Error | null = null;
      
      writer.on('error', (err: Error) => {
        error = err;
        writer.close();
        reject(err);
      });
      
      writer.on('close', async () => {
        if (!error) {
          console.log('Download finished, opening file...');
          try {
            const openError = await shell.openPath(filePath);
            if (openError) {
                console.error('Error opening downloaded file (shell.openPath):', openError);
                resolve({ success: false, error: openError });
            } else {
                resolve({ success: true });
            }
          } catch (err: any) {
            console.error('Error opening file:', err);
            resolve({ success: false, error: err.message });
          }
        }
      });
    });
  } catch (error: any) {
    console.error('Error downloading file:', error);
    return { success: false, error: error.message };
  }
});

ipcMain.handle('secure-storage-remove', async (event, key: string) => {
  try {
    const storagePath = path.join(app.getPath('userData'), 'secure', `${key}.enc`);
    if (fs.existsSync(storagePath)) {
      fs.unlinkSync(storagePath);
    }
    return { success: true };
  } catch (error: any) {
    console.error('Error removing secure data:', error);
    return { success: false, error: error.message };
  }
});
