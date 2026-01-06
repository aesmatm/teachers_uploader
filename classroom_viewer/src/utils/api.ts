import axios, { AxiosInstance, AxiosResponse } from 'axios';
import { getApiBaseUrl, getApiBaseUrlSync, getViewerTokenSync } from './config';
import logger from './logger';
import { API_CONFIG } from './constants';
import { getCacheKey, getCachedData } from './cache';

let api: AxiosInstance;
let initPromise: Promise<AxiosInstance> | null = null;
let isInitialized = false;

api = axios.create({
  baseURL: getApiBaseUrlSync(),
  timeout: API_CONFIG.TIMEOUT,
  headers: {
    'Accept': 'application/json',
  },
});

export async function initApi(): Promise<AxiosInstance> {
  // Return existing promise if already initializing
  if (initPromise) {
    return initPromise;
  }

  // Return api if already initialized
  if (isInitialized) {
    return api;
  }

  // Create new initialization promise
  initPromise = (async () => {
    try {
      const baseURL = await getApiBaseUrl();
      api.defaults.baseURL = baseURL;
      
      logger.log('Initializing API with baseURL:', baseURL);
      
      // Request token if needed (before any API calls)
      const { requestTokenIfNeeded } = await import('./auth');
      const token = await requestTokenIfNeeded();
      
      if (token) {
        logger.log('API initialized with token (length:', token.length, ')');
      } else {
        logger.warn('API initialized without token - some requests may fail');
      }
      
      isInitialized = true;
      return api;
    } catch (error) {
      // Reset promise on error so it can be retried
      initPromise = null;
      throw error;
    }
  })();

  return initPromise;
}

export function getApi(): AxiosInstance {
  return api;
}

// Add viewer token and update baseURL dynamically
api.interceptors.request.use((config) => {
  const baseURL = getApiBaseUrlSync();
  if (baseURL && config.baseURL !== baseURL) {
    config.baseURL = baseURL;
  }
  const token = getViewerTokenSync();
  if (token) {
    // Use Authorization: Bearer (preferred) and X-Viewer-Token (fallback for backward compatibility)
    config.headers['Authorization'] = `Bearer ${token}`;
    config.headers['X-Viewer-Token'] = token;
    logger.log('Request interceptor: Token added to headers for', config.url, 'Method:', config.method);
  } else {
    logger.warn('Request interceptor: No token available for', config.url, 'Method:', config.method);
  }
  return config;
});

// Cache responses in localStorage
// const cachePrefix = STORAGE_KEYS.CACHE_PREFIX;
// const cacheExpiry = API_CONFIG.CACHE_EXPIRY;

// Interceptor to add caching - check cache but don't block request
// Cache will be used in response interceptor if request fails
api.interceptors.request.use((config) => {
  // Just pass through - cache is handled in response interceptor
  return config;
});

api.interceptors.response.use(
  (response) => {
    // Cache is now handled by useData hook to avoid double caching and format issues
    return response;
  },
  (error) => {
    // Try to return cached data on error
    if (error.config) {
      const cacheKey = getCacheKey(error.config.url || '', error.config.params);
      const cached = getCachedData(cacheKey);
      if (cached) {
        // Return a proper axios response object
        const cachedResponse: AxiosResponse = {
          data: cached,
          status: 200,
          statusText: 'OK',
          headers: {},
          config: error.config,
          request: error.request,
        };
        return Promise.resolve(cachedResponse);
      }
    }
    return Promise.reject(error);
  }
);

// Teaching Mode API
export const teachingModeApi = {
  getClassroomInfo: () => getApi().get('/classroom/info'),
  logEvent: (event: string, fileId?: number) => 
    getApi().post('/teaching-mode/event', { event, file_id: fileId }),
};

// Viewer Token API
export const viewerTokenApi = {
  issue: (classroomCode?: string, deviceId?: string) => {
    const api = getApi();
    const url = '/tokens/issue';
    const fullUrl = `${api.defaults.baseURL}${url}`;
    logger.log('Token API - Request details:', {
      baseURL: api.defaults.baseURL,
      url,
      fullURL: fullUrl,
      method: 'POST',
      data: { classroom_code: classroomCode, device_id: deviceId },
    });
    return api.post(url, { classroom_code: classroomCode, device_id: deviceId });
  },
};

export default api;

