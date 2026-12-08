import { create } from 'zustand';
import axios from 'axios';
import { User } from '@/types/user.types';

const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api/v1';

export const DEMO_USER: User = {
  _id: 'usr_hust_01',
  username: 'tuan_le',
  fullName: 'Lê Anh Tuấn',
  email: 'tuan.la@sis.hust.edu.vn',
  avatarUrl:
    'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&h=150&fit=crop&crop=faces',
  bio: 'Sinh viên K66 Bách Khoa • Đam mê săn lùng quán ngon Tạ Quang Bửu, bún cá cay và cà phê học bài 🍜☕',
  role: 'USER',
  status: 'ACTIVE',
  followersCount: 142,
  followingCount: 38,
  postsCount: 12,
  createdAt: '2026-10-15T08:00:00Z',
};

export const DEMO_ACCESS_TOKEN = 'demo_access_token';
export const DEMO_REFRESH_TOKEN = 'demo_refresh_token';

interface LogoutOptions {
  skipApi?: boolean;
}

interface AuthState {
  user: User | null;
  accessToken: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
  isDemoMode: boolean;
  isLoading: boolean;
  setAuth: (user: User, accessToken: string, refreshToken: string) => void;
  setAccessToken: (accessToken: string) => void;
  updateUser: (data: Partial<User>) => void;
  loginDemoUser: () => void;
  logout: (options?: LogoutOptions) => void;
  setLoading: (loading: boolean) => void;
}

const STORAGE_KEYS = {
  USER: 'hust_food_user',
  ACCESS_TOKEN: 'hust_food_access_token',
  REFRESH_TOKEN: 'hust_food_refresh_token',
};

const getInitialState = () => {
  try {
    const rawUser = localStorage.getItem(STORAGE_KEYS.USER);
    const accessToken = localStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN);
    const refreshToken = localStorage.getItem(STORAGE_KEYS.REFRESH_TOKEN);

    if (!rawUser || !accessToken) {
      return {
        user: null,
        accessToken: null,
        refreshToken: null,
        isAuthenticated: false,
        isDemoMode: false,
      };
    }

    const user = JSON.parse(rawUser) as User;
    return {
      user,
      accessToken,
      refreshToken,
      isAuthenticated: Boolean(user && accessToken),
      isDemoMode: accessToken === DEMO_ACCESS_TOKEN,
    };
  } catch {
    return {
      user: null,
      accessToken: null,
      refreshToken: null,
      isAuthenticated: false,
      isDemoMode: false,
    };
  }
};

const initial = getInitialState();

export const useAuthStore = create<AuthState>((set, get) => ({
  user: initial.user,
  accessToken: initial.accessToken,
  refreshToken: initial.refreshToken,
  isAuthenticated: initial.isAuthenticated,
  isDemoMode: initial.isDemoMode,
  isLoading: false,

  setAuth: (user, accessToken, refreshToken) => {
    localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user));
    localStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN, accessToken);
    localStorage.setItem(STORAGE_KEYS.REFRESH_TOKEN, refreshToken);

    set({
      user,
      accessToken,
      refreshToken,
      isAuthenticated: true,
      isDemoMode: accessToken === DEMO_ACCESS_TOKEN,
      isLoading: false,
    });
  },

  setAccessToken: (accessToken) => {
    localStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN, accessToken);
    set({
      accessToken,
      isDemoMode: accessToken === DEMO_ACCESS_TOKEN,
    });
  },

  updateUser: (data) => {
    set((state) => {
      if (!state.user) return state;
      const updatedUser = { ...state.user, ...data };
      localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(updatedUser));
      return { user: updatedUser };
    });
  },

  loginDemoUser: () => {
    localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(DEMO_USER));
    localStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN, DEMO_ACCESS_TOKEN);
    localStorage.setItem(STORAGE_KEYS.REFRESH_TOKEN, DEMO_REFRESH_TOKEN);
    set({
      user: DEMO_USER,
      accessToken: DEMO_ACCESS_TOKEN,
      refreshToken: DEMO_REFRESH_TOKEN,
      isAuthenticated: true,
      isDemoMode: true,
      isLoading: false,
    });
  },

  logout: (options) => {
    const currentToken = get().accessToken;
    if (!options?.skipApi && currentToken && currentToken !== DEMO_ACCESS_TOKEN) {
      axios
        .post(
          `${BASE_URL}/auth/logout`,
          {},
          { headers: { Authorization: `Bearer ${currentToken}` } }
        )
        .catch(() => {});
    }

    localStorage.removeItem(STORAGE_KEYS.USER);
    localStorage.removeItem(STORAGE_KEYS.ACCESS_TOKEN);
    localStorage.removeItem(STORAGE_KEYS.REFRESH_TOKEN);

    set({
      user: null,
      accessToken: null,
      refreshToken: null,
      isAuthenticated: false,
      isDemoMode: false,
      isLoading: false,
    });
  },

  setLoading: (isLoading) => set({ isLoading }),
}));
