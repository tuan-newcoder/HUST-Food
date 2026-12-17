import React, { useState } from 'react';
import { Mail, Lock, ArrowRight, Eye } from 'lucide-react';
import { BrandLogoMark } from '@/components/common/BrandLogoMark';
import { Input } from '@/components/common/Input';
import { Button } from '@/components/common/Button';
import { authService } from '@/services/authService';
import { getApiErrorMessage } from '@/services/axiosClient';
import { useAuthStore } from '@/stores/useAuthStore';
import { toast } from '@/components/feedback/Toast';

interface LoginPageProps {
  onSuccess?: () => void;
  onNavigateToRegister?: () => void;
  onNavigateToForgotPassword?: () => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({
  onSuccess,
  onNavigateToRegister,
  onNavigateToForgotPassword,
}) => {
  const [emailOrUsername, setEmailOrUsername] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const { setAuth, loginAsGuest } = useAuthStore();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailOrUsername.trim() || !password) {
      setErrorMsg('Vui lòng nhập đầy đủ tên đăng nhập/email và mật khẩu');
      return;
    }

    setIsLoading(true);
    setErrorMsg('');

    try {
      const response = await authService.login({
        emailOrUsername: emailOrUsername.trim(),
        password,
      });

      if (response.success && response.data) {
        setAuth(response.data.user, response.data.accessToken, response.data.refreshToken);
        toast.success(
          `Chào mừng ${response.data.user.fullName} quay trở lại!`,
          'Đăng nhập thành công'
        );
        onSuccess?.();
      } else {
        throw new Error(response.message || 'Đăng nhập thất bại');
      }
    } catch (err: unknown) {
      const message = getApiErrorMessage(err, 'Tài khoản hoặc mật khẩu không chính xác');
      setErrorMsg(message);
      toast.error(message, 'Lỗi xác thực');
    } finally {
      setIsLoading(false);
    }
  };

  const handleGuestLogin = () => {
    loginAsGuest();
    toast.info('Bạn đang truy cập với tư cách Khách (chỉ có thể xem bài viết & quán ăn)');
    onSuccess?.();
  };

  return (
    <div className="w-full max-w-md mx-auto p-6 sm:p-8 bg-white dark:bg-[#151D2C] rounded-3xl border border-slate-100 dark:border-slate-800 shadow-xl shadow-slate-200/50 dark:shadow-black/50 transition-colors duration-150">
      {/* Brand Header */}
      <div className="text-center mb-8">
        <div className="w-14 h-14 mx-auto mb-3.5 rounded-2xl bg-brand-600 flex items-center justify-center shadow-lg shadow-rose-500/25">
          <BrandLogoMark className="w-9 h-9 text-white" />
        </div>
        <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">
          Chào mừng trở lại!
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          Cộng đồng ẩm thực &amp; bản đồ quán ngon HUST-Food
        </p>
      </div>

      {/* Error alert */}
      {errorMsg && (
        <div className="mb-5 p-3.5 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/60 text-xs text-red-600 dark:text-red-400 font-medium">
          {errorMsg}
        </div>
      )}

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="Tên đăng nhập"
          type="text"
          placeholder="Tài khoản hoặc email"
          value={emailOrUsername}
          onChange={(e) => setEmailOrUsername(e.target.value)}
          leftIcon={<Mail className="w-4 h-4" />}
          autoComplete="username"
          required
        />

        <div>
          <Input
            label="Mật khẩu"
            type="password"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            leftIcon={<Lock className="w-4 h-4" />}
            autoComplete="current-password"
            required
          />
          <div className="flex justify-end mt-1.5">
            <button
              type="button"
              onClick={onNavigateToForgotPassword}
              className="min-h-[32px] text-xs font-semibold text-brand-600 dark:text-rose-400 hover:text-brand-700 dark:hover:text-rose-300 transition"
            >
              Quên mật khẩu?
            </button>
          </div>
        </div>

        <Button
          type="submit"
          variant="primary"
          size="lg"
          className="w-full mt-2 min-h-[48px]"
          isLoading={isLoading}
          rightIcon={<ArrowRight className="w-4 h-4" />}
        >
          Đăng nhập
        </Button>
      </form>

      {/* Guest Read-only Mode */}
      <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800">
        <button
          type="button"
          onClick={handleGuestLogin}
          className="w-full min-h-[44px] py-2.5 px-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-semibold flex items-center justify-center gap-2 transition"
        >
          <Eye className="w-4 h-4 text-slate-500 dark:text-slate-400" />
          <span>Đăng nhập với tư cách Khách</span>
        </button>
      </div>

      {/* Bottom Switch to Register */}
      <div className="mt-6 text-center text-xs text-slate-500 dark:text-slate-400">
        Chưa có tài khoản HUST-Food?{' '}
        <button
          type="button"
          onClick={onNavigateToRegister}
          className="min-h-[44px] font-bold text-brand-600 dark:text-rose-400 hover:text-brand-700 dark:hover:text-rose-300 underline underline-offset-2 ml-1"
        >
          Đăng ký ngay
        </button>
      </div>
    </div>
  );
};
