import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { NavLink } from 'react-router-dom';
import {
  Box,
  Grid,
  Typography,
  InputAdornment,
  IconButton,
  Paper,
  Container,
  Lock,
  Visibility,
  VisibilityOff,
  Business,
  TextField,
  Button,
  useToast
} from '@ai4wms-shared';
import { useLoginMutation, useGetNavigationMutation } from '../../services/api/auth/auth.api';
import { encodePassword } from '../../utils/auth';
import { setUrlMask } from '../../redux/slices/app/commonSlice';
import PATH from '../../constants/routes/paths';

function LoginForm({ isSessionExpired = false }) {
  const [loginUser, { isLoading }] = useLoginMutation();
  const [getNavigation] = useGetNavigationMutation();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [showPassword, setShowPassword] = useState(false);

  const initialValues = {
    username: '',
    password: '',
    userType: 'I',
    rememberMe: true,
  };

  const [err, setErr] = useState({});
  const [form, setForm] = useState(initialValues);

  useEffect(() => {
    if (localStorage.getItem('sessionExpired') === 'true') {
      localStorage.removeItem('sessionExpired');
    }
  }, []);

  function validateForm() {
    const errors = {};
    if (!form.username) {
      errors.username = 'Username/Email Required';
    } else if (form.username.includes('@')) {
      const emailRegex = /^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,4}$/;
      if (!emailRegex.test(form.username)) {
        errors.username = 'Enter a valid username or email';
      }
    } else {
      errors.username = '';
    }
    
    if (!form.password) {
      errors.password = 'Password is required';
    } else {
      errors.password = '';
    }
    
    setErr(errors);
    return errors;
  }

  const validationCheck = () => {
    const val = validateForm();
    return !(val.password || val.username);
  };

  const handlePasswordLogin = async (e) => {
    e?.preventDefault();
    
    if (validationCheck()) {
      const payload = {
        ...form,
        username: form.username.includes('@') ? form.username : form.username.toUpperCase(),
        userType: form.userType,
        password: encodePassword(form.password),
      };

      try {
        const res = await loginUser(payload).unwrap();
        
        if (res.token && res.token !== 'NA') {
          // Generate and store UUID (this is specific to LoginForm)
          const uuid = Math.random().toString(36).substring(2);
          localStorage.setItem('uuid', uuid);
          
          // Dispatch setUrlMask with the UUID
          dispatch(setUrlMask(uuid));
          
          // 🚀 OPTIMIZATION: Preload navigation menu immediately after successful login
          try {
            const navPayload = {
              userType: localStorage.getItem('userType') || 'I',
              adminUser: localStorage.getItem('adminUser') || localStorage.getItem('aid'),
            };
            
            // Call navigation API in background - don't wait for it
            getNavigation(navPayload).unwrap().then((navResult) => {
              // Navigation data will be cached by RTK Query and available instantly in Sidebar
            }).catch((navError) => {
              // This is non-critical - Sidebar will still try to load it
            });
          } catch (navError) {
            // Navigation preload error is non-critical
          }
          
          showToast(res?.message || 'User Login Success', 'success');
          
          setTimeout(() => {
            navigate('/');
          }, 1000);
        } else {
          // Handle failed login (token is "NA" or missing)
          let errorMessage = 'Login Failed';
          if (res && typeof res === 'object') {
            errorMessage = res.message || res.error || res.msg || 'Login Failed';
          } else if (typeof res === 'string') {
            errorMessage = res;
          }
          
          showToast(errorMessage, 'error');
        }
      } catch (error) {
        // Extract error message from different possible error structures
        let errorMessage = 'Login Failed';
        
        if (error?.data?.message) {
          errorMessage = error.data.message;
        } else if (error?.message) {
          errorMessage = error.message;
        } else if (error?.data && typeof error.data === 'string') {
          errorMessage = error.data;
        } else if (typeof error === 'string') {
          errorMessage = error;
        }
        
        showToast(errorMessage, 'error');
      }
    }
  };

  const handleChange = (e, field) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        width: '100vw',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 2,
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        overflow: 'auto'
      }}
    >
      <Container 
        component="main" 
        maxWidth="sm"
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: '100vh',
          py: 2
        }}
      >
        <Paper
          elevation={24}
          sx={{
            borderRadius: 3,
            overflow: 'hidden',
            width: '100%',
            maxWidth: 480,
            margin: 'auto'
          }}
        >
          <Box
            sx={{
              background: 'linear-gradient(45deg, #1976d2 30%, #42a5f5 90%)',
              color: 'white',
              p: 4,
              textAlign: 'center'
            }}
          >
            <Box
              sx={{
                backgroundColor: 'rgba(255, 255, 255, 0.2)',
                borderRadius: '50%',
                width: 80,
                height: 80,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 16px'
              }}
            >
              <Business sx={{ fontSize: 40 }} />
            </Box>
            <Typography variant="h4" component="h1" fontWeight="bold" gutterBottom>
              Sign in to Automate
            </Typography>
            <Typography variant="h6" sx={{ opacity: 0.9 }}>
              Warehouse Management System
            </Typography>
          </Box>

          <Box sx={{ p: 4 }}>
            {isSessionExpired && (
              <Box
                mb={2}
                sx={{
                  border: '1.5px solid #FFC107',
                  background: '#FFF9C4',
                  color: '#F44336',
                  borderRadius: '8px',
                  display: 'inline-block',
                  textAlign: 'left',
                  padding: '8px 12px',
                  width: '100%'
                }}
              >
                <Typography
                  variant="body2"
                  sx={{
                    display: 'flex',
                    gap: '8px',
                    alignItems: 'center',
                    fontSize: '0.875rem'
                  }}
                >
                  ⏰ Your session has expired due to inactivity. Please sign in to continue.
                </Typography>
              </Box>
            )}

            <Box component="form" onSubmit={handlePasswordLogin} noValidate>
              <TextField
                label="User Name"
                placeholder="Enter your username/email here"
                value={form.username}
                onChange={(e) => handleChange(e, 'username')}
                error={!!err.username}
                helperText={err.username}
                fullWidth
                required
                disabled={isLoading}
                autoFocus
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Business sx={{ color: 'action.active' }} />
                    </InputAdornment>
                  ),
                }}
                sx={{ mb: 2 }}
              />
              
              <TextField
                label="Password"
                placeholder="Enter your password here"
                type={showPassword ? 'text' : 'password'}
                value={form.password}
                onChange={(e) => handleChange(e, 'password')}
                error={!!err.password}
                helperText={err.password}
                fullWidth
                required
                disabled={isLoading}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Lock sx={{ color: 'action.active' }} />
                    </InputAdornment>
                  ),
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        aria-label="toggle password visibility"
                        onClick={togglePasswordVisibility}
                        edge="end"
                        disabled={isLoading}
                      >
                        {showPassword ? <VisibilityOff /> : <Visibility />}
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
                sx={{ mb: 3 }}
              />

              <Grid container alignItems="center" justifyContent="flex-end" sx={{ mb: 2 }}>
                <Grid item>
                  <Typography
                    component={NavLink}
                    to={PATH.FORGOT_PASSWORD}
                    variant="body2"
                    sx={{ 
                      textDecoration: 'none', 
                      color: 'primary.main',
                      '&:hover': { textDecoration: 'underline' }
                    }}
                  >
                    Forgot Password?
                  </Typography>
                </Grid>
              </Grid>

              <Button
                type="submit"
                variant="contained"
                size="large"
                fullWidth
                loading={isLoading}
                disabled={isLoading}
                sx={{
                  mt: 1,
                  py: 1.5,
                  fontSize: '1.1rem',
                  fontWeight: 600,
                  borderRadius: '40px',
                }}
              >
                Login
              </Button>

            </Box>
          </Box>
        </Paper>
      </Container>
    </Box>
  );
}

export default LoginForm;