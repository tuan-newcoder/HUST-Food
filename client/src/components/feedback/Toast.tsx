import React from 'react';
import { create } from 'zustand';
import { CheckCircle2, AlertCircle, AlertTriangle, Info, X } from 'lucide-react';
import { cn } from '@/utils/cn';

export type ToastType = 'success' | 'error' | 'warning' | 'info';

export interface ToastAction {
  label: string;
  onClick: () => void;
}

export interface ToastItem {
  id: string;
  type: ToastType;
  title?: string;
  message: string;
  duration?: number;
  action?: ToastAction;
}

interface ToastStore {
  toasts: ToastItem[];
  addToast: (toast: Omit<ToastItem, 'id'>) => void;
  removeToast: (id: string) => void;
}

export const useToastStore = create<ToastStore>((set) => ({
  toasts: [],
  addToast: (toast) => {
    const id = Math.random().toString(36).substring(2, 9);
    const duration = toast.duration ?? (toast.action ? 6000 : 4000);

    set((state) => ({
      toasts: [...state.toasts, { ...toast, id }],
    }));

    if (duration > 0) {
      setTimeout(() => {
        set((state) => ({
          toasts: state.toasts.filter((t) => t.id !== id),
        }));
      }, duration);
    }
  },
  removeToast: (id) =>
    set((state) => ({
      toasts: state.toasts.filter((t) => t.id !== id),
    })),
}));

export const toast = {
  success: (message: string, title?: string, duration?: number, action?: ToastAction) =>
    useToastStore.getState().addToast({ type: 'success', message, title, duration, action }),
  error: (message: string, title?: string, duration?: number, action?: ToastAction) =>
    useToastStore.getState().addToast({ type: 'error', message, title, duration, action }),
  warning: (message: string, title?: string, duration?: number, action?: ToastAction) =>
    useToastStore.getState().addToast({ type: 'warning', message, title, duration, action }),
  info: (message: string, title?: string, duration?: number, action?: ToastAction) =>
    useToastStore.getState().addToast({ type: 'info', message, title, duration, action }),
};

export const ToastContainer: React.FC = () => {
  const { toasts, removeToast } = useToastStore();

  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-5 right-5 z-[110] flex flex-col gap-2.5 max-w-sm w-[calc(100vw-2.5rem)] sm:w-full pointer-events-none">
      {toasts.map((t) => {
        const isSuccess = t.type === 'success';
        const isError = t.type === 'error';
        const isWarning = t.type === 'warning';
        const isInfo = t.type === 'info';

        return (
          <div
            key={t.id}
            role="alert"
            className={cn(
              'pointer-events-auto flex items-start gap-3 p-4 rounded-2xl shadow-xl border backdrop-blur-md transition-all duration-300 animate-in slide-in-from-bottom-5',
              isSuccess && 'bg-emerald-50/95 border-emerald-200 text-emerald-950 dark:bg-emerald-950/95 dark:border-emerald-800 dark:text-emerald-100',
              isError && 'bg-rose-50/95 border-rose-200 text-rose-950 dark:bg-rose-950/95 dark:border-rose-800 dark:text-rose-100',
              isWarning && 'bg-amber-50/95 border-amber-200 text-amber-950 dark:bg-amber-950/95 dark:border-amber-800 dark:text-amber-100',
              isInfo && 'bg-blue-50/95 border-blue-200 text-blue-950 dark:bg-blue-950/95 dark:border-blue-800 dark:text-blue-100'
            )}
          >
            <div className="shrink-0 mt-0.5">
              {isSuccess && <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />}
              {isError && <AlertCircle className="w-5 h-5 text-rose-600 dark:text-rose-400" />}
              {isWarning && <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-400" />}
              {isInfo && <Info className="w-5 h-5 text-blue-600 dark:text-blue-400" />}
            </div>

            <div className="flex-1 text-sm min-w-0">
              {t.title && <div className="font-bold mb-0.5">{t.title}</div>}
              <div className="text-xs leading-relaxed opacity-95">{t.message}</div>
              {t.action && (
                <div className="mt-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      removeToast(t.id);
                      t.action!.onClick();
                    }}
                    className="min-h-[34px] px-3.5 py-1.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold shadow-sm transition cursor-pointer"
                  >
                    {t.action.label}
                  </button>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => removeToast(t.id)}
              aria-label="Đóng thông báo"
              className="shrink-0 p-1 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-200/50 dark:hover:bg-slate-800 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
