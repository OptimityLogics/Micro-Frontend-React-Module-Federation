import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

// NOTE: tokens are stored in localStorage only. Removed cookie helpers.

const dynamicBaseQuery = async (args, WebApi, extraOptions) => {
  const mockUrl = extraOptions?.mock ? import.meta.env.VITE_MOCK_SERVER : undefined;
  const baseUrl = mockUrl || import.meta.env.VITE_APP_BASE_URL || 'https://dev-api.roboteon.com';
  
  const rawBaseQuery = fetchBaseQuery({
    baseUrl,
    timeout: 60000,
    mode: 'cors',
    prepareHeaders: (headers) => {
      // Get token from localStorage only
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

    // Handle 401 unauthorized - clear localStorage auth keys
    if (result.error.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('aid');
      localStorage.removeItem('urlMaskFlag');
    }
  }

  return result;
};

export const outboundApi = createApi({
  reducerPath: 'outboundApi',
  baseQuery: baseQueryWithReauth,
  tagTypes: ['Preferences'],
  endpoints: () => ({}),
});

export default outboundApi;