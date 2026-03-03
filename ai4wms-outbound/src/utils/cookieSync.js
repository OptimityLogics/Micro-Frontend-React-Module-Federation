// Utility to sync auth state when localStorage is updated by the main app

export const setupStorageSync = (dispatch, initializeAuth) => {
  // Listen for storage events (when localStorage changes)
  const handleStorageChange = (event) => {
    if (event.key === 'token' || event.key === 'adminUser') {
      // Re-initialize auth state when token or user data changes
      dispatch(initializeAuth());
    }
  };

  // Set up listener for localStorage changes only
  window.addEventListener('storage', handleStorageChange);
  
  // Return cleanup function
  return () => {
    window.removeEventListener('storage', handleStorageChange);
  };
};