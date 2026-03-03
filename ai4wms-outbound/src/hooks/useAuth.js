import { useAppSelector } from '../redux/hooks';

export const useAuth = () => {
  const { token, user, isAuthenticated, loading, error } = useAppSelector(
    (state) => state.auth
  );

  return {
    token,
    user,
    isAuthenticated,
    loading,
    error,
    // Helper functions for common user data access
    userId: user?.userId,
    username: user?.username,
    email: user?.email,
    userType: user?.userType,
    orgId: user?.orgId,
    userRole: user?.userRole,
    isAdmin: user?.userType === 'I', // I = Internal/Admin
  };
};