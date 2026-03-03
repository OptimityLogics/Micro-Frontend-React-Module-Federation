import { useSelector } from 'react-redux';
import { useMemo } from 'react';

/**
 * Hook to access token from Redux state
 * Token is automatically synced from cookie via authSlice
 */
export function useToken() {
  const token = useSelector(state => state.auth.token);
  const isAuthenticated = useSelector(state => state.auth.isAuthenticated);
  
  // Memoize token info
  const tokenInfo = useMemo(() => {
    if (!token) {
      return {
        token: null,
        isValid: false,
        isExpired: false,
        decoded: null,
        expiresAt: null
      };
    }

    // Try to decode JWT token
    let decoded = null;
    let isExpired = false;
    let expiresAt = null;

    try {
      const parts = token.split('.');
      if (parts.length === 3) {
        const payload = JSON.parse(atob(parts[1]));
        decoded = payload;
        
        if (payload.exp) {
          const currentTime = Math.floor(Date.now() / 1000);
          isExpired = payload.exp < currentTime;
          expiresAt = new Date(payload.exp * 1000);
        }
      }
    } catch (error) {
      console.warn('Failed to decode token:', error);
    }

    return {
      token,
      isValid: !isExpired && token.length > 0,
      isExpired,
      decoded,
      expiresAt
    };
  }, [token]);

  return {
    token,
    isAuthenticated,
    ...tokenInfo
  };
}

export default useToken;
