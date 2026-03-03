// Simple helper to get user data from cookies (set by Shell app)
// This mimics the federatedServices.js functionality without Module Federation

function getCookie(name) {
  const nameEQ = name + "=";
  const ca = document.cookie.split(';');
  for(let i = 0; i < ca.length; i++) {
    let c = ca[i];
    while (c.charAt(0) === ' ') c = c.substring(1, c.length);
    if (c.indexOf(nameEQ) === 0) return decodeURIComponent(c.substring(nameEQ.length, c.length));
  }
  return null;
}

export const authHelper = {
  // Get user data from cookie (set by Shell app)
  getUserData: () => {
    const userDataCookie = getCookie('user_data');
    if (userDataCookie) {
      try {
        const userData = JSON.parse(userDataCookie);
        console.log('[Inbound authHelper] User data from cookie:', userData);
        return userData;
      } catch (error) {
        console.error('[Inbound authHelper] Error parsing user data:', error);
        return null;
      }
    }
    console.warn('[Inbound authHelper] No user data in cookie');
    return null;
  },

  // Get admin status from user data
  getAdminStatus: () => {
    const userData = authHelper.getUserData();
    const adminUser = userData?.adminUser || '';
    console.log('[Inbound authHelper] Admin status:', adminUser);
    return { adminUser };
  },

  // Get token from cookie
  getToken: () => {
    const token = getCookie('auth_token');
    console.log('[Inbound authHelper] Token:', token ? `${token.substring(0, 20)}...` : null);
    return token;
  }
};
