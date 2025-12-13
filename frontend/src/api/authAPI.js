import apiClient from './axiosClient';

/**
 * Authentication API Service
 * Handles all authentication-related API calls
 */

export const authAPI = {
  /**
   * Register a new user
   * @param {Object} userData - User registration data
   * @param {string} userData.name - User's name
   * @param {string} userData.email - User's email
   * @param {string} userData.password - User's password
   * @param {string} userData.password_confirmation - Password confirmation
   * @returns {Promise} API response
   */
  register: async (userData) => {
    const response = await apiClient.post('/register', userData);
    return response.data;
  },

  /**
   * Login user and get JWT token
   * @param {Object} credentials - Login credentials
   * @param {string} credentials.email - User's email
   * @param {string} credentials.password - User's password
   * @returns {Promise} API response with token and user data
   */
  login: async (credentials) => {
    const response = await apiClient.post('/login', credentials);
    
    // Store token in localStorage
    if (response.data.access_token) {
      localStorage.setItem('ACCESS_TOKEN', response.data.access_token);
    }
    
    return response.data;
  },

  /**
   * Logout user
   * @returns {Promise} API response
   */
  logout: async () => {
    const response = await apiClient.post('/logout');
    
    // Remove token from localStorage
    localStorage.removeItem('ACCESS_TOKEN');
    
    return response.data;
  },

  /**
   * Get authenticated user's profile
   * @returns {Promise} API response with user profile
   */
  getProfile: async () => {
    const response = await apiClient.get('/profile');
    return response.data;
  },
};

export default authAPI;

