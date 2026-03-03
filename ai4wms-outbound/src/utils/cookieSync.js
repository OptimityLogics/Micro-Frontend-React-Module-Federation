// Utility to sync auth state when storage is updated by the main app or other MFEs

export const setupCookieSync = (dispatch, initializeAuth) => {
  // Listen for storage events (when localStorage changes in other tabs)
  const handleStorageChange = (event) => {
    if (event.key === 'token' || event.key === 'user_data') {
      // Re-initialize auth state when token or user data changes
      dispatch(initializeAuth());
    }
  };

  // Listen for cookie/localStorage changes by polling
  let lastToken = null;
  let lastUserData = null;
  
  const checkStorageChanges = () => {
    const currentToken = getCookie('auth_token');
    const currentUserData = localStorage.getItem('user_data');
    
    if (currentToken !== lastToken || currentUserData !== lastUserData) {
      lastToken = currentToken;
      lastUserData = currentUserData;
      dispatch(initializeAuth());
    }
  };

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

  // Set up listeners
  window.addEventListener('storage', handleStorageChange);
  
  // Check for changes every 2 seconds (fallback for same-tab updates)
  const storageInterval = setInterval(checkStorageChanges, 2000);

  // Return cleanup function
  return () => {
    window.removeEventListener('storage', handleStorageChange);
    clearInterval(storageInterval);
  };
};
