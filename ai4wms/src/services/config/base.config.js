import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

const dynamicBaseQuery = async (args, WebApi, extraOptions) => {
  const mockUrl = extraOptions?.mock ? import.meta.env.VITE_MOCK_SERVER : undefined;
  const baseUrl = mockUrl || import.meta.env.VITE_APP_BASE_URL || 'https://dev-api.roboteon.com';
  
  const rawBaseQuery = fetchBaseQuery({
    baseUrl,
    timeout: 60000,
    mode: 'cors',
    prepareHeaders: (headers) => {
      const token = localStorage.getItem('token');
      
      if (extraOptions?.ignoreHeaders) {
        return headers;
      }
      if (token) {
        headers.set('Authorization', `Bearer ${token}`);
      }
      if (!headers.has('Content-Type') && !extraOptions?.ignoreContentType) {
        headers.set('Content-Type', 'application/json');
      }
      
      return headers;
    },
  });
  return rawBaseQuery(args, WebApi, extraOptions);
};

const baseQueryWithReauth = async (args, api, extraOptions) => {
  const result = await dynamicBaseQuery(args, api, extraOptions);
  
  if (result?.data?.status) {
    result.data.status = result?.data?.status?.toLowerCase();
  }

  if (result?.error) {
    if (result?.error?.data?.result) {
      result.error.data.result = result?.error?.data?.result?.toLowerCase();
    }

    // Handle 401 unauthorized
    if (result.error.status === 401) {
      // Clear auth data and redirect to login
      localStorage.removeItem('token');
      localStorage.removeItem('aid');
      localStorage.removeItem('urlMaskFlag');
      window.location.href = '/login';
    }
  }

  return result;
};

const backendApi = createApi({
  reducerPath: 'backend',
  overrideExisting: true,
  baseQuery: baseQueryWithReauth,
  tagTypes: [
    'Auth',
    'User',
    'Warehouse',
    'Building',
    'Client',
  ],
  endpoints: () => ({}),
});

export default backendApi;
