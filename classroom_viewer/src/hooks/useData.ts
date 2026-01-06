import { useState, useEffect, useRef } from 'react';
import api from '../utils/api';
import { getCacheKey, getCachedData, setCachedData } from '../utils/cache';
import logger from '../utils/logger';

interface UseDataOptions {
  cache?: boolean;
  ttl?: number;
  enabled?: boolean;
}

interface UseDataResult<T> {
  data: T | null; // Data is T or null
  loading: boolean;
  error: any;
  refetch: () => Promise<void>;
}

export function useData<T = any>(
  url: string,
  params: any = {},
  options: UseDataOptions = { cache: true }
): UseDataResult<T> {
  const mountedRef = useRef(true);
  
  // Normalize params to ensure stable cache key
  const paramsKey = JSON.stringify(params);

  // Helper to unwrap data if it was cached in the old { data: [...] } format
  const unwrapData = (cached: any): T | null => {
    if (!cached) return null;
    // Check if it's the old format { data: [...] } where data is an array
    if (cached.data && Array.isArray(cached.data) && !Array.isArray(cached)) {
       return cached.data as T;
    }
    return cached as T;
  };

  // Lazy initialization for instant cache hit on mount
  const [data, setData] = useState<T | null>(() => {
    if (options.enabled === false) return null;
    if (options.cache) {
      const cacheKey = getCacheKey(url, params);
      const cached = getCachedData<any>(cacheKey);
      return unwrapData(cached);
    }
    return null;
  });

  const [loading, setLoading] = useState<boolean>(() => {
    if (options.enabled === false) return false;
    if (options.cache) {
      const cacheKey = getCacheKey(url, params);
      const cached = getCachedData<any>(cacheKey);
      return !unwrapData(cached); // If cached (and unwrapped), not loading
    }
    return true;
  });

  const [error, setError] = useState<any>(null);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const fetchData = async (isRefetch = false) => {
    if (options.enabled === false) return;

    try {
      // If we already have data from cache (on mount) and it's not a refetch, 
      // we might want to skip setting loading=true to avoid flicker.
      // But for Stale-While-Revalidate, we generally want to fetch in background.
      
      if (!data || isRefetch) {
        setLoading(true);
      }
      
      setError(null);

      // Even if we have data from lazy init, we might want to check if it's stale?
      // getCachedData already checks TTL.
      // So if we have data, it's valid.
      // But we might want to re-fetch anyway to be safe (Stale-While-Revalidate).
      // For now, let's assume if cache is hit, we trust it until TTL.
      // If we want SWR, we would fetch here without clearing data.

      const cacheKey = getCacheKey(url, params);
      
      // If we didn't get data from lazy init (e.g. params changed after mount), check cache now
      let cachedData = data;
      if (!cachedData && options.cache) {
         const rawCached = getCachedData<any>(cacheKey);
         cachedData = unwrapData(rawCached);
         if (cachedData) {
            if (mountedRef.current) {
               setData(cachedData);
               setLoading(false);
            }
         }
      }

      // If we still don't have data, or if we want to revalidate...
      // Let's implement simple "Cache First" for now to maximize speed.
      // If cache exists, we stop. User can pull to refresh if needed (refetch).
      
      if (cachedData && !isRefetch) {
         return; 
      }

      logger.log(`[useData] Fetching fresh data for ${url}`);
      const response = await api.get(url, { params });
      const responseData = response.data.data || response.data;

      if (mountedRef.current) {
        setData(responseData);
        if (options.cache) {
          setCachedData(cacheKey, responseData);
        }
      }

    } catch (err: any) {
      logger.error(`[useData] Error fetching ${url}:`, err);
      if (mountedRef.current) {
        setError(err);
      }
    } finally {
      if (mountedRef.current) {
        setLoading(false);
      }
    }
  };

  useEffect(() => {
    fetchData();
  }, [url, paramsKey, options.enabled]);

  return { data, loading, error, refetch: () => fetchData(true) };
}
