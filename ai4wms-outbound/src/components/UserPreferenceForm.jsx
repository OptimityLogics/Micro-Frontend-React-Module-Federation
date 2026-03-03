import { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Button,
  useToast,
  CircularProgress,
  Radio,
  RadioGroup,
  FormControlLabel,
  Switch,
  FormControl,
  Dialog,
  DialogContent,
  DialogActions
} from '@ai4wms-shared';
import { useUpdateShowAcivesMutation } from '../services/api/common/common.api';
import { useLogoutMutation } from '../services/api/auth/auth.api';
import { useAppSelector, useAppDispatch } from '../redux/hooks';
import { setShowAll } from '../redux/slices/preferencesSlice';

const UserPreferenceForm = () => {
  const { showToast } = useToast();
  const dispatch = useAppDispatch();
  const [updateShowAcives, { isLoading }] = useUpdateShowAcivesMutation();
  const [logoutUser] = useLogoutMutation();
  
  // Safe selector with error handling
  const preferences = useAppSelector((state) => state.preferences);
  const showAll = preferences?.showAll || 'Show Active';

  // Get radio value based on showAll state
  const radioValue = showAll === 'Show All' ? 'show_all' : 'hide_inactives';
  
  // Local state for radio to ensure it works in federation mode
  const [localRadioValue, setLocalRadioValue] = useState(radioValue);
  
  // Sync local state with Redux state
  useEffect(() => {
    setLocalRadioValue(radioValue);
  }, [radioValue]);
  
  const [showSuccess, setShowSuccess] = useState(false);
  const [maskUrl, setMaskUrl] = useState(false);
  const [open, setOpen] = useState(false);
  const [logoutCheckStatus, setLogoutCheckStatus] = useState(false);

  // Initialize mask URL from cookie data and localStorage
  useEffect(() => {
    const getCookie = (name) => {
      const nameEQ = name + "=";
      const ca = document.cookie.split(';');
      for(let i = 0; i < ca.length; i++) {
        let c = ca[i];
        while (c.charAt(0) === ' ') c = c.substring(1, c.length);
        if (c.indexOf(nameEQ) === 0) return decodeURIComponent(c.substring(nameEQ.length, c.length));
      }
      return null;
    };

    const userDataCookie = getCookie('user_data');
    const cookieUserData = userDataCookie ? JSON.parse(userDataCookie) : {};
    
    // Set mask URL from cookie data or localStorage
    const urlMaskFlag = cookieUserData.urlMaskFlag || localStorage.getItem('urlMaskFlag');
    setMaskUrl(urlMaskFlag === 'Y');
  }, []);

  const handleShowAllChange = (event) => {
    const newValue = event.target.value === 'show_all' ? 'Show All' : 'Show Active';
    setLocalRadioValue(event.target.value); // Update local state immediately
    dispatch(setShowAll(newValue)); // Update Redux state
  };

  const handleMaskUrlChange = () => {
    // Show confirmation dialog when trying to change mask URL
    setOpen(true);
  };

  const handleMaskUrlConfirm = async () => {
    try {
      // Toggle the mask URL setting
      const newMaskValue = !maskUrl;
      setMaskUrl(newMaskValue);
      
      // Update localStorage
      localStorage.setItem('maskPath', newMaskValue ? 'true' : 'false');
      localStorage.setItem('urlMaskFlag', newMaskValue ? 'Y' : 'N');
      
      // Show loading state
      setLogoutCheckStatus(true);
      
      // Call logout API
      await logoutUser().unwrap();
      
      // Clear all auth-related data
      localStorage.removeItem('auth_token');
      localStorage.removeItem('user_data');
      document.cookie = 'auth_token=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
      document.cookie = 'user_data=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
      
      showToast('Logged out successfully. Mask URL preference updated.', 'success');
      
      // Reset loading state
      setLogoutCheckStatus(false);
      
      // Redirect to login page after successful logout
      setTimeout(() => {
        window.location.href = '/';
      }, 1000); // Small delay to show the success message
      
    } catch (error) {
      setLogoutCheckStatus(false);
      
      const errMsg = error?.data?.message || error?.message || 'Logout failed';
      showToast(errMsg, 'error');
    }
    
    setOpen(false);
  };

  const handleSave = async () => {
    try {
      // Cookie utility function
      const getCookie = (name) => {
        const nameEQ = name + "=";
        const ca = document.cookie.split(';');
        for(let i = 0; i < ca.length; i++) {
          let c = ca[i];
          while (c.charAt(0) === ' ') c = c.substring(1, c.length);
          if (c.indexOf(nameEQ) === 0) return decodeURIComponent(c.substring(nameEQ.length, c.length));
        }
        return null;
      };

      // Get user data from cookies (set by main app)
      const userDataCookie = getCookie('user_data');
      const cookieUserData = userDataCookie ? JSON.parse(userDataCookie) : {};

      // Save to localStorage
      localStorage.setItem('showAll', showAll);
      localStorage.setItem('urlMaskFlag', maskUrl ? 'Y' : 'N');

      // Prepare payload for API
      const params = {
        showAll: showAll === 'Show All' ? 'Y' : 'N',
      };

      const result = await updateShowAcives(params).unwrap();
      
      showToast('User Preference Updated Successfully', 'success');
      setShowSuccess(true);
      
    } catch (error) {
      const errMsg = error?.data?.message || error?.message || 'Update failed';
      showToast(errMsg, 'error');
    }
  };

  return (
    <Box sx={{ p: 3, maxWidth: 800, mx: 'auto' }}>
      <Typography variant="h4" component="h1" gutterBottom sx={{ fontWeight: 'bold', mb: 3 }}>
        User Preference
      </Typography>
      
      <Card elevation={1} sx={{ borderRadius: 2, border: '1px solid #e0e0e0' }}>
        <CardContent sx={{ p: 4 }}>
          {/* Card Header */}
          <Box sx={{ 
            backgroundColor: '#f5f5f5', 
            mx: -4, 
            mt: -4, 
            mb: 3, 
            p: 2,
            borderRadius: '8px 8px 0 0'
          }}>
            <Typography variant="h6" sx={{ fontWeight: 'bold', color: '#333' }}>
              User Preference
            </Typography>
          </Box>

          {/* Show All / Hide Inactives Radio Group */}
          <FormControl component="fieldset" sx={{ mb: 4 }}>
            <RadioGroup
              value={localRadioValue}
              onChange={handleShowAllChange}
              sx={{ 
                flexDirection: 'row',
                gap: 4,
                '& .MuiFormControlLabel-root': {
                  margin: 0
                }
              }}
            >
              <FormControlLabel
                value="show_all"
                control={
                  <Radio 
                    sx={{ 
                      color: '#666',
                      '&.Mui-checked': {
                        color: '#ff6b35'
                      }
                    }} 
                  />
                }
                label={
                  <Typography sx={{ fontSize: '16px', fontWeight: 500, color: '#333' }}>
                    Show All
                  </Typography>
                }
              />
              <FormControlLabel
                value="hide_inactives"
                control={
                  <Radio 
                    sx={{ 
                      color: '#666',
                      '&.Mui-checked': {
                        color: '#ff6b35'
                      }
                    }} 
                  />
                }
                label={
                  <Typography sx={{ fontSize: '16px', fontWeight: 500, color: '#333' }}>
                    Hide Inactives
                  </Typography>
                }
              />
            </RadioGroup>
          </FormControl>


            <Box sx={{ display: 'flex', alignItems: 'center', mb: 4 }}>
              <Switch
                checked={localStorage.getItem('maskPath') === 'true'}
                onChange={handleMaskUrlChange}
                sx={{
                  '& .MuiSwitch-switchBase.Mui-checked': {
                    color: '#ff6b35',
                  },
                  '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': {
                    backgroundColor: '#ff6b35',
                  },
                  '& .MuiSwitch-track': {
                    backgroundColor: '#ccc',
                  },
                  mr: 2
                }}
              />
              <Typography sx={{ fontSize: '16px', fontWeight: 500, color: '#333' }}>
                Mask URL
              </Typography>
            </Box>

          {/* Save Button */}
          <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 4 }}>
            <Button
              variant="contained"
              onClick={handleSave}
              disabled={isLoading}
              sx={{ 
                backgroundColor: '#ff6b35',
                color: 'white',
                fontWeight: 'bold',
                fontSize: '16px',
                px: 4,
                py: 1.5,
                borderRadius: 1,
                textTransform: 'none',
                minWidth: 100,
                '&:hover': {
                  backgroundColor: '#e55a2b'
                },
                '&:disabled': {
                  backgroundColor: '#ccc'
                }
              }}
            >
              {isLoading ? <CircularProgress size={20} color="inherit" /> : 'Save'}
            </Button>
          </Box>
        </CardContent>
      </Card>
      {/* Mask URL Confirmation Dialog */}
      <Dialog
        open={open}
        aria-labelledby="alert-dialog-title"
        aria-describedby="alert-dialog-description"
        PaperProps={{
          sx: {
            borderRadius: '10px',
            overflow: 'hidden',
          },
        }}
      >
        <DialogContent>
          <Typography>
            You need to log out for the changes to take effect
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button 
            variant="outlined" 
            onClick={() => setOpen(false)}
            sx={{ 
              color: '#666',
              borderColor: '#666',
              '&:hover': {
                borderColor: '#333',
                backgroundColor: 'rgba(0,0,0,0.04)'
              }
            }}
          >
            Cancel
          </Button>
          <Button
            onClick={handleMaskUrlConfirm}
            sx={{ 
              backgroundColor: '#ff6b35',
              color: 'white',
              '&:hover': {
                backgroundColor: '#e55a2b'
              }
            }}
          >
            Logout
          </Button>
        </DialogActions>
      </Dialog>

      {/* Loading overlay for logout process */}
      {logoutCheckStatus && (
        <Box
          sx={{
            position: 'fixed',
            top: 0,
            left: 0,
            width: '100vw',
            height: '100vh',
            backgroundColor: 'rgba(0,0,0,0.5)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 9999
          }}
        >
          <CircularProgress size={60} sx={{ color: '#ff6b35' }} />
        </Box>
      )}
    </Box>
  );
};

export default UserPreferenceForm;