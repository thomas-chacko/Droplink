import axios, { AxiosInstance, AxiosError } from 'axios';
import { useAuthStore } from '@/store/useAuthStore';

// In the browser use a relative base URL so requests go to the origin the page was served from
// (cookies only follow same-origin requests). NEXT_PUBLIC_API_URL is used only outside the browser.
const axiosInstance: AxiosInstance = axios.create({
  baseURL: typeof window !== 'undefined' ? '' : process.env.NEXT_PUBLIC_API_URL,
  timeout: 10000,
  withCredentials: true, // session cookie
  headers: {
    'Content-Type': 'application/json',
  },
});

// Pages where a 401 means the session is gone; elsewhere (landing page, login form) it must not redirect.
const isProtectedPath = (pathname: string) =>
  pathname.startsWith('/dashboard') || pathname.startsWith('/admin');

// Response interceptor
axiosInstance.interceptors.response.use(
  (response) => {
    return response;
  },
  (error: AxiosError) => {
    // Handle common errors
    if (error.response) {
      switch (error.response.status) {
        case 401:
          if (typeof window !== 'undefined') {
            useAuthStore.getState().clearAuth();
            if (isProtectedPath(window.location.pathname)) {
              window.location.href = '/login';
            }
          }
          break;
        case 403:
          console.error('Forbidden access');
          break;
        case 404:
          console.error('Resource not found');
          break;
        case 500:
          console.error('Server error');
          break;
        default:
          console.error('An error occurred:', error.response.data);
      }
    } else if (error.request) {
      console.error('No response received:', error.request);
    } else {
      console.error('Error setting up request:', error.message);
    }

    return Promise.reject(error);
  }
);

export default axiosInstance;
