import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  modules: [],          // full menu tree from navigation API
  currentMenu: null,    // { caption, screenPath, moduleName, path }
};

const navigationSlice = createSlice({
  name: 'navigation',
  initialState,
  reducers: {
    setNavigationModules: (state, action) => {
      state.modules = Array.isArray(action.payload) ? action.payload : [];
    },
    setCurrentMenu: (state, action) => {
      state.currentMenu = action.payload || null;
    },
  },
});

export const { setNavigationModules, setCurrentMenu } = navigationSlice.actions;
export default navigationSlice.reducer;

