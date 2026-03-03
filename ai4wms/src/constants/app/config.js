// Application configuration constants
export const APP_CONFIG = {
  NAME: 'AI4WMS',
  VERSION: '1.0.0',
  DESCRIPTION: 'Warehouse Management System',
  
  // Theme configuration
  THEME: {
    PRIMARY_COLOR: '#1976d2',
    SECONDARY_COLOR: '#42a5f5',
  },
  
  // Layout configuration
  LAYOUT: {
    DRAWER_WIDTH: 280,
    HEADER_HEIGHT: 64,
  },
  
  // Session configuration
  SESSION: {
    TIMEOUT: 30 * 60 * 1000, // 30 minutes in milliseconds
    WARNING_TIME: 5 * 60 * 1000, // 5 minutes warning
  },
  
  // API configuration
  API: {
    TIMEOUT: 30000, // 30 seconds
    RETRY_ATTEMPTS: 3,
  },
};

export default APP_CONFIG;