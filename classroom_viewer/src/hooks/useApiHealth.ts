import { useEffect, useState } from 'react';
import api from '../utils/api';
import logger from '../utils/logger';

const HEALTH_CHECK_INTERVAL = 15000; // 15s
const HEALTH_CHECK_TIMEOUT = 5000;   // 5s

export function useApiHealth() {
  const [isOnline, setIsOnline] = useState(true);
  const [isChecking, setIsChecking] = useState(true);
  const [authError, setAuthError] = useState(false);

  useEffect(() => {
    let isMounted = true;

    const checkHealth = async () => {
      try {
        const response = await api.get('/classroom/info', {
          timeout: HEALTH_CHECK_TIMEOUT,
        });

        if (!isMounted) return;

        if (response.status === 200) {
          setIsOnline(true);
          setAuthError(false);
        } else {
          logger.warn('[HealthCheck] Unexpected status:', response.status);
          setIsOnline(false);
        }
      } catch (error: any) {
        if (!isMounted) return;
        const status = error?.response?.status;
        if (status === 401 || status === 403) {
          setIsOnline(true);
          setAuthError(true);
          return;
        }
        logger.warn('[HealthCheck] API unreachable');
        setIsOnline(false);
      } finally {
        if (isMounted) {
          setIsChecking(false);
        }
      }
    };

    // Initial check immediately
    checkHealth();

    // Periodic checks
    const interval = setInterval(checkHealth, HEALTH_CHECK_INTERVAL);

    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, []);

  return { isOnline, isChecking, authError };
}
