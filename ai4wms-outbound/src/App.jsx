
import { useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { ThemeProvider, createTheme, CssBaseline, SnackbarProvider } from '@ai4wms-shared';
import UserPreferenceForm from './components/UserPreferenceForm';
import { initializeAuth } from './redux/slices/authSlice';
import { setupStorageSync } from './utils/cookieSync';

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
    // Initialize auth state from cookies when app loads
    dispatch(initializeAuth());

    // Set up storage sync to listen for auth changes from main app
    const cleanup = setupStorageSync(dispatch, initializeAuth);

    // Cleanup on unmount
    return cleanup;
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
