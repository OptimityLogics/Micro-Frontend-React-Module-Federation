import { authApi } from './api/auth/auth.api.js';
import store from '../redux/store.js';

export const federatedAuthService = {
  // Get admin user ID for API calls
  getAdminStatus: () => {
    const state = store.getState();
    const adminUser = state.auth?.adminUser;
    
    console.log('[Shell FederatedService] getAdminStatus called');
    console.log('[Shell FederatedService] Raw adminUser from Redux:', adminUser);
    
    // Parse if it's a JSON string
    let parsedAdminUser = adminUser;
    if (typeof adminUser === 'string') {
      try {
        parsedAdminUser = JSON.parse(adminUser);
        console.log('[Shell FederatedService] Parsed adminUser:', parsedAdminUser);
      } catch (e) {
        parsedAdminUser = adminUser;
        console.log('[Shell FederatedService] adminUser is not JSON, using as-is:', parsedAdminUser);
      }
    }
    
    const result = {
      adminUser: parsedAdminUser || localStorage.getItem('aid') || ''
    };
    
    console.log('[Shell FederatedService] Returning adminUser status:', result);
    return result;
  },

  // Get current user data from Redux
  getUserData: () => {
    const state = store.getState();
    const userData = state.auth?.user || null;
    
    console.log('[Shell FederatedService] getUserData called');
    console.log('[Shell FederatedService] User data from Redux:', userData);
    
    return userData;
  },

  // Get token from Redux
  getToken: () => {
    const state = store.getState();
    const token = state.auth?.token || null;
    
    console.log('[Shell FederatedService] getToken called');
    console.log('[Shell FederatedService] Token from Redux:', token ? `${token.substring(0, 20)}...` : null);
    
    return token;
  },

  // Get Redux store (for advanced use cases)
  getStore: () => {
    console.log('[Shell FederatedService] getStore called');
    return store;
  },
};

export default { federatedAuthService };
