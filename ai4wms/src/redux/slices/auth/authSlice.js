import { createSlice } from '@reduxjs/toolkit';
import { authApi } from '../../../services/api/auth/auth.api';

// Cookie utility functions
function setCookie(name, value, days = 7) {
  const expires = new Date();
  expires.setTime(expires.getTime() + (days * 24 * 60 * 60 * 1000));
  document.cookie = `${name}=${encodeURIComponent(value)}; expires=${expires.toUTCString()}; path=/; samesite=strict`;
}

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

function deleteCookie(name) {
  document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;`;
}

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
      const message = {
        type,
        payload,
        source: 'shell',
        timestamp: Date.now()
      };
      
      console.log('[Shell] Broadcasting:', {
        type,
        payload: type === 'TOKEN_UPDATE' && payload ? `${payload.substring(0, 20)}...` : payload
      });
      
      broadcastChannel.postMessage(message);
    } catch (error) {
      console.error('Broadcast error:', error);
    }
  } else {
    console.warn('[Shell] BroadcastChannel not available');
  }
}

// Store user data in localStorage and broadcast to other MFEs
// NOTE: User data is NOT stored in cookies - only token is in cookies
function storeUserData(loginResponse) {
  console.log('[Shell] Storing user data from login response:', loginResponse);
  
  // Store essential user data
  const userData = {
    username: loginResponse.username,
    adminUser: loginResponse.adminUser,
    userType: loginResponse.userType,
    userId: loginResponse.userId,
    email: loginResponse.email,
    orgId: loginResponse.orgId,
    isNewUser: loginResponse.isNewUser,
    urlMaskFlag: loginResponse.urlMaskFlag,
    version: loginResponse.version,
    userRole: loginResponse.userRole,
    userSubType: loginResponse.userSubType
  };
  
  console.log('[Shell] Processed user data:', userData);
  
  // Store in localStorage (Shell app only)
  localStorage.setItem('user_data', JSON.stringify(userData));
  
  // IMPORTANT: Also store in cookie for cross-port access
  // Different ports (3000, 3001, 3002) have separate localStorage but share cookies
  setCookie('user_data', JSON.stringify(userData), 7);
  console.log('[Shell] User data stored in both localStorage and cookie for cross-port access');
  
  // Broadcast to other MFEs via BroadcastChannel
  console.log('[Shell] Broadcasting user data to remote apps:', userData);
  broadcastStateChange('USER_DATA_UPDATE', userData);
  
  return userData;
}

function clearUserData() {
  // Clear token cookie
  deleteCookie('auth_token');
  
  // Clear user data cookie
  deleteCookie('user_data');
  
  // Clear localStorage
  localStorage.removeItem('user_data');
  
  // Broadcast logout to other MFEs
  broadcastStateChange('LOGOUT', null);
}

// Get token from cookie first, then localStorage as fallback
const token = getCookie('auth_token') || localStorage.getItem('token');

function storeToken(value) {
  if (value && value.length > 0) {
    console.log('[Shell] Storing token:', value ? `${value.substring(0, 20)}...` : null);
    
    // Store token in cookie only (for cross-port access)
    setCookie('auth_token', value, 7); // 7 days expiry
    localStorage.setItem('token', value);
    
    // Broadcast token update to other MFEs
    broadcastStateChange('TOKEN_UPDATE', value);
    
    // Generate UUID if not already exists
    let uuid = localStorage.getItem('uuid');
    if (!uuid) {
      uuid = Math.random().toString(36).substring(2);
      localStorage.setItem('uuid', uuid);
    }
    document.cookie = 'keep-me-signed-in=Y; path=/; samesite=strict';
  } else {
    console.warn('[Shell] Attempted to store empty/invalid token');
    // Clear token and user data
    clearUserData();
    localStorage.removeItem('token');
  }
}

export const authSlice = createSlice({
  name: 'auth',
  initialState: {
    token,
    adminUser: JSON.parse(localStorage.getItem('adminUser')) || null,
    user: JSON.parse(localStorage.getItem('adminUser')) || null, // Add user for compatibility
    isAuthenticated: !!token, // Set based on token presence
    loading: false,
    error: null,
  },
  reducers: {
    setToken: (state, { payload }) => {
      state.token = payload;
      state.isAuthenticated = !!payload;
      storeToken(payload);
    },
    setUser: (state, { payload }) => {
      state.user = payload;
      state.adminUser = payload;
      
      // Store in localStorage and broadcast
      if (payload) {
        localStorage.setItem('adminUser', JSON.stringify(payload));
        localStorage.setItem('user_data', JSON.stringify(payload));
        broadcastStateChange('USER_DATA_UPDATE', payload);
      }
    },
    clearError: (state) => {
      state.error = null;
    },
    logout: (state) => {
      state.token = null;
      state.adminUser = null;
      state.user = null;
      state.isAuthenticated = false;
      
      // Clear token cookie and localStorage
      clearUserData();
      localStorage.removeItem('token');
      localStorage.removeItem('adminUser');
      localStorage.removeItem('user_data');
      localStorage.removeItem('aid');
      localStorage.removeItem('urlMaskFlag');
      localStorage.removeItem('uuid');
      localStorage.removeItem('userInfo');
      localStorage.removeItem('navItems');
      localStorage.removeItem('navMenus');
      localStorage.removeItem('userRole');
      localStorage.removeItem('userSubType');
      localStorage.removeItem('username');
      localStorage.removeItem('version');
      localStorage.removeItem('message');
      localStorage.removeItem('isNewUser');
      localStorage.removeItem('operatorStatus');
      localStorage.removeItem('userInfoUpdated');
      localStorage.removeItem('defaultUserInfo');
      localStorage.removeItem('sessionExpired');
    },
    initializeAuth: (state) => {
      // Check cookie for token, localStorage for user data
      const storedToken = getCookie('auth_token') || localStorage.getItem('token');
      const storedUserData = localStorage.getItem('user_data');
      const storedUser = localStorage.getItem('adminUser');
      
      if (storedToken && (storedUserData || storedUser)) {
        state.token = storedToken;
        try {
          // Prefer user_data over adminUser
          const userData = storedUserData ? JSON.parse(storedUserData) : JSON.parse(storedUser);
          state.user = userData;
          state.adminUser = userData.id || userData.username || storedUser;
          state.isAuthenticated = true;
        } catch (error) {
          // If stored data is not JSON, treat as simple string
          state.adminUser = storedUser;
          state.user = {
            username: storedUser,
            role: 'System User'
          };
          state.isAuthenticated = true;
        }
      } else {
        state.token = null;
        state.adminUser = null;
        state.user = null;
        state.isAuthenticated = false;
      }
    },
  },
  extraReducers: (builder) => {
    // Login pending
    builder.addMatcher(authApi.endpoints.login.matchPending, (state) => {
      state.loading = true;
      state.error = null;
    });
    
    // Login fulfilled
    builder.addMatcher(authApi.endpoints.login.matchFulfilled, (state, { payload }) => {
      state.loading = false;
      
      if (payload.token && payload.token !== 'NA') {
        // Store token
        state.token = payload.token;
        state.isAuthenticated = true;
        storeToken(payload.token);
        
        // Store user data in localStorage and broadcast
        const userData = storeUserData(payload);
        
        state.user = userData;
        state.adminUser = payload.adminUser;
        
        // Store all response data in localStorage (keeping existing functionality)
        localStorage.setItem('adminUser', JSON.stringify(userData));
        localStorage.setItem('aid', payload.adminUser ? 'true' : 'false');
        localStorage.setItem('urlMaskFlag', payload.urlMaskFlag || '');
        localStorage.setItem('userInfo', JSON.stringify(userData));
        localStorage.setItem('version', payload.version || '');
        localStorage.setItem('userRole', payload.userRole || '');
        localStorage.setItem('userSubType', payload.userSubType || '');
        localStorage.setItem('isNewUser', payload.isNewUser || '');
        
        // Store any other response fields
        Object.keys(payload).forEach(key => {
          if (!['token', 'adminUser', 'user', 'userInfo', 'username', 'userId', 'email'].includes(key)) {
            localStorage.setItem(key, typeof payload[key] === 'object' ? JSON.stringify(payload[key]) : payload[key]);
          }
        });
      }
    });
    
    // Login rejected
    builder.addMatcher(authApi.endpoints.login.matchRejected, (state, { payload }) => {
      state.loading = false;
      state.error = payload?.data?.message || 'Login failed';
    });
  },
});

export const { setToken, setUser, clearError, logout, initializeAuth } = authSlice.actions;

// Setup listener for updates from other MFEs
export const setupCrossMFEListener = (dispatch) => {
  if (broadcastChannel) {
    broadcastChannel.onmessage = (event) => {
      const { type, payload, source } = event.data;
      
      // Ignore messages from self
      if (source === 'shell') return;
      
      console.log(`[Shell] Received ${type} from ${source}`, payload);
      
      // Handle different message types
      switch (type) {
        case 'USER_DATA_UPDATE':
          dispatch(setUser(payload));
          break;
        case 'TOKEN_UPDATE':
          dispatch(setToken(payload));
          break;
        case 'LOGOUT':
          dispatch(logout());
          break;
        case 'REQUEST_USER_DATA':
          // Remote app is requesting user data
          console.log(`[Shell] ${source} requested user data, sending...`);
          const userData = localStorage.getItem('user_data');
          if (userData) {
            try {
              const parsedData = JSON.parse(userData);
              console.log('[Shell] Sending user data to remote apps:', parsedData);
              broadcastStateChange('USER_DATA_RESPONSE', parsedData);
            } catch (error) {
              console.error('[Shell] Error parsing user data:', error);
            }
          } else {
            console.warn('[Shell] No user data available to send');
          }
          break;
        default:
          break;
      }
    };
  }
  
  // Return cleanup function
  return () => {
    // Don't close the channel, just remove the listener
    if (broadcastChannel) {
      broadcastChannel.onmessage = null;
    }
  };
};