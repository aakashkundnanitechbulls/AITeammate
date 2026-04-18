import axios, {
  type AxiosInstance,
  type AxiosError,
  type InternalAxiosRequestConfig,
} from 'axios';
import type { ApiError } from '@/types/api';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';

export const apiClient: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10_000,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

// Request interceptor
apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    config.headers.set('X-Correlation-ID', crypto.randomUUID());
    return config;
  },
  (error: AxiosError) => {
    return Promise.reject(error);
  },
);

// Response interceptor
apiClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError<ApiError>) => {
    if (error.response) {
      const apiError: ApiError = {
        timestamp: error.response.data?.timestamp ?? new Date().toISOString(),
        status: error.response.status,
        error: error.response.data?.error ?? 'Unknown Error',
        message: error.response.data?.message ?? 'An unexpected error occurred.',
        path: error.response.data?.path ?? '',
        fieldErrors: error.response.data?.fieldErrors ?? null,
      };
      return Promise.reject(apiError);
    } else if (error.request) {
      const networkError: ApiError = {
        timestamp: new Date().toISOString(),
        status: 0,
        error: 'Network Error',
        message: 'Network error. Check your connection and try again.',
        path: '',
        fieldErrors: null,
      };
      return Promise.reject(networkError);
    }
    return Promise.reject(error);
  },
);