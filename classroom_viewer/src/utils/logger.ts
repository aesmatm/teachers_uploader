/**
 * Logger utility for Classroom Viewer
 * Prevents console.log from appearing in production builds
 */

const isDev = import.meta.env.DEV || process.env.NODE_ENV === 'development';

export const logger = {
  /**
   * Log debug messages (only in development)
   */
  log: (...args: any[]): void => {
    if (isDev) {
      console.log('[LOG]', ...args);
    }
  },

  /**
   * Log warning messages (always logged)
   */
  warn: (...args: any[]): void => {
    if (isDev) {
      console.warn('[WARN]', ...args);
    } else {
      // In production, only log critical warnings
      console.warn('[WARN]', ...args);
    }
  },

  /**
   * Log error messages (always logged)
   */
  error: (...args: any[]): void => {
    // Errors are always logged, even in production
    console.error('[ERROR]', ...args);
  },

  /**
   * Log info messages (only in development)
   */
  info: (...args: any[]): void => {
    if (isDev) {
      console.info('[INFO]', ...args);
    }
  },

  /**
   * Log debug messages with grouping (only in development)
   */
  group: (label: string, ...args: any[]): void => {
    if (isDev) {
      console.group(label);
      console.log(...args);
      console.groupEnd();
    }
  },

  /**
   * Log table data (only in development)
   */
  table: (data: any): void => {
    if (isDev) {
      console.table(data);
    }
  },
};

export default logger;

