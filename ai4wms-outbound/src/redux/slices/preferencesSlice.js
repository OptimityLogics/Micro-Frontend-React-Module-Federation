import { createSlice } from '@reduxjs/toolkit';

// Safe localStorage access
const getStoredShowAll = () => {
  try {
    return localStorage.getItem('showAll') || 'Show Active';
  } catch (error) {
    console.warn('Failed to access localStorage:', error);
    return 'Show Active';
  }
};

export const preferencesSlice = createSlice({
  name: 'preferences',
  initialState: {
    showAll: getStoredShowAll(),
  },
  reducers: {
    setShowAll: (state, { payload }) => {
      state.showAll = payload;
      try {
        localStorage.setItem('showAll', payload);
      } catch (error) {
        console.warn('Failed to save to localStorage:', error);
      }
    },
  },
});

export const { setShowAll } = preferencesSlice.actions;
export default preferencesSlice.reducer;