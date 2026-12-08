import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';
import { DEMO_ACCESS_TOKEN, DEMO_REFRESH_TOKEN, useAuthStore } from '@/stores/useAuthStore';
import { ApiErrorResponse } from '@/types/api.types';

const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api/v1';

export const axiosClient = axios.create({
  baseURL: BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 60000,
});

/**
 * Trích xuất thông báo lỗi chuẩn hóa từ API Backend (hoặc fallback mặc định)
 */
export const getApiErrorMessage = (error: unknown, fallback = 'Đã có lỗi xảy ra'): string => {
  const axiosError = error as AxiosError<ApiErrorResponse & { message?: string }>;
  const apiError = axiosError.response?.data?.error;
  if (apiError?.message) {
    return apiError.message;
  }
  if (axiosError.response?.data?.message) {
    return axiosError.response.data.message;
  }
  return axiosError.message || fallback;
};

/**
 * Kiểm tra lỗi có phải do mất kết nối / chưa bật server Backend hay không
 */
export const isNetworkError = (error: unknown): boolean => {
  const axiosError = error as AxiosError;
  return !axiosError.response && (axiosError.code === 'ERR_NETWORK' || axiosError.message?.includes('Network Error'));
};

// Biến quản lý hàng đợi khi refresh token đang diễn ra
let isRefreshing = false;
let failedQueue: Array<{
  resolve: (value?: unknown) => void;
  reject: (reason?: unknown) => void;
}> = [];

const processQueue = (error: AxiosError | null, token: string | null = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  failedQueue = [];
};

// Request Interceptor: Tự động gắn Bearer Token (bỏ qua demo token)
axiosClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = useAuthStore.getState().accessToken;
    if (token && token !== DEMO_ACCESS_TOKEN && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response Interceptor: Xử lý phản hồi và tự động Refresh Token khi gặp mã 401
axiosClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & { _retry?: boolean };

    if (!error.response || !originalRequest) {
      return Promise.reject(error);
    }

    const isAuthEndpoint =
      originalRequest.url?.includes('/auth/login') ||
      originalRequest.url?.includes('/auth/register') ||
      originalRequest.url?.includes('/auth/refresh');

    if (error.response.status === 401 && !originalRequest._retry && !isAuthEndpoint) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        })
          .then((token) => {
            if (originalRequest.headers) {
              originalRequest.headers.Authorization = `Bearer ${token}`;
            }
            return axiosClient(originalRequest);
          })
          .catch((err) => Promise.reject(err));
      }

      originalRequest._retry = true;
      isRefreshing = true;

      const refreshToken = useAuthStore.getState().refreshToken;

      if (!refreshToken || refreshToken === DEMO_REFRESH_TOKEN) {
        useAuthStore.getState().logout({ skipApi: true });
        isRefreshing = false;
        return Promise.reject(error);
      }

      try {
        const response = await axios.post(`${BASE_URL}/auth/refresh`, { refreshToken });
        const { accessToken, refreshToken: newRefreshToken } = response.data.data;

        useAuthStore.getState().setAccessToken(accessToken);
        const currentUser = useAuthStore.getState().user;
        if (newRefreshToken && currentUser) {
          useAuthStore.getState().setAuth(currentUser, accessToken, newRefreshToken);
        }

        processQueue(null, accessToken);

        if (originalRequest.headers) {
          originalRequest.headers.Authorization = `Bearer ${accessToken}`;
        }
        return axiosClient(originalRequest);
      } catch (refreshError) {
        processQueue(refreshError as AxiosError, null);
        useAuthStore.getState().logout({ skipApi: true });
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  }
);

export default axiosClient;
