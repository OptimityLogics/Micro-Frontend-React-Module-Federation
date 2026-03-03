
import { useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { ThemeProvider, createTheme, CssBaseline, SnackbarProvider } from '@ai4wms-shared';
import UserPreferenceForm from './components/UserPreferenceForm';
import { initializeAuth, setupCrossMFEListener } from './redux/slices/authSlice';
import { setupCookieSync } from './utils/cookieSync';
import { useMenuSync } from './hooks/useMenuSync';

const theme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#1976d2',
    },
  },
});

function App() {
  const dispatch = useDispatch();

  useEffect(() => {
    console.log('[Outbound] Initializing app...');
    
    // Initialize auth state from cookies when app loads
    dispatch(initializeAuth());

    // Set up BroadcastChannel listener for real-time updates
    const cleanupBroadcast = setupCrossMFEListener(dispatch);
    console.log('[Outbound] BroadcastChannel listener setup');

    // Set up cookie sync to listen for auth changes from main app (fallback)
    const cleanupCookie = setupCookieSync(dispatch, initializeAuth);
    console.log('[Outbound] Cookie sync setup');

    // Cleanup on unmount
    return () => {
      cleanupBroadcast();
      cleanupCookie();
    };
  }, [dispatch]);

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <SnackbarProvider 
        maxSnack={3}
        anchorOrigin={{
          vertical: 'top',
          horizontal: 'center',
        }}
      >
        <UserPreferenceForm />
      </SnackbarProvider>
    </ThemeProvider>
  );
}

export default App;
