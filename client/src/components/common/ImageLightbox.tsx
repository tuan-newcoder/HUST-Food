import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { ChevronLeft, ChevronRight, X, ZoomIn, ZoomOut } from 'lucide-react';
import { cn } from '@/utils/cn';

interface ImageLightboxProps {
  images: string[];
  initialIndex: number | null;
  onClose: () => void;
  title?: string;
}

/**
 * Modal xem ảnh toàn màn hình giữ nguyên tỉ lệ gốc, hỗ trợ phóng to và điều hướng nhiều ảnh.
 */
export const ImageLightbox: React.FC<ImageLightboxProps> = ({
  images,
  initialIndex,
  onClose,
  title,
}) => {
  const isOpen = initialIndex !== null && images.length > 0;
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isZoomed, setIsZoomed] = useState(false);

  useEffect(() => {
    if (initialIndex !== null && images.length > 0) {
      const clamped = Math.max(0, Math.min(initialIndex, images.length - 1));
      setCurrentIndex(clamped);
      setIsZoomed(false);
    }
  }, [initialIndex, images.length]);

  useEffect(() => {
    if (!isOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowLeft' && images.length > 1) {
        setIsZoomed(false);
        setCurrentIndex((prev) => (prev - 1 + images.length) % images.length);
      } else if (e.key === 'ArrowRight' && images.length > 1) {
        setIsZoomed(false);
        setCurrentIndex((prev) => (prev + 1) % images.length);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, images.length, onClose]);

  if (!isOpen) return null;

  const handlePrev = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsZoomed(false);
    setCurrentIndex((prev) => (prev - 1 + images.length) % images.length);
  };

  const handleNext = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsZoomed(false);
    setCurrentIndex((prev) => (prev + 1) % images.length);
  };

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title || 'Xem ảnh kích thước đầy đủ'}
      onClick={(e) => {
        e.stopPropagation();
        onClose();
      }}
      className="fixed inset-0 z-[100] bg-slate-950/92 backdrop-blur-sm flex flex-col select-none animate-fadeIn"
    >
      {/* Top Toolbar */}
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex items-center justify-between gap-3 px-4 sm:px-6 py-3 text-white border-b border-white/10"
      >
        <div className="flex items-center gap-3 min-w-0">
          {images.length > 1 && (
            <span className="px-2.5 py-1 rounded-full bg-white/10 text-xs font-bold tabular-nums shrink-0">
              {currentIndex + 1} / {images.length}
            </span>
          )}
          {title && (
            <span className="text-sm font-semibold text-slate-200 truncate">
              {title}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setIsZoomed((z) => !z)}
            aria-label={isZoomed ? 'Thu nhỏ ảnh' : 'Phóng to ảnh'}
            className="min-w-[44px] min-h-[44px] px-3 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500"
          >
            {isZoomed ? (
              <>
                <ZoomOut className="w-4 h-4" />
                <span className="hidden sm:inline">Thu nhỏ</span>
              </>
            ) : (
              <>
                <ZoomIn className="w-4 h-4" />
                <span className="hidden sm:inline">Phóng to</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng trình xem ảnh"
            className="min-w-[44px] min-h-[44px] rounded-xl bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Main Image Stage */}
      <div
        onClick={(e) => {
          if (e.target === e.currentTarget) {
            onClose();
          }
        }}
        className={cn(
          'relative flex-1 flex p-3 sm:p-6 overflow-auto',
          isZoomed ? 'items-start justify-center' : 'items-center justify-center'
        )}
      >
        {images.length > 1 && (
          <button
            type="button"
            onClick={handlePrev}
            aria-label="Ảnh trước"
            className="fixed left-3 sm:left-5 top-1/2 -translate-y-1/2 z-10 min-w-[44px] min-h-[44px] rounded-full bg-slate-900/75 hover:bg-slate-800 text-white border border-white/15 flex items-center justify-center shadow-lg transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
        )}

        <img
          src={images[currentIndex]}
          alt={title ? `${title} - ảnh ${currentIndex + 1}` : `Ảnh ${currentIndex + 1}`}
          onClick={(e) => {
            e.stopPropagation();
            setIsZoomed((z) => !z);
          }}
          className={cn(
            'rounded-lg shadow-2xl transition-all duration-200',
            isZoomed
              ? 'max-w-none max-h-none w-auto h-auto min-w-[min(92vw,960px)] cursor-zoom-out'
              : 'max-w-[92vw] max-h-[78vh] w-auto h-auto object-contain cursor-zoom-in'
          )}
        />

        {images.length > 1 && (
          <button
            type="button"
            onClick={handleNext}
            aria-label="Ảnh tiếp theo"
            className="fixed right-3 sm:right-5 top-1/2 -translate-y-1/2 z-10 min-w-[44px] min-h-[44px] rounded-full bg-slate-900/75 hover:bg-slate-800 text-white border border-white/15 flex items-center justify-center shadow-lg transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500"
          >
            <ChevronRight className="w-6 h-6" />
          </button>
        )}
      </div>

      {/* Bottom Thumbnails */}
      {images.length > 1 && (
        <div
          onClick={(e) => e.stopPropagation()}
          className="px-4 py-3 border-t border-white/10 flex items-center justify-center gap-2 overflow-x-auto"
        >
          {images.map((src, i) => (
            <button
              key={`${src}-${i}`}
              type="button"
              onClick={() => {
                setIsZoomed(false);
                setCurrentIndex(i);
              }}
              aria-label={`Xem ảnh ${i + 1}`}
              className={cn(
                'shrink-0 w-14 h-14 rounded-xl overflow-hidden border-2 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500',
                i === currentIndex
                  ? 'border-brand-500 opacity-100 scale-105'
                  : 'border-transparent opacity-60 hover:opacity-90'
              )}
            >
              <img
                src={src}
                alt={`Thu nhỏ ${i + 1}`}
                className="w-full h-full object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>,
    document.body
  );
};
