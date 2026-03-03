import sign from 'jwt-encode';

// Authentication utility functions

/**
 * Encode password for API transmission using JWT signing
 * @param {string} str - Plain text password
 * @returns {string} - Encoded password
 */
export const encodePassword = (str) => {
  // Check if the string is already a JWT token (has 3 parts separated by dots)
  if (str && str.split('.').length === 3 && str.startsWith('eyJ')) {
    return str;
  }
  
  return sign(str, import.meta.env.VITE_REACT_APP_PASS_SECRET || '1f7f3cd5961fe005eef886aba4a6b2415a82639e');
};