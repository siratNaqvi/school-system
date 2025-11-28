/**
 * API Services Index
 * Central export point for all API services
 */

export { default as apiClient } from './axiosClient';
export { default as authAPI } from './auth';

// Export all services as a single object for convenience
import authAPI from './auth';

const API = {
  auth: authAPI,
  // Add more API services here as they are created
  // students: studentAPI,
  // staff: staffAPI,
  // admin: adminAPI,
};

export default API;

