import { useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { setupCrossMFEListener, initializeAuth } from '../redux/slices/authSlice';
import { setupCookieSync } from '../utils/cookieSync';

/**
 * Hook to setup cross-MFE state synchronization
 * Use this in your root App component
 */
export function useCrossMFESync() {
  const dispatch = useDispatch();
  
  useEffect(() => {
    // Initialize auth state from cookies on mount
    dispatch(initializeAuth());
    
    // Setup BroadcastChannel listener for real-time updates
    const cleanupBroadcast = setupCrossMFEListener(dispatch);
    
    // Setup cookie polling as fallback
    const cleanupCookie = setupCookieSync(dispatch, initializeAuth);
    
    console.log('[Inbound] Cross-MFE sync initialized');
    
    // Cleanup on unmount
    return () => {
      console.log('[Inbound] Cross-MFE sync cleanup');
      cleanupBroadcast();
      cleanupCookie();
    };
  }, [dispatch]);
}

export default useCrossMFESync;
