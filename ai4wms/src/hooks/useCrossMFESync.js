import { useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { setupCrossMFEListener, initializeAuth } from '../redux/slices/auth/authSlice';

/**
 * Hook to setup cross-MFE state synchronization
 * Use this in your root App component
 */
export function useCrossMFESync() {
  const dispatch = useDispatch();
  
  useEffect(() => {
    // Initialize auth state from cookies on mount
    dispatch(initializeAuth());
    
    // Setup listener for updates from other MFEs (Inbound/Outbound)
    const cleanup = setupCrossMFEListener(dispatch);
    
    console.log('[Shell] Cross-MFE sync initialized');
    
    // Cleanup on unmount
    return () => {
      console.log('[Shell] Cross-MFE sync cleanup');
      cleanup();
    };
  }, [dispatch]);
}

export default useCrossMFESync;
