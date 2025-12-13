import apiClient from './axiosClient';

/**
 * Authentication API Service
 * Handles all authentication-related API calls
 */

const authAPI = {
  /**
   * Register a new user
   */
  register: async (userData) => {
    const response = await apiClient.post('/register', userData);
    return response.data;
  },

  /**
   * Login user and get JWT token
   */
  login: async (credentials) => {
    const response = await apiClient.post('/auth/login', credentials);
    
    // Store token in localStorage with correct key
    if (response.data.access_token) {
      localStorage.setItem('ACCESS_TOKEN', response.data.access_token);
    }
    
    return response.data;
  },

  /**
   * Logout user
   */
  logout: async () => {
    const response = await apiClient.post('/auth/logout');
    
    // Remove token from localStorage
    // Remove token from localStorage with correct key
    localStorage.removeItem('ACCESS_TOKEN');
    
    return response.data;
  },

  /**
   * Get authenticated user's profile
   * FIXED: Changed from '/profile' to '/student/profile' to match backend route
   */
  getProfile: async () => {
    const response = await apiClient.get('/student/profile');
    return response.data;
  },
};

export default authAPI;