import { useSelector, useDispatch } from 'react-redux';
import { logout } from '../../redux/slices/auth/authSlice';

/**
 * Simple hook to get auth state (replaces useAuth from context)
 */
export const useAuth = () => {
  const { user, isAuthenticated, token } = useSelector(state => state.auth);
  const dispatch = useDispatch();
  
  const handleLogout = () => {
    dispatch(logout());
  };

  return {
    user,
    isAuthenticated,
    token,
    logout: handleLogout,
  };
};