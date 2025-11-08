import axios from 'axios';

// Create a central axios instance
const api = axios.create({
  baseURL: 'http://localhost:5001/api', // Our backend's base URL
});

// --- This is the magic ---
// This "interceptor" runs BEFORE any request is sent
api.interceptors.request.use(
  (config) => {
    // Get the token from localStorage
    const token = localStorage.getItem('token');
    if (token) {
      // If the token exists, add it to the 'Authorization' header
      config.headers['Authorization'] = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export default api;