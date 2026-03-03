import { useEffect, useState } from 'react';
import {
  Box, Grid, Typography, Card, CardContent,
  InputAdornment, IconButton, CircularProgress, Lock, Visibility, VisibilityOff,
  TextField, Button, useToast
} from '@ai4wms-shared';
import { useUpdatePasswordMutation } from '../services/api/auth/auth.api';

import { useSelector } from 'react-redux';


const ChangePasswordForm = () => {
  const { showToast } = useToast();
  const [updatePassword, { isLoading: submitting }] = useUpdatePasswordMutation();
  const currentMenu = useSelector((state) => {
    console.log(state, 'state');
    return state.navigation?.currentMenu
  });
  const userData = useSelector((state) => state.auth?.user);

  const [formData, setFormData] = useState({
    password: '',
    newPassword: '',
    confirmNewPassword: ''
  });
  const [formErrors, setFormErrors] = useState({});
  const [isConfirmDisabled, setIsConfirmDisabled] = useState(true);
  const [showPasswords, setShowPasswords] = useState({
    password: false,
    newPassword: false,
    confirmNewPassword: false
  });

  const togglePasswordVisibility = (field) => {
    setShowPasswords(prev => ({ ...prev, [field]: !prev[field] }));
  };

  const containsCapital = (password) => /[A-Z]/.test(password);

  const handleReset = () => {
    setFormData(initialValues);
    setFormErrors({});
  };

  const initialValues = { password: '', newPassword: '', confirmNewPassword: '' };

  // Validation
  useEffect(() => {
    const validateForm = () => {
      const errors = {};
      const allFieldsFilled = formData.password && formData.newPassword.length >= 4 && formData.confirmNewPassword.length >= 4;

      if (formData.newPassword.length > 3 && !/[A-Z]/.test(formData.newPassword)) {
        errors.newPassword = 'Password must contain at least one capital letter.';
      }
      if (formData.newPassword.includes(' ')) {
        errors.newPassword = 'Password cannot contain spaces.';
      }
      if (formData.password && formData.password === formData.newPassword) {
        errors.newPassword = 'New password cannot match the old password.';
      }
      if (formData.newPassword !== formData.confirmNewPassword) {
        errors.confirmNewPassword = 'Passwords must match.';
      }

      setFormErrors(errors);
      setIsConfirmDisabled(!allFieldsFilled || Object.keys(errors).length > 0);
    };
    validateForm();
  }, [formData]);

  const handleInputChange = (key) => (e) => setFormData(prev => ({ ...prev, [key]: e.target.value }));

  const handleSavePassword = async () => {
    try {
     
      const token = localStorage.getItem('token');
      console.log(token, 'token');
      // Extract username and adminUser properly - prioritize cookie data
      const username = userData?.username || 'SYSTEM FALLBACK';
      
      // Check if user is admin - multiple ways to determine this
      const isAdminUser = userData?.adminUser || false;

      const payload = {
        username: username,
        password: formData.confirmNewPassword,
        adminUser: isAdminUser,
        oldPassword: formData.password,
      };

      const result = await updatePassword(payload).unwrap();
      
      // Show success message
      const successMessage = result?.message || result?.data?.message || 'Password updated successfully!';
      showToast(successMessage, 'success');
      
      // Reset form on success
      setFormData(initialValues);
      setFormErrors({});
      
    } catch (error) {
      // Show error message
      const errMsg = error?.data?.message || error?.message || 'Password update failed. Please try again.';
      showToast(errMsg, 'error');
    }
  };

  return (
    <Box sx={{ p: 3, maxWidth: 600, mx: 'auto' }}>
      <Typography variant="h4" component="h1" gutterBottom>
        {currentMenu?.caption || 'Change Password Fallback'}
      </Typography>
      <Typography variant="body2" color="textSecondary" sx={{ mb: 2 }}>
        Update your account password for security
      </Typography>
      <Card elevation={2}>
        <CardContent sx={{ p: 4 }}>
          <Grid container direction="column" spacing={3}>
            {/* Old Password */}
            <Grid item xs={12}>
              <TextField
                label="Old Password"
                type={showPasswords.password ? 'text' : 'password'}
                value={formData.password}
                onChange={handleInputChange('password')}
                required
                fullWidth
                disabled={submitting}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Lock color="action" />
                    </InputAdornment>
                  ),
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        onClick={() => togglePasswordVisibility('password')}
                        edge="end"
                        disabled={submitting}
                      >
                        {showPasswords.password ? <VisibilityOff /> : <Visibility />}
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
              />
            </Grid>

            {/* New Password */}
            <Grid item xs={12}>
              <TextField
                label="New Password"
                type={showPasswords.newPassword ? 'text' : 'password'}
                value={formData.newPassword}
                onChange={handleInputChange('newPassword')}
                required
                error={!!formErrors.newPassword}
                helperText={formErrors.newPassword}
                fullWidth
                disabled={submitting}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Lock color="action" />
                    </InputAdornment>
                  ),
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        onClick={() => togglePasswordVisibility('newPassword')}
                        edge="end"
                        disabled={submitting}
                      >
                        {showPasswords.newPassword ? <VisibilityOff /> : <Visibility />}
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
              />
            </Grid>

            {/* Confirm Password */}
            <Grid item xs={12}>
              <TextField
                label="Confirm Password"
                type={showPasswords.confirmNewPassword ? 'text' : 'password'}
                value={formData.confirmNewPassword}
                onChange={handleInputChange('confirmNewPassword')}
                required
                error={!!formErrors.confirmNewPassword}
                helperText={formErrors.confirmNewPassword}
                fullWidth
                disabled={submitting}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Lock color="action" />
                    </InputAdornment>
                  ),
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        onClick={() => togglePasswordVisibility('confirmNewPassword')}
                        edge="end"
                        disabled={submitting}
                      >
                        {showPasswords.confirmNewPassword ? <VisibilityOff /> : <Visibility />}
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
              />
            </Grid>

            {/* Password Requirements */}
            {formData.newPassword && (
              <Grid item xs={12}>
                <Box sx={{ mt: 1, p: 2, bgcolor: 'grey.50', borderRadius: 1 }}>
                  <Typography variant="subtitle2" gutterBottom>
                    Password Requirements:
                  </Typography>
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
                    <Typography
                      variant="caption"
                      sx={{
                        color: formData.newPassword.length >= 4 ? 'success.main' : 'error.main',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 0.5
                      }}
                    >
                      {formData.newPassword.length >= 4 ? '✓' : '✗'} At least 4 characters
                    </Typography>
                    <Typography
                      variant="caption"
                      sx={{
                        color: containsCapital(formData.newPassword) ? 'success.main' : 'error.main',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 0.5
                      }}
                    >
                      {containsCapital(formData.newPassword) ? '✓' : '✗'} At least one capital letter
                    </Typography>
                    <Typography
                      variant="caption"
                      sx={{
                        color: !formData.newPassword.includes(' ') ? 'success.main' : 'error.main',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 0.5
                      }}
                    >
                      {!formData.newPassword.includes(' ') ? '✓' : '✗'} No spaces allowed
                    </Typography>
                  </Box>
                </Box>
              </Grid>
            )}

            {/* Action Buttons */}
            <Grid item xs={12}>
              <Box sx={{ display: 'flex', gap: 2, justifyContent: 'flex-end', mt: 2 }}>
                <Button
                  variant="outlined"
                  onClick={handleReset}
                  disabled={submitting}
                >
                  Reset
                </Button>
                <Button
                  variant="contained"
                  onClick={handleSavePassword}
                  disabled={isConfirmDisabled || submitting}
                  sx={{ minWidth: 120 }}
                >
                  {submitting ? <CircularProgress size={20} /> : 'Confirm'}
                </Button>
              </Box>
            </Grid>
          </Grid>
        </CardContent>
      </Card>
    </Box>
  );
};

export default ChangePasswordForm;