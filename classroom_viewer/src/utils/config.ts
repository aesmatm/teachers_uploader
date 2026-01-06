// Get API base URL from config.json or environment
import logger from './logger';
import { STORAGE_KEYS } from './constants';

export let cachedConfig: any = null;

export async function getApiBaseUrl(): Promise<string> {
  // Try to read from Electron API first
  if (typeof window !== 'undefined' && window.electronAPI) {
    try {
      if (!cachedConfig) {
        cachedConfig = await window.electronAPI.getConfig();
      }
      return cachedConfig.apiBaseUrl || 'http://localhost:8000/api/viewer';
    } catch (error) {
      logger.error('Error reading config from Electron:', error);
    }
  }

  // Web Fallback: Fetch config.json
  if (typeof window !== 'undefined' && !window.electronAPI) {
    try {
      if (!cachedConfig) {
        const response = await fetch('/config.json');
        if (response.ok) {
           const contentType = response.headers.get('content-type');
           if (contentType && contentType.includes('application/json')) {
              const data = await response.json();
              cachedConfig = { ...cachedConfig, ...data };
           }
        }
      }
      if (cachedConfig?.apiBaseUrl) return cachedConfig.apiBaseUrl;
    } catch (e) {
      logger.warn("Failed to fetch config.json", e);
    }
  }

  // Fallback to environment variable
  if (import.meta.env.VITE_API_BASE_URL) {
    return import.meta.env.VITE_API_BASE_URL;
  }

  // Default fallback
  return 'http://localhost:8000/api/viewer';
}

// Synchronous version for immediate use (uses cached value)
export function getApiBaseUrlSync(): string {
  if (cachedConfig?.apiBaseUrl) {
    return cachedConfig.apiBaseUrl;
  }
  return import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api/viewer';
}

// Initialize config on module load (for Electron)
// Only load if Electron API is available
if (typeof window !== 'undefined' && window.electronAPI && window.electronAPI.getConfig) {
  window.electronAPI.getConfig().then((config: any) => {
    cachedConfig = config;
  }).catch((error: any) => {
    logger.error('Error loading config:', error);
  });
}

// Get viewer token from secure storage or config
export async function getViewerToken(): Promise<string | null> {
  // First check cached config
  if (cachedConfig?.viewer_token) {
    return cachedConfig.viewer_token;
  }
  
  // Try secure storage (Electron only)
  if (typeof window !== 'undefined' && window.electronAPI?.secureStorage) {
    try {
      const result = await window.electronAPI.secureStorage.get('viewer_token');
      if (result.success && result.value) {
        // Cache in memory for faster access
        updateConfig({ ...cachedConfig, viewer_token: result.value });
        return result.value;
      }
    } catch (error) {
      logger.warn('Failed to get token from secure storage:', error);
    }
  }
  
  // Fallback to localStorage (for web/development)
  if (typeof window !== 'undefined') {
    const storedToken = localStorage.getItem(STORAGE_KEYS.VIEWER_TOKEN);
    if (storedToken) {
      return storedToken;
    }
  }
  
  // Finally check environment variable
  return import.meta.env.VITE_VIEWER_TOKEN || null;
}

// Synchronous version (uses cached value only)
export function getViewerTokenSync(): string | null {
  if (cachedConfig?.viewer_token) {
    return cachedConfig.viewer_token;
  }
  
  // Fallback to localStorage for immediate access
  if (typeof window !== 'undefined') {
    return localStorage.getItem('viewer_token');
  }
  
  return null;
}

// Get classroom code from config
export function getClassroomCode(): string | null {
  if (cachedConfig?.classroom_code) {
    return cachedConfig.classroom_code;
  }
  return import.meta.env.VITE_CLASSROOM_CODE || null;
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



