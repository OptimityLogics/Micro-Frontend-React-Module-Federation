/**
 * Test utility for verifying cross-MFE state synchronization
 * Use this in browser console to test the sync mechanism
 */

export const testStateSync = {
  /**
   * Check if BroadcastChannel is supported
   */
  checkBroadcastSupport() {
    const supported = typeof BroadcastChannel !== 'undefined';
    console.log(`BroadcastChannel supported: ${supported}`);
    return supported;
  },

  /**
   * Get current auth cookies
   */
  getAuthCookies() {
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

    const token = getCookie('auth_token');
    const userData = getCookie('user_data');
    
    console.log('Auth Token:', token);
    console.log('User Data:', userData ? JSON.parse(userData) : null);
    
    return {
      token,
      userData: userData ? JSON.parse(userData) : null
    };
  },

  /**
   * Send a test broadcast message
   */
  sendTestBroadcast(appName = 'test') {
    try {
      const channel = new BroadcastChannel('mfe_state_sync');
      const message = {
        type: 'USER_DATA_UPDATE',
        payload: {
          username: 'test.user',
          email: 'test@example.com',
          userType: 'I',
          userRole: 'admin'
        },
        source: appName,
        timestamp: Date.now()
      };
      
      channel.postMessage(message);
      console.log('Test broadcast sent:', message);
      channel.close();
      
      return true;
    } catch (error) {
      console.error('Broadcast failed:', error);
      return false;
    }
  },

  /**
   * Listen for broadcasts
   */
  listenForBroadcasts(duration = 10000) {
    try {
      const channel = new BroadcastChannel('mfe_state_sync');
      console.log(`Listening for broadcasts for ${duration}ms...`);
      
      channel.onmessage = (event) => {
        console.log('Received broadcast:', event.data);
      };
      
      setTimeout(() => {
        channel.close();
        console.log('Stopped listening');
      }, duration);
      
      return channel;
    } catch (error) {
      console.error('Failed to listen:', error);
      return null;
    }
  },

  /**
   * Set test user data in cookies
   */
  setTestUserData() {
    const testUser = {
      username: 'test.user',
      email: 'test@example.com',
      userType: 'I',
      userId: 'test123',
      orgId: 'org456',
      userRole: 'admin',
      userSubType: 'super',
      adminUser: true,
      isNewUser: false
    };
    
    const setCookie = (name, value, days = 7) => {
      const expires = new Date();
      expires.setTime(expires.getTime() + (days * 24 * 60 * 60 * 1000));
      document.cookie = `${name}=${encodeURIComponent(value)}; expires=${expires.toUTCString()}; path=/; samesite=strict`;
    };
    
    setCookie('auth_token', 'test_token_12345', 7);
    setCookie('user_data', JSON.stringify(testUser), 7);
    
    console.log('Test user data set in cookies:', testUser);
    return testUser;
  },

  /**
   * Clear all auth cookies
   */
  clearAuthCookies() {
    const deleteCookie = (name) => {
      document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;`;
    };
    
    deleteCookie('auth_token');
    deleteCookie('user_data');
    
    console.log('Auth cookies cleared');
  },

  /**
   * Run full sync test
   */
  async runFullTest() {
    console.log('=== Starting Full Sync Test ===\n');
    
    // 1. Check BroadcastChannel support
    console.log('1. Checking BroadcastChannel support...');
    const supported = this.checkBroadcastSupport();
    console.log('');
    
    // 2. Check current cookies
    console.log('2. Checking current auth cookies...');
    this.getAuthCookies();
    console.log('');
    
    // 3. Set test data
    console.log('3. Setting test user data...');
    this.setTestUserData();
    console.log('');
    
    // 4. Send test broadcast
    if (supported) {
      console.log('4. Sending test broadcast...');
      this.sendTestBroadcast('test-runner');
      console.log('');
      
      // 5. Listen for responses
      console.log('5. Listening for broadcasts (5 seconds)...');
      this.listenForBroadcasts(5000);
    }
    
    console.log('\n=== Test Complete ===');
    console.log('Check other MFE tabs to see if they received the update');
  }
};

// Make it available globally for console testing
if (typeof window !== 'undefined') {
  window.testStateSync = testStateSync;
}

export default testStateSync;
