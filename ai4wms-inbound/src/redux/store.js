import { configureStore } from '@reduxjs/toolkit';
import authReducer from './slices/authSlice';
import inboundApi from '../services/config/base.config';

const store = configureStore({
  reducer: {
    [inboundApi.reducerPath]: inboundApi.reducer,
    auth: authReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({ serializableCheck: false }).concat(
      inboundApi.middleware
    ),
});

export default store;