import React from 'react';
import { Link } from 'react-router-dom';
import { Compass, MessageSquareHeart, Star } from 'lucide-react';
import { BrandLogoMark } from '@/components/common/BrandLogoMark';
import { ThemeToggle } from '@/components/common/ThemeToggle';

interface AuthGateLayoutProps {
  children: React.ReactNode;
}

export const AuthGateLayout: React.FC<AuthGateLayoutProps> = ({ children }) => {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-[#0B0F19] text-slate-900 dark:text-white transition-colors duration-150">
      {/* Top minimal bar */}
      <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2.5 lg:hidden">
          <div className="w-9 h-9 rounded-xl bg-brand-600 flex items-center justify-center shadow-sm shadow-rose-500/20">
            <BrandLogoMark className="w-6 h-6 text-white" />
          </div>
          <span className="text-lg font-extrabold tracking-tight text-slate-900 dark:text-white">
            HUST<span className="text-brand-600">-FOOD</span>
          </span>
        </Link>
        <div className="ml-auto">
          <ThemeToggle />
        </div>
      </div>

      {/* Main Facebook-style Split Landing */}
      <main className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 flex flex-col lg:flex-row items-center justify-center gap-10 lg:gap-16">
        {/* Left: Brand Identity & Value Prop */}
        <section className="w-full max-w-md lg:max-w-lg text-center lg:text-left space-y-5">
          <div className="inline-flex items-center gap-3.5 justify-center lg:justify-start">
            <div className="w-14 h-14 rounded-2xl bg-brand-600 flex items-center justify-center shadow-lg shadow-rose-500/25">
              <BrandLogoMark className="w-9 h-9 text-white" />
            </div>
            <div className="text-left">
              <div className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-none">
                HUST<span className="text-brand-600">-FOOD</span>
              </div>
              <div className="text-xs font-semibold text-slate-500 dark:text-slate-400 tracking-wide uppercase mt-1">
                Cộng đồng Ẩm thực Bách Khoa
              </div>
            </div>
          </div>

          <h1 className="text-xl sm:text-2xl font-bold text-slate-800 dark:text-slate-100 leading-snug">
            Tìm quán ngon quanh Bách Khoa, xem review thật và chỉ đường trực tiếp.
          </h1>

          <ul className="hidden sm:flex flex-col gap-3 pt-2 text-sm text-slate-600 dark:text-slate-300">
            <li className="flex items-center gap-3 justify-center lg:justify-start">
              <span className="w-8 h-8 rounded-xl bg-rose-50 dark:bg-rose-950/40 text-brand-600 dark:text-rose-400 flex items-center justify-center shrink-0">
                <MessageSquareHeart className="w-4 h-4" />
              </span>
              <span>Chia sẻ trải nghiệm ăn uống và công thức nấu ăn tiết kiệm.</span>
            </li>
            <li className="flex items-center gap-3 justify-center lg:justify-start">
              <span className="w-8 h-8 rounded-xl bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
                <Compass className="w-4 h-4" />
              </span>
              <span>Bản đồ ẩm thực tìm quán gần bạn kèm dẫn đường trực tiếp.</span>
            </li>
            <li className="flex items-center gap-3 justify-center lg:justify-start">
              <span className="w-8 h-8 rounded-xl bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400 flex items-center justify-center shrink-0">
                <Star className="w-4 h-4" />
              </span>
              <span>Đánh giá 4 tiêu chí minh bạch: Hương vị, Giá cả, Vệ sinh, Phục vụ.</span>
            </li>
          </ul>
        </section>

        {/* Right: Auth Card */}
        <section className="w-full max-w-md shrink-0">{children}</section>
      </main>

      {/* Footer Info Links */}
      <footer className="py-5 px-4 border-t border-slate-200/80 dark:border-slate-800/80 text-center text-xs text-slate-500 dark:text-slate-400">
        <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 mb-1.5">
          <Link to="/about" className="hover:text-brand-600 dark:hover:text-rose-400 hover:underline">
            Về HUST-Food
          </Link>
          <Link to="/terms" className="hover:text-brand-600 dark:hover:text-rose-400 hover:underline">
            Điều khoản
          </Link>
          <Link to="/guidelines" className="hover:text-brand-600 dark:hover:text-rose-400 hover:underline">
            Quy tắc cộng đồng
          </Link>
          <Link to="/contact" className="hover:text-brand-600 dark:hover:text-rose-400 hover:underline">
            Liên hệ
          </Link>
        </div>
        <div>© 2026 HUST-Food Project • Cộng đồng Ẩm thực Bách Khoa</div>
      </footer>
    </div>
  );
};
