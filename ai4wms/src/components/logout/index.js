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
    
    // Clear cookies
    document.cookie = 'keep-me-signed-in=; path=/; expires=Thu, 01 Jan 1970 00:00:01 GMT; samesite=strict';
    
    // Clear Redux auth state - this will trigger the app to show LoginForm
    if (authLogout) {
      authLogout();
    }
    
    // Show success message
    showToast('Logged out successfully', 'success');
    
    // No need to navigate - clearing auth state will automatically show LoginForm
    
  } catch (error) {
    // Show error message and don't clear data or redirect
    showToast('Logout failed. Please try again.', 'error');
    
    // Re-throw error so AppHeader can handle loading state
    throw error;
  }
};

export default platformLogout;