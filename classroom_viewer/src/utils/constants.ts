/**
 * Application Constants
 * Centralized constants to avoid magic numbers and improve maintainability
 */

// API Configuration
export const API_CONFIG = {
  TIMEOUT: 30000, // 30 seconds
  CACHE_EXPIRY: 5 * 60 * 1000, // 5 minutes
  HEALTH_CHECK_INTERVAL: 10000, // 10 seconds
  HEALTH_CHECK_DELAY: 500, // 500ms initial delay
} as const;

// Teaching Mode Configuration
export const TEACHING_MODE = {
  INACTIVITY_TIMEOUT: 60 * 60 * 1000, // 60 minutes
  CHECK_INTERVAL: 60000, // Check every minute
  GESTURE_TAP_COUNT: 5, // 5 taps to activate
  GESTURE_TIMEOUT: 2000, // 2 seconds between taps
  GESTURE_AREA: {
    X_THRESHOLD: 0.8, // Last 20% of width
    Y_THRESHOLD: 0.2, // First 20% of height
  },
} as const;

// PDF Configuration
export const PDF_CONFIG = {
  DEFAULT_SCALE: 1.5,
  MIN_SCALE: 0.5,
  MAX_SCALE: 3,
  SCALE_STEP: 0.25,
} as const;

// Annotation Configuration
export const ANNOTATION_CONFIG = {
  DEFAULT_PEN_SIZE: 3,
  HIGHLIGHTER_WIDTH: 15,
  HIGHLIGHTER_OPACITY: 0.4,
  DEFAULT_COLOR: '#000000',
  HIGHLIGHTER_COLOR: 'rgba(255, 255, 0, 0.4)',
  ANNOTATIONS_PREFIX: 'annotations_',
} as const;

// Storage Keys
export const STORAGE_KEYS = {
  VIEWER_TOKEN: 'viewer_token',
  DEVICE_ID: 'viewer_device_id',
  CACHE_PREFIX: 'viewer_cache_',
  ANNOTATIONS_PREFIX: 'annotations_',
} as const;

// Window Configuration
export const WINDOW_CONFIG = {
  DEFAULT_WIDTH: 1920,
  DEFAULT_HEIGHT: 1080,
  BACKGROUND_COLOR: '#0F3D2E',
} as const;

export default {
  API_CONFIG,
  TEACHING_MODE,
  PDF_CONFIG,
  ANNOTATION_CONFIG,
  STORAGE_KEYS,
  WINDOW_CONFIG,
};

