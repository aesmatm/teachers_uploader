import { STORAGE_KEYS } from './constants';

export type ViewerConfig = {
  apiBaseUrl: string;
  viewer_token?: string | null;
  classroom_code?: string | null;
  reconnectInterval?: number;
  cacheEnabled?: boolean;
  device_id?: string | null;
};

export let cachedConfig: ViewerConfig | null = null;

export async function loadConfig(): Promise<ViewerConfig> {
  if (cachedConfig) return cachedConfig;

  if (!window.electronAPI?.getConfig) {
    throw new Error('Electron API is not available');
  }

  const config = (await window.electronAPI.getConfig()) as ViewerConfig;

  if (!config || typeof config.apiBaseUrl !== 'string' || !config.apiBaseUrl.trim()) {
    throw new Error('config.json is missing apiBaseUrl');
  }

  cachedConfig = config;
  return config;
}

export async function getApiBaseUrl(): Promise<string> {
  const cfg = await loadConfig();
  return cfg.apiBaseUrl;
}

// Synchronous version for immediate use (uses cached value)
export function getApiBaseUrlSync(): string {
  if (!cachedConfig?.apiBaseUrl) {
    throw new Error('apiBaseUrl is not loaded');
  }
  return cachedConfig.apiBaseUrl;
}

// Get viewer token from secure storage or config
export async function getViewerToken(): Promise<string | null> {
  // First check cached config
  if (cachedConfig?.viewer_token) {
    return cachedConfig.viewer_token;
  }
  
  if (typeof window !== 'undefined') {
    const storedToken = localStorage.getItem(STORAGE_KEYS.VIEWER_TOKEN);
    if (storedToken) return storedToken;
  }

  return null;
}

// Synchronous version (uses cached value only)
export function getViewerTokenSync(): string | null {
  if (cachedConfig?.viewer_token) {
    return cachedConfig.viewer_token;
  }
  
  if (typeof window !== 'undefined') {
    return localStorage.getItem(STORAGE_KEYS.VIEWER_TOKEN);
  }

  return null;
}

// Get classroom code from config
export function getClassroomCode(): string | null {
  if (cachedConfig?.classroom_code) {
    return cachedConfig.classroom_code;
  }
  if (typeof window !== 'undefined') {
    const stored = localStorage.getItem('classroom_code');
    return stored || null;
  }
  return null;
}

// Get device ID from config or generate one
export function getDeviceId(): string {
  if (cachedConfig?.device_id) {
    return cachedConfig.device_id;
  }
  
  // Generate and store device ID if not exists
  let deviceId = localStorage.getItem(STORAGE_KEYS.DEVICE_ID);
  if (!deviceId) {
    // Generate a unique device ID
    deviceId = `WIN-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    localStorage.setItem(STORAGE_KEYS.DEVICE_ID, deviceId);
  }
  
  return deviceId;
}

// Update cached config (for runtime updates)
export function updateConfig(config: any): void {
  cachedConfig = config;
}
