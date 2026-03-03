// Application messages and text constants
export const MESSAGES = {
  // Success messages
  SUCCESS: {
    LOGIN: 'Login successful',
    LOGOUT: 'Logged out successfully',
    SAVE: 'Data saved successfully',
    UPDATE: 'Data updated successfully',
    DELETE: 'Data deleted successfully',
  },
  
  // Error messages
  ERROR: {
    LOGIN_FAILED: 'Login failed. Please check your credentials.',
    SESSION_EXPIRED: 'Your session has expired. Please login again.',
    NETWORK_ERROR: 'Network error. Please check your connection.',
    UNAUTHORIZED: 'You are not authorized to perform this action.',
    SERVER_ERROR: 'Server error. Please try again later.',
    VALIDATION_ERROR: 'Please check the form for errors.',
  },
  
  // Validation messages
  VALIDATION: {
    REQUIRED: 'This field is required',
    EMAIL_INVALID: 'Please enter a valid email address',
    PASSWORD_MIN_LENGTH: 'Password must be at least 8 characters',
    PASSWORD_MISMATCH: 'Passwords do not match',
  },
  
  // Confirmation messages
  CONFIRM: {
    DELETE: 'Are you sure you want to delete this item?',
    LOGOUT: 'Are you sure you want to logout?',
    UNSAVED_CHANGES: 'You have unsaved changes. Are you sure you want to leave?',
  },
};

export default MESSAGES;