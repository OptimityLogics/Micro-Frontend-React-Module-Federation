import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

// Cookie utility function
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

const dynamicBaseQuery = async (args, WebApi, extraOptions) => {
  const mockUrl = extraOptions?.mock ? import.meta.env.VITE_MOCK_SERVER : undefined;
  const baseUrl = mockUrl || import.meta.env.VITE_APP_BASE_URL || 'https://dev-api.roboteon.com';
  
  const rawBaseQuery = fetchBaseQuery({
    baseUrl,
    timeout: 60000,
    mode: 'cors',
    prepareHeaders: (headers) => {
      // Get token from cookie first, then localStorage as fallback
      const token = getCookie('auth_token') || localStorage.getItem('token');
      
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

    // Handle 401 unauthorized - clear auth and broadcast to other MFEs
    if (result.error.status === 401) {
      // Clear token cookie and localStorage
      deleteCookie('auth_token');
      localStorage.removeItem('token');
      localStorage.removeItem('user_data');
      localStorage.removeItem('aid');
      localStorage.removeItem('urlMaskFlag');
      
      // Broadcast logout to other MFEs
      try {
        const channel = new BroadcastChannel('mfe_state_sync');
        channel.postMessage({
          type: 'LOGOUT',
          payload: null,
          source: 'outbound',
          timestamp: Date.now()
        });
        channel.close();
      } catch (error) {
        console.warn('Failed to broadcast logout:', error);
      }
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