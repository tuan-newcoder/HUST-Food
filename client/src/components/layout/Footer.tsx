import React from 'react';
import { Heart } from 'lucide-react';
import { Link } from 'react-router-dom';
import { BrandLogoMark } from '@/components/common/BrandLogoMark';

export const Footer: React.FC = () => {
  return (
    <footer className="mt-auto border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-[#151D2C] py-6 text-slate-600 dark:text-slate-300 transition-colors duration-150">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-600 text-white">
              <BrandLogoMark className="w-5 h-5" />
            </div>
            <span className="font-bold text-slate-800 dark:text-white">HUST-Food</span>
            <span className="text-xs text-slate-400">© 2026 Nhóm dự án HUST</span>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs text-slate-500 dark:text-slate-400">
            <Link to="/about" className="hover:text-brand-600 dark:hover:text-rose-400 transition">Về HUST-Food</Link>
            <Link to="/terms" className="hover:text-brand-600 dark:hover:text-rose-400 transition">Điều khoản</Link>
            <Link to="/guidelines" className="hover:text-brand-600 dark:hover:text-rose-400 transition">Quy tắc cộng đồng</Link>
            <Link to="/contact" className="hover:text-brand-600 dark:hover:text-rose-400 transition">Liên hệ</Link>
            <Link to="/map" className="hover:text-brand-600 dark:hover:text-rose-400 transition">Bản đồ</Link>
          </div>

          <div className="flex items-center gap-1 text-xs text-slate-400">
            <span>Made with</span>
            <Heart className="w-3.5 h-3.5 text-brand-500 fill-brand-500" />
            <span>for HUSTers</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
