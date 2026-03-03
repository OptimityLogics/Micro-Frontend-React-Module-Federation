import { createSlice } from '@reduxjs/toolkit';

// Initialize state from localStorage (tokens stored in localStorage only)
function initializeFromStorage() {
  const token = localStorage.getItem('token');
  const userDataStr = localStorage.getItem('adminUser') || localStorage.getItem('userInfo') || null;
  
  let userData = null;
  if (userDataStr) {
    try {
      userData = typeof userDataStr === 'string' ? JSON.parse(userDataStr) : userDataStr;
    } catch (error) {
      console.error('Error parsing user data from localStorage:', error);
    }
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
    },
    setToken: (state, { payload }) => {
      state.token = payload;
      state.isAuthenticated = !!payload;
    },
    setUser: (state, { payload }) => {
      state.user = payload;
    },
    clearAuth: (state) => {
      state.token = null;
      state.user = null;
      state.isAuthenticated = false;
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
  clearAuth, 
  setLoading, 
  setError, 
  clearError 
} = authSlice.actions;

export default authSlice.reducer;