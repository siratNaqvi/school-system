/**
 * API Services Index
 * Central export point for all API services
 */

export { default as apiClient } from './axiosClient';
export { default as authAPI } from './authAPI';

// Export all services as a single object for convenience
import authAPI from './authAPI';

const API = {
  auth: authAPI,
  // Add more API services here as they are created
  // students: studentAPI,
  // staff: staffAPI,
  // admin: adminAPI,
};

export default API;

