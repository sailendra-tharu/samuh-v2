import axios, { type AxiosError, type InternalAxiosRequestConfig } from 'axios';

interface ApiErrorResponse {
  message?: string;
  error?: string;
}

export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

export const apiRoute = (route: string): string => {
  const normalizedRoute = route.startsWith('/') ? route : `/${route}`;
  const baseUrl = apiClient.defaults.baseURL?.replace(/\/+$/, '') ?? '';

  if (baseUrl.endsWith('/api') && normalizedRoute.startsWith('/api/')) {
    return normalizedRoute.slice('/api'.length);
  }

  return normalizedRoute.startsWith('/api/')
    ? normalizedRoute
    : `/api${normalizedRoute}`;
};

// Request interceptor: Attach Bearer token
apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = localStorage.getItem('token');

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error: AxiosError) => Promise.reject(error)
);

// Response interceptor: Handle 401s & normalize errors
apiClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError<ApiErrorResponse>) => {
    // Ignore intentionally cancelled requests (e.g., TanStack Query unmount)
    if (axios.isCancel(error)) {
      return Promise.reject(error);
    }

    // Handle expired or invalid token
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.dispatchEvent(new Event('auth:unauthorized'));
    }

    // Extract clean message for UI toast/error displays
    const message =
      error.response?.data?.message ||
      error.response?.data?.error ||
      error.message ||
      'An unexpected error occurred';

    return Promise.reject(new Error(message));
  }
);
