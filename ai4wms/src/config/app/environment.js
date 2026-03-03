/**
 * Environment configuration
 */

export const ENV = {
  NODE_ENV: import.meta.env.NODE_ENV || 'development',
  API_BASE_URL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000',
  APP_NAME: import.meta.env.VITE_APP_NAME || 'AI4WMS',
  APP_VERSION: import.meta.env.VITE_APP_VERSION || '1.0.0',
  
  // Feature flags
  FEATURES: {
    ENABLE_LOGGING: import.meta.env.VITE_ENABLE_LOGGING === 'true',
    ENABLE_ANALYTICS: import.meta.env.VITE_ENABLE_ANALYTICS === 'true',
    ENABLE_DEBUG: import.meta.env.NODE_ENV === 'development',
  },
  
  // API Configuration
  API: {
    TIMEOUT: parseInt(import.meta.env.VITE_API_TIMEOUT) || 30000,
    RETRY_ATTEMPTS: parseInt(import.meta.env.VITE_API_RETRY_ATTEMPTS) || 3,
  },
  
  // Security
  SECURITY: {
    JWT_SECRET: import.meta.env.VITE_REACT_APP_PASS_SECRET || '1f7f3cd5961fe005eef886aba4a6b2415a82639e',
    SESSION_TIMEOUT: parseInt(import.meta.env.VITE_SESSION_TIMEOUT) || 1800000, // 30 minutes
  },
};

export const isDevelopment = ENV.NODE_ENV === 'development';
export const isProduction = ENV.NODE_ENV === 'production';
export const isTest = ENV.NODE_ENV === 'test';

export default ENV;