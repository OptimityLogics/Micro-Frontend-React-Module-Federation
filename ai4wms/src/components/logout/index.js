const platformLogout = async (logoutUser, dispatch, showToast, navigate, authLogout) => {
  try {
    // Call logout API and wait for completion
    const result = await logoutUser().unwrap();
    
    // Clear all localStorage items after successful API call
    localStorage.removeItem('token');
    localStorage.removeItem('aid');
    localStorage.removeItem('urlMaskFlag');
    localStorage.removeItem('uuid');
    localStorage.removeItem('isNewUser');
    localStorage.removeItem('adminUser');
    localStorage.removeItem('operatorStatus');
    localStorage.removeItem('userInfo');
    localStorage.removeItem('navItems');
    localStorage.removeItem('navMenus');
    localStorage.removeItem('userRole');
    localStorage.removeItem('userSubType');
    localStorage.removeItem('username');
    localStorage.removeItem('version');
    localStorage.removeItem('message');
    localStorage.removeItem('userInfoUpdated');
    localStorage.removeItem('defaultUserInfo');
    localStorage.removeItem('sessionExpired');
    localStorage.removeItem('showAll');
    localStorage.removeItem('maskPath');
    
    // No cookies used - localStorage cleared above
    
    // Clear Redux auth state - this will trigger the app to show LoginForm
    if (authLogout) {
      authLogout();
    }
    
    // Show success message
    showToast('Logged out successfully', 'success');
    
    // Navigate to root/login after logout so URL and UI stay in sync
    if (navigate) {
      try {
        navigate('/');
      } catch (e) {
        // fallback to full reload if navigate fails
        window.location.href = '/';
      }
    }
    // No need to navigate when caller handles it, but we attempt to keep URL in sync.
    
  } catch (error) {
    // Show error message and don't clear data or redirect
    showToast('Logout failed. Please try again.', 'error');
    
    // Re-throw error so AppHeader can handle loading state
    throw error;
  }
};

export default platformLogout;