import { createSlice } from '@reduxjs/toolkit';

// BroadcastChannel for real-time cross-MFE communication
let broadcastChannel = null;
try {
  if (typeof BroadcastChannel !== 'undefined') {
    broadcastChannel = new BroadcastChannel('mfe_state_sync');
  }
} catch (error) {
  console.warn('BroadcastChannel not supported:', error);
}

// Broadcast state changes to other MFEs
function broadcastStateChange(type, payload) {
  if (broadcastChannel) {
    try {
      broadcastChannel.postMessage({
        type,
        payload,
        source: 'outbound',
        timestamp: Date.now()
      });
    } catch (error) {
      console.error('Broadcast error:', error);
    }
  }
}

// Cookie utility functions (only for token)
function getCookie(name) {
  const nameEQ = name + "=";
  const ca = document.cookie.split(';');
  for(let i = 0; i < ca.length; i++) {
    let c = ca[i];
    while (c.charAt(0) === ' ') c = c.substring(1, c.length);
    if (c.indexOf(nameEQ) === 0) return decodeURIComponent(c.substring(nameEQ.length, c.length));
  }
  return null;
}

function setCookie(name, value, days = 7) {
  const expires = new Date();
  expires.setTime(expires.getTime() + (days * 24 * 60 * 60 * 1000));
  document.cookie = `${name}=${encodeURIComponent(value)}; expires=${expires.toUTCString()}; path=/; samesite=strict`;
}

function deleteCookie(name) {
  document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;`;
}

// Store user data in localStorage and broadcast
// NOTE: User data is NOT stored in cookies - only token is in cookies
// User data comes from Shell app via BroadcastChannel
function storeUserData(userData) {
  console.log('[Outbound] Storing user data received from Shell:', userData);
  
  // Store in localStorage (for persistence across page reloads)
  localStorage.setItem('user_data', JSON.stringify(userData));
  
  // Also store in legacy keys for backward compatibility
  localStorage.setItem('adminUser', JSON.stringify(userData));
  localStorage.setItem('userInfo', JSON.stringify(userData));
  localStorage.setItem('aid', userData.adminUser ? 'true' : 'false');
  
  return userData;
}

// Store token in cookie and broadcast
function storeToken(value) {
  if (value && value.length > 0) {
    // Store in cookie (primary)
    setCookie('auth_token', value, 7);
    // Store in localStorage (fallback)
    localStorage.setItem('token', value);
    // Broadcast to other MFEs
    broadcastStateChange('TOKEN_UPDATE', value);
  }
}

// Initialize state from cookie (token ONLY) and localStorage (user data)
// NOTE: User data is stored in BOTH cookie (for cross-port access) and localStorage
function initializeFromStorage() {
  const token = getCookie('auth_token');
  
  // Try cookie first (works across ports), then localStorage
  const userDataCookie = getCookie('user_data');
  const userDataLocalStorage = localStorage.getItem('user_data');
  
  let userData = null;
  
  // Prefer cookie (cross-port compatible)
  if (userDataCookie) {
    try {
      userData = JSON.parse(userDataCookie);
      console.log('[Outbound] User data loaded from cookie:', userData);
      // Also store in localStorage for consistency
      localStorage.setItem('user_data', userDataCookie);
    } catch (error) {
      console.error('[Outbound] Error parsing user data from cookie:', error);
    }
  }
  
  // Fallback to localStorage
  if (!userData && userDataLocalStorage) {
    try {
      userData = JSON.parse(userDataLocalStorage);
      console.log('[Outbound] User data loaded from localStorage:', userData);
    } catch (error) {
      console.error('[Outbound] Error parsing user data from localStorage:', error);
    }
  }
  
  if (!userData) {
    console.warn('[Outbound] No user data found in cookie or localStorage');
  }
  
  return {
    token,
    user: userData,
    isAuthenticated: !!token,
  };
}

const initialState = {
  ...initializeFromStorage(),
  loading: false,
  error: null,
};

export const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    initializeAuth: (state) => {
      const storageData = initializeFromStorage();
      state.token = storageData.token;
      state.user = storageData.user;
      state.isAuthenticated = storageData.isAuthenticated;
      
      // Debug logging
      console.log('[Outbound] Auth initialized:', {
        hasToken: !!storageData.token,
        token: storageData.token ? `${storageData.token.substring(0, 20)}...` : null,
        user: storageData.user,
        isAuthenticated: storageData.isAuthenticated
      });
    },
    setToken: (state, { payload }) => {
      state.token = payload;
      state.isAuthenticated = !!payload;
      
      console.log('[Outbound] Token updated:', {
        hasToken: !!payload,
        token: payload ? `${payload.substring(0, 20)}...` : null
      });
      
      // Store token in cookie and broadcast
      if (payload) {
        storeToken(payload);
      }
    },
    setUser: (state, { payload }) => {
      state.user = payload;
      
      console.log('[Outbound] User data received from Shell:', payload);
      
      // Store in localStorage (NOT in cookie)
      if (payload) {
        storeUserData(payload);
      }
    },
    // Handle login response (when Outbound has its own login - not typical)
    handleLoginSuccess: (state, { payload }) => {
      if (payload.token && payload.token !== 'NA') {
        // Store token
        state.token = payload.token;
        state.isAuthenticated = true;
        storeToken(payload.token);
        
        // Extract and store user data
        const userData = {
          username: payload.username,
          adminUser: payload.adminUser,
          userType: payload.userType,
          userId: payload.userId,
          email: payload.email,
          orgId: payload.orgId,
          isNewUser: payload.isNewUser,
          urlMaskFlag: payload.urlMaskFlag,
          version: payload.version,
          userRole: payload.userRole,
          userSubType: payload.userSubType
        };
        
        state.user = storeUserData(userData);
        
        // Broadcast to other MFEs
        broadcastStateChange('USER_DATA_UPDATE', userData);
        
        console.log('[Outbound] Login successful, data synced to other MFEs');
      }
    },
    clearAuth: (state) => {
      state.token = null;
      state.user = null;
      state.isAuthenticated = false;
      
      // Clear token cookie and localStorage
      deleteCookie('auth_token');
      localStorage.removeItem('user_data');
      
      // Broadcast logout
      broadcastStateChange('LOGOUT', null);
    },
    setLoading: (state, { payload }) => {
      state.loading = payload;
    },
    setError: (state, { payload }) => {
      state.error = payload;
    },
    clearError: (state) => {
      state.error = null;
    },
  },
});

export const { 
  initializeAuth, 
  setToken, 
  setUser, 
  handleLoginSuccess,
  clearAuth, 
  setLoading, 
  setError, 
  clearError 
} = authSlice.actions;

// Setup listener for updates from other MFEs
export const setupCrossMFEListener = (dispatch) => {
  if (broadcastChannel) {
    broadcastChannel.onmessage = (event) => {
      const { type, payload, source } = event.data;
      
      // Ignore messages from self
      if (source === 'outbound') return;
      
      console.log(`[Outbound] Received ${type} from ${source}`, payload);
      
      // Handle different message types
      switch (type) {
        case 'USER_DATA_UPDATE':
          dispatch(setUser(payload));
          break;
        case 'TOKEN_UPDATE':
          dispatch(setToken(payload));
          break;
        case 'LOGOUT':
          dispatch(clearAuth());
          break;
        case 'USER_DATA_RESPONSE':
          // Response to our request for user data
          if (payload) {
            console.log('[Outbound] Received user data from Shell:', payload);
            dispatch(setUser(payload));
          }
          break;
        default:
          break;
      }
    };
    
    // Request user data from Shell if we have token but no user data
    // Use setTimeout to ensure the listener is set up first
    setTimeout(() => {
      const token = getCookie('auth_token');
      const userData = localStorage.getItem('user_data');
      
      if (token && !userData) {
        console.log('[Outbound] Token exists but no user data, requesting from Shell...');
        try {
          broadcastStateChange('REQUEST_USER_DATA', null);
        } catch (error) {
          console.warn('[Outbound] Could not request user data:', error.message);
        }
      }
    }, 100);
  }
  
  // Return cleanup function
  return () => {
    // Don't close the channel, just remove the listener
    if (broadcastChannel) {
      broadcastChannel.onmessage = null;
    }
  };
};

export default authSlice.reducer;