import axios from 'axios';

const API = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api',
  timeout: 10000,
});

// Request Interceptor: Attach JWT Token from localStorage or sessionStorage
API.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('etms_token') || sessionStorage.getItem('etms_token');
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response Interceptor: Global Error Handler (e.g. handle 401 Unauthorized)
API.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      // Clear token and user from both storages
      localStorage.removeItem('etms_token');
      localStorage.removeItem('etms_user');
      sessionStorage.removeItem('etms_token');
      sessionStorage.removeItem('etms_user');
      if (window.location.pathname !== '/login' && window.location.pathname !== '/register') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export default API;
