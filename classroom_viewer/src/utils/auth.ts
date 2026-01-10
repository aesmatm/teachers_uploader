import axios from 'axios';
import logger from './logger';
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
    
    if (typeof window !== 'undefined') {
      localStorage.setItem('viewer_token', token);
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
