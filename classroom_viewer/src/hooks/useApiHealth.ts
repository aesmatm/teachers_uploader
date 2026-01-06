import { useState, useEffect, useRef } from 'react';
import { getApi, initApi } from '../utils/api';
import logger from '../utils/logger';
import { API_CONFIG } from '../utils/constants';

// Use the singleton initApi promise from api.ts
const initPromise = initApi().catch((error) => {
  logger.error('Failed to initialize API:', error);
});

export function useApiHealth() {
  const [isOnline, setIsOnline] = useState(true);
  const [isChecking, setIsChecking] = useState(true);
  const hasCompletedFirstCheck = useRef(false);

  useEffect(() => {
    const checkHealth = async () => {
      try {
        // Wait for API initialization
        await initPromise;
        
        const api = getApi();
        const response = await api.get('/subjects');
        
        logger.log('API health check response:', response.status, response.statusText);
        
        if (response.status === 200) {
          setIsOnline(true);
          if (!hasCompletedFirstCheck.current) {
            setIsChecking(false);
            hasCompletedFirstCheck.current = true;
            logger.log('First health check completed successfully, rendering main UI');
          }
        } else {
          logger.warn('API health check failed:', response.status, response.statusText);
          setIsOnline(false);
          if (!hasCompletedFirstCheck.current) {
            setIsChecking(false);
            hasCompletedFirstCheck.current = true;
          }
        }
      } catch (error: any) {
        logger.error('API health check error:', error);
        setIsOnline(false);
        if (!hasCompletedFirstCheck.current) {
          setIsChecking(false);
          hasCompletedFirstCheck.current = true;
        }
      }
    };

    const startHealthCheck = async () => {
      await initPromise;
      await checkHealth();
    };

    const timeout = setTimeout(startHealthCheck, API_CONFIG.HEALTH_CHECK_DELAY);
    const interval = setInterval(() => {
      if (hasCompletedFirstCheck.current) {
        checkHealth();
      }
    }, API_CONFIG.HEALTH_CHECK_INTERVAL);

    return () => {
      clearTimeout(timeout);
      clearInterval(interval);
    };
  }, []);

  return { isOnline, isChecking };
}

