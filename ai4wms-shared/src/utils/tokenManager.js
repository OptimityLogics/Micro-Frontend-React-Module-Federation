/**
 * Token Manager - Centralized token management for MFEs
 * Handles token storage, retrieval, and validation
 */

// Cookie utility functions
export const cookieUtils = {
  get(name) {
    const nameEQ = name + "=";
    const ca = document.cookie.split(';');
    for(let i = 0; i < ca.length; i++) {
      let c = ca[i];
      while (c.charAt(0) === ' ') c = c.substring(1, c.length);
      if (c.indexOf(nameEQ) === 0) return decodeURIComponent(c.substring(nameEQ.length, c.length));
    }
    return null;
  },

  set(name, value, days = 7) {
    const expires = new Date();
    expires.setTime(expires.getTime() + (days * 24 * 60 * 60 * 1000));
    document.cookie = `${name}=${encodeURIComponent(value)}; expires=${expires.toUTCString()}; path=/; samesite=strict`;
  },

  delete(name) {
    document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;`;
  }
};

/**
 * Token Manager Class
 */
export class TokenManager {
  constructor(config = {}) {
    this.cookieName = config.cookieName || 'auth_token';
    this.localStorageKey = config.localStorageKey || 'token';
  }

  /**
   * Get token from cookie (primary) or localStorage (fallback)
   */
  getToken() {
    return cookieUtils.get(this.cookieName) || localStorage.getItem(this.localStorageKey);
  }

  /**
   * Set token in both cookie and localStorage
   */
  setToken(token, days = 7) {
    if (!token) {
      console.warn('Attempting to set empty token');
      return false;
    }

    try {
      // Store in cookie (primary)
      cookieUtils.set(this.cookieName, token, days);
      
      // Store in localStorage (fallback)
      localStorage.setItem(this.localStorageKey, token);
      
      return true;
    } catch (error) {
      console.error('Failed to set token:', error);
      return false;
    }
  }

  /**
   * Clear token from both cookie and localStorage
   */
  clearToken() {
    try {
      cookieUtils.delete(this.cookieName);
      localStorage.removeItem(this.localStorageKey);
      return true;
    } catch (error) {
      console.error('Failed to clear token:', error);
      return false;
    }
  }

  /**
   * Check if token exists
   */
  hasToken() {
    return !!this.getToken();
  }

  /**
   * Validate token format (basic check)
   */
  isValidToken(token = null) {
    const tokenToCheck = token || this.getToken();
    
    if (!tokenToCheck) return false;
    
    // Basic validation - check if it's a non-empty string
    if (typeof tokenToCheck !== 'string' || tokenToCheck.trim().length === 0) {
      return false;
    }

    // Check if it looks like a JWT (optional)
    if (tokenToCheck.includes('.')) {
      const parts = tokenToCheck.split('.');
      if (parts.length === 3) {
        return true; // Looks like a JWT
      }
    }

    // For non-JWT tokens, just check length
    return tokenToCheck.length > 10;
  }

  /**
   * Decode JWT token (without verification)
   */
  decodeToken(token = null) {
    const tokenToCheck = token || this.getToken();
    
    if (!tokenToCheck) return null;

    try {
      const parts = tokenToCheck.split('.');
      if (parts.length !== 3) {
        return null; // Not a JWT
      }

      const payload = parts[1];
      const decoded = JSON.parse(atob(payload));
      return decoded;
    } catch (error) {
      console.error('Failed to decode token:', error);
      return null;
    }
  }

  /**
   * Check if token is expired (for JWT tokens)
   */
  isTokenExpired(token = null) {
    const decoded = this.decodeToken(token);
    
    if (!decoded || !decoded.exp) {
      return false; // Can't determine expiry
    }

    const currentTime = Math.floor(Date.now() / 1000);
    return decoded.exp < currentTime;
  }

  /**
   * Get token expiry time (for JWT tokens)
   */
  getTokenExpiry(token = null) {
    const decoded = this.decodeToken(token);
    
    if (!decoded || !decoded.exp) {
      return null;
    }

    return new Date(decoded.exp * 1000);
  }

  /**
   * Get time until token expires (in seconds)
   */
  getTimeUntilExpiry(token = null) {
    const decoded = this.decodeToken(token);
    
    if (!decoded || !decoded.exp) {
      return null;
    }

    const currentTime = Math.floor(Date.now() / 1000);
    return Math.max(0, decoded.exp - currentTime);
  }

  /**
   * Refresh token if it's about to expire
   * @param {number} thresholdSeconds - Refresh if expiring within this many seconds
   * @param {function} refreshCallback - Function to call to refresh token
   */
  async autoRefresh(thresholdSeconds = 300, refreshCallback) {
    const timeUntilExpiry = this.getTimeUntilExpiry();
    
    if (timeUntilExpiry === null) {
      return false; // Can't determine expiry
    }

    if (timeUntilExpiry < thresholdSeconds) {
      try {
        const newToken = await refreshCallback();
        if (newToken) {
          this.setToken(newToken);
          return true;
        }
      } catch (error) {
        console.error('Token refresh failed:', error);
        return false;
      }
    }

    return false;
  }
}

/**
 * Create a singleton token manager instance
 */
let tokenManagerInstance = null;

export function getTokenManager(config = {}) {
  if (!tokenManagerInstance) {
    tokenManagerInstance = new TokenManager(config);
  }
  return tokenManagerInstance;
}

/**
 * Convenience functions
 */
export const getToken = () => getTokenManager().getToken();
export const setToken = (token, days) => getTokenManager().setToken(token, days);
export const clearToken = () => getTokenManager().clearToken();
export const hasToken = () => getTokenManager().hasToken();
export const isValidToken = (token) => getTokenManager().isValidToken(token);
export const isTokenExpired = (token) => getTokenManager().isTokenExpired(token);
export const decodeToken = (token) => getTokenManager().decodeToken(token);

export default TokenManager;
