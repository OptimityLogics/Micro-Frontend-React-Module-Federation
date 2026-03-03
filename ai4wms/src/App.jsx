import { BrowserRouter as Router } from 'react-router-dom';
import { ThemeProvider, createTheme, CssBaseline, SnackbarProvider } from '@ai4wms-shared';
import { useSelector, useDispatch } from 'react-redux';
import { useEffect } from 'react';
import { LoginForm } from './components/auth';
import { PrivateRoutes } from './components/routing';
import { initializeAuth, setupCrossMFEListener } from './redux/slices/auth/authSlice';
import { useMenuSync } from './hooks/useMenuSync';

const theme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#1976d2',
      light: '#42a5f5',
      dark: '#1565c0',
    },
    secondary: {
      main: '#dc004e',
      light: '#ff5983',
      dark: '#9a0036',
    },
    background: {
      default: '#f5f5f5',
      paper: '#ffffff',
    },
  },
  typography: {
    fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
    h1: { fontWeight: 700 },
    h2: { fontWeight: 700 },
    h3: { fontWeight: 700 },
    h4: { fontWeight: 600 },
    h5: { fontWeight: 600 },
    h6: { fontWeight: 600 },
  },
  shape: {
    borderRadius: 8,
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          textTransform: 'none',
          fontWeight: 600,
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
        },
      },
    },
  },
});

const AppContent = () => {
  const dispatch = useDispatch();
  const { user, isAuthenticated } = useSelector(state => state.auth);

  // Initialize auth state from localStorage on app load
  useEffect(() => {
    console.log('[Shell] Initializing app...');
    dispatch(initializeAuth());
    
    // Setup cross-MFE listener to receive updates from Inbound/Outbound
    const cleanup = setupCrossMFEListener(dispatch);
    console.log('[Shell] Cross-MFE sync initialized');
    
    return cleanup;
  }, [dispatch]);

  if (!user || !isAuthenticated) {
    return <LoginForm />;
  }

  return <PrivateRoutes />;
};

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <SnackbarProvider 
        maxSnack={3}
        anchorOrigin={{
          vertical: 'top',
          horizontal: 'center',
        }}
        dense
        style={{ zIndex: 9999 }}
        classes={{
          containerRoot: 'SnackbarProvider-root'
        }}
      >
        <Router>
          <AppContent />
        </Router>
      </SnackbarProvider>
    </ThemeProvider>
  );
}

export default App;