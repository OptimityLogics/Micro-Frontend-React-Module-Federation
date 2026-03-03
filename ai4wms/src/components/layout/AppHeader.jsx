import { useState } from 'react';
import { useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import {
  AppBar, 
  Toolbar, 
  Typography, 
  IconButton,
  Avatar,
  Box,
  Menu,
  MenuItem,
  Divider,
  ListItemIcon,
  ListItemText,
  Tooltip,
  Logout,
  Dashboard,
  useToast
} from '@ai4wms-shared';
import { useLogoutMutation } from '../../services/api/auth/auth.api';
import { useAuth } from '../../hooks/api/useAuth';
import platformLogout from '../logout';

const AppHeader = () => {
  const { user, logout } = useAuth();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [logoutUser] = useLogoutMutation();
  const [anchorEl, setAnchorEl] = useState(null);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const open = Boolean(anchorEl);

  const handleClick = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleLogout = async () => {
    handleClose();
    setIsLoggingOut(true);
    
    try {
      await platformLogout(logoutUser, dispatch, showToast, navigate, logout);
      // Don't reset isLoggingOut here since we'll navigate on success
    } catch (error) {
      setIsLoggingOut(false); // Reset loading state on error
    }
  };

  // Helper function to safely get user initials
  const getUserInitials = (user) => {
    if (!user) return 'U';
    
    const name = user.username || user.name || user.email || 'User';
    const nameStr = String(name);
    
    // If it's an email, get initials from the part before @
    if (nameStr.includes('@')) {
      const emailName = nameStr.split('@')[0];
      return emailName.charAt(0).toUpperCase();
    }
    
    // If it has spaces, get first letter of each word
    if (nameStr.includes(' ')) {
      return nameStr.split(' ')
        .map(word => word.charAt(0))
        .join('')
        .toUpperCase()
        .substring(0, 2);
    }
    
    // Otherwise just get first character
    return nameStr.charAt(0).toUpperCase();
  };

  return (
    <AppBar 
      position="fixed" 
      sx={{ 
        zIndex: (theme) => theme.zIndex.drawer + 1,
        background: 'linear-gradient(45deg, #1976d2 30%, #42a5f5 90%)',
        boxShadow: '0 4px 20px 0 rgba(0,0,0,0.12)'
      }}
    >
      <Toolbar sx={{ justifyContent: 'space-between' }}>
        {/* Left Section - Logo and Title */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Dashboard sx={{ fontSize: 28 }} />
          <Box>
            <Typography 
              variant="h6" 
              noWrap 
              component="div" 
              sx={{ 
                fontWeight: 700,
                letterSpacing: '0.5px'
              }}
            >
              AI4WMS
            </Typography>
            <Typography 
              variant="caption" 
              sx={{ 
                opacity: 0.8,
                fontSize: '0.7rem',
                display: { xs: 'none', sm: 'block' }
              }}
            >
              Warehouse Management System
            </Typography>
          </Box>
        </Box>
        
        {/* Right Section - User Actions */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          {/* User Profile */}
          {user && (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, ml: 1 }}>
              <Box sx={{ display: { xs: 'none', sm: 'block' }, textAlign: 'right' }}>
                <Typography variant="body2" sx={{ fontWeight: 600 }}>
                  {user?.username || 'User'}
                </Typography>
                
              </Box>
              <Tooltip title="Account Settings">
                <IconButton
                  color="inherit"
                  onClick={handleClick}
                  size="large"
                  aria-controls={open ? 'account-menu' : undefined}
                  aria-haspopup="true"
                  aria-expanded={open ? 'true' : undefined}
                >
                  <Avatar 
                    sx={{ 
                      width: 40, 
                      height: 40,
                      bgcolor: 'rgba(255, 255, 255, 0.2)',
                      border: '2px solid rgba(255, 255, 255, 0.3)'
                    }}
                  >
                    {getUserInitials(user)}
                  </Avatar>
                </IconButton>
              </Tooltip>
            </Box>
          )}
        </Box>

        {/* User Menu */}
        <Menu
          anchorEl={anchorEl}
          id="account-menu"
          open={open}
          onClose={handleClose}
          onClick={handleClose}
          slotProps={{
            paper: {
              elevation: 8,
              sx: {
                overflow: 'visible',
                filter: 'drop-shadow(0px 2px 8px rgba(0,0,0,0.32))',
                mt: 1.5,
                minWidth: 200,
                '&:before': {
                  content: '""',
                  display: 'block',
                  position: 'absolute',
                  top: 0,
                  right: 14,
                  width: 10,
                  height: 10,
                  bgcolor: 'background.paper',
                  transform: 'translateY(-50%) rotate(45deg)',
                  zIndex: 0,
                },
              },
            },
          }}
          transformOrigin={{ horizontal: 'right', vertical: 'top' }}
          anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
        >
          <Box sx={{ px: 2, py: 1, borderBottom: '1px solid', borderColor: 'divider' }}>
            <Typography variant="subtitle2" color="textSecondary">
              Signed in as
            </Typography>
            <Typography variant="body2" fontWeight={600}>
              {user?.username || 'System User'}
            </Typography>
          </Box>
          
          <Divider />
          
          <MenuItem onClick={handleLogout} sx={{ color: 'error.main' }} disabled={isLoggingOut}>
            <ListItemIcon>
              <Logout fontSize="small" color="error" />
            </ListItemIcon>
            <ListItemText>{isLoggingOut ? 'Signing Out...' : 'Sign Out'}</ListItemText>
          </MenuItem>
        </Menu>
      </Toolbar>
    </AppBar>
  );
};

export default AppHeader;