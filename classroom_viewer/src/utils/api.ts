import axios, { AxiosInstance, AxiosResponse } from 'axios';
import logger from './logger';
import { getViewerTokenSync, getDeviceId, loadConfig, updateConfig } from './config';
import { getCacheKey, getCachedData } from './cache';
import { STORAGE_KEYS } from './constants';

const api: AxiosInstance = axios.create({
  baseURL: '',
  timeout: 30000,
  headers: {
    Accept: 'application/json',
  },
});

export async function initApi(): Promise<void> {
  const cfg = await loadConfig();
  updateConfig(cfg);

  api.defaults.baseURL = cfg.apiBaseUrl;
  if (cfg.classroom_code) {
    localStorage.setItem('classroom_code', cfg.classroom_code);
  }

  const readSecureToken = async (): Promise<string | null> => {
    try {
      const res = await window.electronAPI?.secureStorage?.get(STORAGE_KEYS.VIEWER_TOKEN);
      if (res?.success && res.value) return res.value;
    } catch {
      return null;
    }
    return null;
  };

  const persistToken = async (token: string): Promise<void> => {
    localStorage.setItem(STORAGE_KEYS.VIEWER_TOKEN, token);
    try {
      await window.electronAPI?.secureStorage?.set(STORAGE_KEYS.VIEWER_TOKEN, token);
    } catch {
      return;
    }
  };

  let token: string | null = (await readSecureToken()) || cfg.viewer_token || localStorage.getItem(STORAGE_KEYS.VIEWER_TOKEN);

  if (!token) {
    const classroomCode = cfg.classroom_code || localStorage.getItem('classroom_code') || undefined;
    if (classroomCode) {
      try {
        const deviceId = cfg.device_id || getDeviceId();
        const response = await api.post('/tokens/issue', {
          classroom_code: classroomCode,
          device_id: deviceId,
        });

        const issuedToken =
          response.data?.token ||
          response.data?.viewer_token ||
          response.data?.data?.token ||
          response.data?.data?.viewer_token;

        if (typeof issuedToken === 'string' && issuedToken) {
          token = issuedToken;
          updateConfig({ ...cfg, viewer_token: token });
          await persistToken(token);
        }
      } catch (error) {
        logger.warn('[Viewer API] Token issue failed');
      }
    }
  } else {
    await persistToken(token);
    updateConfig({ ...cfg, viewer_token: token });
  }
}

/**
 * Request interceptor
 * - Attach viewer token
 */
api.interceptors.request.use((config) => {
  const token = getViewerTokenSync();

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
    config.headers['X-Viewer-Token'] = token;
  } else {
    logger.warn('[Viewer API] No token available for', config.url);
  }

  return config;
});

/**
 * Response interceptor
 * - Fallback to cache on failure
 */
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.config) {
      const cacheKey = getCacheKey(
        error.config.url || '',
        error.config.params
      );

      const cached = getCachedData(cacheKey);

      if (cached) {
        logger.warn('[Viewer API] Using cached data for', error.config.url);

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

/* ===========================
   VIEWER APIs
=========================== */

export const teachingModeApi = {
  getClassroomInfo: () => api.get('/classroom/info'),

  logEvent: (event: string, fileId?: number) =>
    api.post('/teaching-mode/event', {
      event,
      file_id: fileId,
    }),
};

export const viewerTokenApi = {
  issue: (classroomCode?: string, deviceId?: string) =>
    api.post('/tokens/issue', {
      classroom_code: classroomCode,
      device_id: deviceId,
    }),
};

export default api;
