import { configureStore } from '@reduxjs/toolkit';
import { authSlice } from './slices/auth/authSlice';
import uiReducer from './slices/ui/uiSlice';
import commonReducer from './slices/app/commonSlice';
import navigationReducer from './slices/app/navigationSlice';
import buildingClientReducer from './slices/auth/buildingClientSlice';
import backendApi from '../services/config/base.config';

const store = configureStore({
  reducer: {
    // Add the generated reducer as a specific top-level slice
    [backendApi.reducerPath]: backendApi.reducer,
    [authSlice.name]: authSlice.reducer,
    ui: uiReducer,
    common: commonReducer.reducer,
    navigation: navigationReducer,
    buildingClient: buildingClientReducer,
  },
  // Adding the api middleware enables caching, invalidation, polling,
  // and other useful features of `rtk-query`.
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({ serializableCheck: false }).concat(
      backendApi.middleware
    ),
});

export default store;
