
import axios, {
  type AxiosError,
  type InternalAxiosRequestConfig
} from 'axios';

interface ApiErrorResponse {
  message?: string;
  error?: string;
}

interface TimedAxiosRequestConfig extends InternalAxiosRequestConfig {
  metadata?: {
    startTime: number;
  };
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

// Request interceptor
apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = localStorage.getItem('token');

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    (config as TimedAxiosRequestConfig).metadata = {
      startTime: performance.now(),
    };

    return config;
  },
  (error: AxiosError) => Promise.reject(error)
);

// Response interceptor
apiClient.interceptors.response.use(
  (response) => {
    const config = response.config as TimedAxiosRequestConfig;

    const duration = config.metadata
      ? performance.now() - config.metadata.startTime
      : 0;

    console.log(
      `API SUCCESS: ${config.method?.toUpperCase()} ${config.url} - ${duration.toFixed(2)} ms`
    );

    return response;
  },
  (error: AxiosError<ApiErrorResponse>) => {
    if (axios.isCancel(error)) {
      return Promise.reject(error);
    }

    const config = error.config as TimedAxiosRequestConfig | undefined;

    if (config?.metadata) {
      const duration = performance.now() - config.metadata.startTime;

      console.log(
        `API FAILED: ${config.method?.toUpperCase()} ${config.url} - ${duration.toFixed(2)} ms`
      );
    }

    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.dispatchEvent(new Event('auth:unauthorized'));
    }

    const message =
      error.response?.data?.message ||
      error.response?.data?.error ||
      error.message ||
      'An unexpected error occurred';

    return Promise.reject(new Error(message));
  }
);
