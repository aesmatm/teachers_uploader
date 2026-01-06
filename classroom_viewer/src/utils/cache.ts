import { STORAGE_KEYS, API_CONFIG } from './constants';
import logger from './logger';

export interface CacheEntry<T = any> {
  data: T;
  timestamp: number;
}

export const getCacheKey = (url: string, params?: any): string => {
  return `${STORAGE_KEYS.CACHE_PREFIX}${url}_${JSON.stringify(params || {})}`;
};

export const getCachedData = <T = any>(key: string): T | null => {
  try {
    const cached = localStorage.getItem(key);
    if (!cached) return null;

    const { data, timestamp } = JSON.parse(cached) as CacheEntry<T>;
    if (Date.now() - timestamp > API_CONFIG.CACHE_EXPIRY) {
      localStorage.removeItem(key);
      return null;
    }

    return data;
  } catch (error) {
    logger.error('Error reading from cache:', error);
    return null;
  }
};

export const setCachedData = <T = any>(key: string, data: T): void => {
  try {
    localStorage.setItem(key, JSON.stringify({
      data,
      timestamp: Date.now(),
    }));
  } catch (error) {
    logger.error('Error caching data:', error);
  }
};

export const clearCache = (): void => {
  try {
    Object.keys(localStorage).forEach(key => {
      if (key.startsWith(STORAGE_KEYS.CACHE_PREFIX)) {
        localStorage.removeItem(key);
      }
    });
  } catch (error) {
    logger.error('Error clearing cache:', error);
  }
};
