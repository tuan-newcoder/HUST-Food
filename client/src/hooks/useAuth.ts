import { useAuthStore } from '@/stores/useAuthStore';

/**
 * Custom hook truy cập trạng thái xác thực & các hành động đăng xuất/cập nhật user
 */
export const useAuth = () => {
  const user = useAuthStore((s) => s.user);
  const accessToken = useAuthStore((s) => s.accessToken);
  const refreshToken = useAuthStore((s) => s.refreshToken);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const isDemoMode = useAuthStore((s) => s.isDemoMode);
  const isLoading = useAuthStore((s) => s.isLoading);
  const setAuth = useAuthStore((s) => s.setAuth);
  const updateUser = useAuthStore((s) => s.updateUser);
  const loginDemoUser = useAuthStore((s) => s.loginDemoUser);
  const logout = useAuthStore((s) => s.logout);

  return {
    user,
    accessToken,
    refreshToken,
    isAuthenticated,
    isDemoMode,
    isLoading,
    setAuth,
    updateUser,
    loginDemoUser,
    logout,
  };
};
