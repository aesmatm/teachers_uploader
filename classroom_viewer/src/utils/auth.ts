import axios from 'axios';
import logger from './logger';
import { STORAGE_KEYS } from './constants';
import { 
  getApiBaseUrl, 
  getClassroomCode, 
  getDeviceId, 
  getViewerToken, 
  updateConfig, 
  cachedConfig 
} from './config';

// Request token from API if not in config
export async function requestTokenIfNeeded(): Promise<string | null> {
  // If token already exists, use it
  const existingToken = await getViewerToken();
  if (existingToken) {
    return existingToken;
  }

  // Request new token from API
  try {
    logger.log('Requesting new viewer token from API...');
    
    // We use a fresh axios call here to avoid circular dependencies with api.ts
    const baseURL = await getApiBaseUrl();
    const classroomCode = getClassroomCode();
    const deviceId = getDeviceId();
    
    const url = '/tokens/issue';
    const fullUrl = `${baseURL}${url}`;
    
    logger.log('Token API - Request details:', {
      baseURL,
      url,
      fullURL: fullUrl,
      method: 'POST',
      data: { classroom_code: classroomCode, device_id: deviceId },
    });
    
    const response = await axios.post(fullUrl, { 
      classroom_code: classroomCode, 
      device_id: deviceId 
    });
    
    const token = response.data.token;
    
    logger.log('Token received successfully, length:', token?.length);
    
    // Store token securely
    if (typeof window !== 'undefined' && window.electronAPI?.secureStorage) {
      // Use Electron secure storage
      const result = await window.electronAPI.secureStorage.set('viewer_token', token);
      if (result.success) {
        logger.log('Token stored securely in Electron safeStorage');
      } else {
        logger.warn('Failed to store token securely, falling back to localStorage:', result.error);
        localStorage.setItem(STORAGE_KEYS.VIEWER_TOKEN, token);
      }
    } else {
      // Fallback to localStorage (web/development)
      localStorage.setItem(STORAGE_KEYS.VIEWER_TOKEN, token);
      logger.log('Token stored in localStorage (fallback)');
    }
    
    // Cache in memory for faster access
    // Note: cachedConfig is imported from config.ts, but we need to update it.
    // updateConfig function handles the update.
    updateConfig({ ...cachedConfig, viewer_token: token });
    
    return token;
  } catch (error: any) {
    logger.error('Failed to request viewer token:', error);
    logger.error('Error details:', {
      message: error.message,
      response: error.response?.data,
      status: error.response?.status,
    });
    return null;
  }
}
