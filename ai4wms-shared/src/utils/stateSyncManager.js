/**
 * State Sync Manager - Bidirectional Redux state sharing across MFEs
 * Supports Shell ↔ Inbound ↔ Outbound communication
 */

// Cookie utility functions
export const cookieUtils = {
  set(name, value, days = 7) {
    const expires = new Date();
    expires.setTime(expires.getTime() + (days * 24 * 60 * 60 * 1000));
    document.cookie = `${name}=${encodeURIComponent(value)}; expires=${expires.toUTCString()}; path=/; samesite=strict`;
  },

  get(name) {
    const nameEQ = name + "=";
    const ca = document.cookie.split(';');
    for(let i = 0; i < ca.length; i++) {
      let c = ca[i];
      while (c.charAt(0) === ' ') c = c.substring(1, c.length);
      if (c.indexOf(nameEQ) === 0) return decodeURIComponent(c.substring(nameEQ.length, c.length));
    }
    return null;
  },

  delete(name) {
    document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;`;
  },

  getJSON(name) {
    const value = this.get(name);
    if (!value) return null;
    try {
      return JSON.parse(value);
    } catch (error) {
      console.error(`Error parsing cookie ${name}:`, error);
      return null;
    }
  },

  setJSON(name, value, days = 7) {
    this.set(name, JSON.stringify(value), days);
  }
};

// BroadcastChannel for real-time cross-tab/cross-port communication
const CHANNEL_NAME = 'mfe_state_sync';
let broadcastChannel = null;

// Initialize BroadcastChannel if supported
try {
  if (typeof BroadcastChannel !== 'undefined') {
    broadcastChannel = new BroadcastChannel(CHANNEL_NAME);
  }
} catch (error) {
  console.warn('BroadcastChannel not supported:', error);
}

/**
 * State Sync Manager Class
 */
export class StateSyncManager {
  constructor(config = {}) {
    this.appName = config.appName || 'unknown';
    this.dispatch = config.dispatch;
    this.actions = config.actions || {};
    this.listeners = [];
    this.cookieCheckInterval = null;
    this.lastKnownState = {};
    
    // Configuration
    this.syncInterval = config.syncInterval || 2000; // Check every 2 seconds
    this.cookieExpiry = config.cookieExpiry || 7; // 7 days
    
    // State keys to sync
    this.stateKeys = config.stateKeys || ['user_data', 'auth_token'];
  }

  /**
   * Initialize the sync manager
   */
  initialize() {
    console.log(`[StateSyncManager] Initializing for ${this.appName}`);
    
    // Load initial state from cookies
    this.loadStateFromCookies();
    
    // Set up BroadcastChannel listener
    this.setupBroadcastListener();
    
    // Set up cookie polling (fallback for cross-origin)
    this.setupCookiePolling();
    
    // Set up storage event listener (for same-origin tabs)
    this.setupStorageListener();
    
    return this;
  }

  /**
   * Load state from cookies and update Redux
   */
  loadStateFromCookies() {
    const userData = cookieUtils.getJSON('user_data');
    const authToken = cookieUtils.get('auth_token');
    
    if (this.dispatch && this.actions.initializeAuth) {
      this.dispatch(this.actions.initializeAuth());
    }
    
    // Update last known state
    this.lastKnownState = {
      user_data: userData,
      auth_token: authToken
    };
    
    return { userData, authToken };
  }

  /**
   * Broadcast state changes to other MFEs
   */
  broadcastStateChange(type, payload) {
    const message = {
      type,
      payload,
      source: this.appName,
      timestamp: Date.now()
    };
    
    // Broadcast via BroadcastChannel
    if (broadcastChannel) {
      try {
        broadcastChannel.postMessage(message);
        console.log(`[StateSyncManager] Broadcasted ${type} from ${this.appName}`, payload);
      } catch (error) {
        console.error('[StateSyncManager] Broadcast error:', error);
      }
    }
    
    // Also store in cookies for cross-origin access
    if (type === 'USER_DATA_UPDATE') {
      cookieUtils.setJSON('user_data', payload, this.cookieExpiry);
    } else if (type === 'TOKEN_UPDATE') {
      cookieUtils.set('auth_token', payload, this.cookieExpiry);
    } else if (type === 'LOGOUT') {
      cookieUtils.delete('user_data');
      cookieUtils.delete('auth_token');
    }
  }

  /**
   * Set up BroadcastChannel listener
   */
  setupBroadcastListener() {
    if (!broadcastChannel) return;
    
    broadcastChannel.onmessage = (event) => {
      const { type, payload, source } = event.data;
      
      // Ignore messages from self
      if (source === this.appName) return;
      
      console.log(`[StateSyncManager] Received ${type} from ${source}`, payload);
      
      // Handle different message types
      this.handleStateUpdate(type, payload);
    };
  }

  /**
   * Set up cookie polling (fallback mechanism)
   */
  setupCookiePolling() {
    this.cookieCheckInterval = setInterval(() => {
      this.checkCookieChanges();
    }, this.syncInterval);
  }

  /**
   * Check for cookie changes
   */
  checkCookieChanges() {
    const currentUserData = cookieUtils.getJSON('user_data');
    const currentToken = cookieUtils.get('auth_token');
    
    // Check if user data changed
    if (JSON.stringify(currentUserData) !== JSON.stringify(this.lastKnownState.user_data)) {
      console.log('[StateSyncManager] User data changed via cookie');
      this.handleStateUpdate('USER_DATA_UPDATE', currentUserData);
      this.lastKnownState.user_data = currentUserData;
    }
    
    // Check if token changed
    if (currentToken !== this.lastKnownState.auth_token) {
      console.log('[StateSyncManager] Token changed via cookie');
      this.handleStateUpdate('TOKEN_UPDATE', currentToken);
      this.lastKnownState.auth_token = currentToken;
    }
    
    // Check for logout
    if (!currentToken && this.lastKnownState.auth_token) {
      console.log('[StateSyncManager] Logout detected via cookie');
      this.handleStateUpdate('LOGOUT', null);
    }
  }

  /**
   * Set up localStorage listener (for same-origin tabs)
   */
  setupStorageListener() {
    window.addEventListener('storage', (event) => {
      if (event.key === 'token' || event.key === 'adminUser') {
        console.log('[StateSyncManager] Storage event detected:', event.key);
        this.loadStateFromCookies();
      }
    });
  }

  /**
   * Handle state updates from other MFEs
   */
  handleStateUpdate(type, payload) {
    if (!this.dispatch) return;
    
    switch (type) {
      case 'USER_DATA_UPDATE':
        if (this.actions.setUser) {
          this.dispatch(this.actions.setUser(payload));
        }
        break;
        
      case 'TOKEN_UPDATE':
        if (this.actions.setToken) {
          this.dispatch(this.actions.setToken(payload));
        }
        break;
        
      case 'LOGOUT':
        if (this.actions.clearAuth || this.actions.logout) {
          this.dispatch(this.actions.clearAuth ? this.actions.clearAuth() : this.actions.logout());
        }
        break;
        
      case 'FULL_SYNC':
        if (this.actions.initializeAuth) {
          this.dispatch(this.actions.initializeAuth());
        }
        break;
        
      default:
        console.warn('[StateSyncManager] Unknown message type:', type);
    }
  }

  /**
   * Manually trigger a full sync
   */
  triggerFullSync() {
    this.loadStateFromCookies();
    this.broadcastStateChange('FULL_SYNC', {
      userData: cookieUtils.getJSON('user_data'),
      token: cookieUtils.get('auth_token')
    });
  }

  /**
   * Clean up resources
   */
  destroy() {
    console.log(`[StateSyncManager] Destroying for ${this.appName}`);
    
    if (this.cookieCheckInterval) {
      clearInterval(this.cookieCheckInterval);
    }
    
    if (broadcastChannel) {
      broadcastChannel.close();
    }
    
    this.listeners = [];
  }
}

/**
 * Create and initialize a sync manager
 */
export function createStateSyncManager(config) {
  const manager = new StateSyncManager(config);
  return manager.initialize();
}

/**
 * Hook for React components
 */
export function useStateSyncManager(config) {
  const [manager, setManager] = React.useState(null);
  
  React.useEffect(() => {
    const syncManager = createStateSyncManager(config);
    setManager(syncManager);
    
    return () => {
      syncManager.destroy();
    };
  }, []);
  
  return manager;
}

export default StateSyncManager;
