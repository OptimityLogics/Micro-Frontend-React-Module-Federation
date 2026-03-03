import { configureStore } from '@reduxjs/toolkit';
import authReducer from './slices/authSlice';
import preferencesReducer from './slices/preferencesSlice';
import outboundApi from '../services/config/base.config';

const store = configureStore({
  reducer: {
    [outboundApi.reducerPath]: outboundApi.reducer,
    auth: authReducer,
    preferences: preferencesReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({ serializableCheck: false }).concat(
      outboundApi.middleware
    ),
});

export default store;