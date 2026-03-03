import { createSlice } from '@reduxjs/toolkit';
import { authApi } from '../../../services/api/auth/auth.api';

// Auth is stored in localStorage only (no cookies).
function initializeFromStorage() {
  const token = localStorage.getItem('token');
  const userStr = localStorage.getItem('adminUser') || localStorage.getItem('userInfo') || null;
  let user = null;
  if (userStr) {
    try {
      user = typeof userStr === 'string' ? JSON.parse(userStr) : userStr;
    } catch (e) {
      console.error('Error parsing user data from localStorage', e);
      user = null;
    }
  }
  return {
    token,
    user,
    isAuthenticated: !!token,
  };
}

function storeToken(value) {
  if (value && value.length > 0) {
    localStorage.setItem('token', value);
    // Ensure UUID - non-cryptographic but kept for compatibility
    let uuid = localStorage.getItem('uuid');
    if (!uuid) {
      try {
        uuid = (typeof crypto !== 'undefined' && crypto.randomUUID) ? crypto.randomUUID() : Math.random().toString(36).substring(2);
      } catch {
        uuid = Math.random().toString(36).substring(2);
      }
      localStorage.setItem('uuid', uuid);
    }
  } else {
    localStorage.removeItem('token');
  }
}

export const authSlice = createSlice({
  name: 'auth',
  initialState: {
    ...initializeFromStorage(),
    adminUser: JSON.parse(localStorage.getItem('adminUser')) || null,
    user: JSON.parse(localStorage.getItem('adminUser')) || null, // Add user for compatibility
    isAuthenticated: !!localStorage.getItem('token'),
    loading: false,
    error: null,
  },
  reducers: {
    setToken: (state, { payload }) => {
      state.token = payload;
      state.isAuthenticated = !!payload;
      storeToken(payload);
    },
    clearError: (state) => {
      state.error = null;
    },
    logout: (state) => {
      state.token = null;
      state.adminUser = null;
      state.user = null;
      state.isAuthenticated = false;
      
      // Clear localStorage auth-related keys
      localStorage.removeItem('token');
      localStorage.removeItem('adminUser');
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
      const storedToken = localStorage.getItem('token');
      const storedUser = localStorage.getItem('adminUser');
      if (storedToken && storedUser) {
        state.token = storedToken;
        try {
          const userData = JSON.parse(storedUser);
          state.user = userData;
          state.adminUser = userData.id || userData.username || storedUser;
          state.isAuthenticated = true;
        } catch (error) {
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
        
        // Store user data - using the actual login response structure
        const userData = {
          username: payload.username,
          userId: payload.userId || payload.username,
          email: payload.email,
          userType: payload.userType,
          orgId: payload.orgId,
          role: payload.userType === 'I' ? 'admin' : 'user', // I = Internal/Admin
          isNewUser: payload.isNewUser,
          urlMaskFlag: payload.urlMaskFlag,
          version: payload.version,
          userRole: payload.userRole,
          userSubType: payload.userSubType
        };
        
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

export const { setToken, clearError, logout, initializeAuth } = authSlice.actions;