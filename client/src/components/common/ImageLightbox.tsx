import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Minimize2,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { BrandLogoMark } from '@/components/common/BrandLogoMark';
import { cn } from '@/utils/cn';

interface ImageLightboxProps {
  images: string[];
  initialIndex: number | null;
  onClose: () => void;
  title?: string;
}

const ZOOM_STEPS = [1, 1.4, 1.85, 2.4];

/**
 * Modal xem ảnh toàn màn hình nền đen kiểu Facebook, giữ nguyên tỉ lệ, hỗ trợ zoom và fullscreen.
 */
export const ImageLightbox: React.FC<ImageLightboxProps> = ({
  images,
  initialIndex,
  onClose,
  title,
}) => {
  const isOpen = initialIndex !== null && images.length > 0;
  const containerRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [zoomStep, setZoomStep] = useState(0);
  const [baseSize, setBaseSize] = useState<{ width: number; height: number } | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const zoom = ZOOM_STEPS[zoomStep] ?? 1;

  const measureBaseSize = useCallback(() => {
    const el = imgRef.current;
    if (!el) return null;

    const rect = el.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0 && zoomStep === 0) {
      const size = { width: rect.width, height: rect.height };
      setBaseSize(size);
      return size;
    }

    if (el.naturalWidth > 0 && el.naturalHeight > 0) {
      const maxW = window.innerWidth * 0.96;
      const maxH = window.innerHeight;
      const fitScale = Math.min(1, maxW / el.naturalWidth, maxH / el.naturalHeight);
      const size = {
        width: Math.round(el.naturalWidth * fitScale),
        height: Math.round(el.naturalHeight * fitScale),
      };
      setBaseSize(size);
      return size;
    }

    return null;
  }, [zoomStep]);

  useEffect(() => {
    if (initialIndex !== null && images.length > 0) {
      const clamped = Math.max(0, Math.min(initialIndex, images.length - 1));
      setCurrentIndex(clamped);
      setZoomStep(0);
      setBaseSize(null);
    }
  }, [initialIndex, images.length]);

  useEffect(() => {
    if (!isOpen) return;
    const id = window.requestAnimationFrame(() => {
      if (imgRef.current?.complete) {
        measureBaseSize();
      }
    });
    return () => window.cancelAnimationFrame(id);
  }, [isOpen, currentIndex, measureBaseSize]);

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
      if (zoomStep === 0) {
        setBaseSize(null);
        window.requestAnimationFrame(() => measureBaseSize());
      }
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
    };
  }, [zoomStep, measureBaseSize]);

  useEffect(() => {
    if (!isOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (document.fullscreenElement) {
          document.exitFullscreen().catch(() => {});
        } else {
          onClose();
        }
      } else if (e.key === 'ArrowLeft' && images.length > 1) {
        setZoomStep(0);
        setBaseSize(null);
        setCurrentIndex((prev) => (prev - 1 + images.length) % images.length);
      } else if (e.key === 'ArrowRight' && images.length > 1) {
        setZoomStep(0);
        setBaseSize(null);
        setCurrentIndex((prev) => (prev + 1) % images.length);
      } else if (e.key === '+' || e.key === '=') {
        measureBaseSize();
        setZoomStep((s) => Math.min(s + 1, ZOOM_STEPS.length - 1));
      } else if (e.key === '-') {
        setZoomStep((s) => Math.max(s - 1, 0));
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
      if (document.fullscreenElement) {
        document.exitFullscreen().catch(() => {});
      }
    };
  }, [isOpen, images.length, onClose, measureBaseSize]);

  if (!isOpen) return null;

  const handleClose = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    }
    onClose();
  };

  const handlePrev = (e: React.MouseEvent) => {
    e.stopPropagation();
    setZoomStep(0);
    setBaseSize(null);
    setCurrentIndex((prev) => (prev - 1 + images.length) % images.length);
  };

  const handleNext = (e: React.MouseEvent) => {
    e.stopPropagation();
    setZoomStep(0);
    setBaseSize(null);
    setCurrentIndex((prev) => (prev + 1) % images.length);
  };

  const handleZoomIn = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!baseSize) {
      measureBaseSize();
    }
    setZoomStep((s) => Math.min(s + 1, ZOOM_STEPS.length - 1));
  };

  const handleZoomOut = (e: React.MouseEvent) => {
    e.stopPropagation();
    setZoomStep((s) => Math.max(s - 1, 0));
  };

  const handleToggleFullscreen = async (e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      if (!document.fullscreenElement) {
        await containerRef.current?.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      // Bỏ qua nếu trình duyệt chặn fullscreen API
    }
  };

  const zoomedDimensions =
    zoom > 1 && baseSize
      ? {
          width: `${Math.round(baseSize.width * zoom)}px`,
          height: `${Math.round(baseSize.height * zoom)}px`,
          maxWidth: 'none' as const,
          maxHeight: 'none' as const,
        }
      : zoom > 1
        ? {
            transform: `scale(${zoom})`,
            transformOrigin: 'center center',
          }
        : undefined;

  return createPortal(
    <div
      ref={containerRef}
      role="dialog"
      aria-modal="true"
      aria-label={title || 'Xem ảnh kích thước đầy đủ'}
      onClick={(e) => {
        e.stopPropagation();
        if (e.target === e.currentTarget) {
          handleClose();
        }
      }}
      className="fixed inset-0 z-[9999] bg-black text-white select-none flex overflow-auto"
    >
      {/* Top-left floating bar: Close + Brand mark */}
      <div
        onClick={(e) => e.stopPropagation()}
        className="fixed top-4 left-4 z-20 flex items-center gap-2.5"
      >
        <button
          type="button"
          onClick={handleClose}
          title="Đóng"
          aria-label="Đóng trình xem ảnh"
          className="w-11 h-11 rounded-full bg-zinc-800/90 hover:bg-zinc-700 text-white flex items-center justify-center shadow-lg transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500"
        >
          <X className="w-5 h-5" />
        </button>
        <button
          type="button"
          onClick={handleClose}
          aria-label="Quay về HUST-Food"
          className="w-11 h-11 rounded-full bg-brand-600 hover:bg-brand-700 text-white flex items-center justify-center shadow-lg transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500"
        >
          <BrandLogoMark className="w-7 h-7 text-white" />
        </button>
      </div>

      {/* Top-right floating controls: Zoom In, Zoom Out, Fullscreen */}
      <div
        onClick={(e) => e.stopPropagation()}
        className="fixed top-4 right-4 z-20 flex items-center gap-2"
      >
        <button
          type="button"
          onClick={handleZoomIn}
          disabled={zoomStep >= ZOOM_STEPS.length - 1}
          title="Phóng to"
          aria-label="Phóng to ảnh"
          className="w-11 h-11 rounded-full bg-zinc-800/90 hover:bg-zinc-700 disabled:opacity-40 disabled:cursor-not-allowed text-white flex items-center justify-center shadow-lg transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500"
        >
          <ZoomIn className="w-5 h-5" />
        </button>
        <button
          type="button"
          onClick={handleZoomOut}
          disabled={zoomStep <= 0}
          title="Thu nhỏ"
          aria-label="Thu nhỏ ảnh"
          className="w-11 h-11 rounded-full bg-zinc-800/90 hover:bg-zinc-700 disabled:opacity-40 disabled:cursor-not-allowed text-white flex items-center justify-center shadow-lg transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500"
        >
          <ZoomOut className="w-5 h-5" />
        </button>
        <button
          type="button"
          onClick={handleToggleFullscreen}
          title={isFullscreen ? 'Thoát toàn màn hình' : 'Toàn màn hình'}
          aria-label={isFullscreen ? 'Thoát toàn màn hình' : 'Toàn màn hình'}
          className="w-11 h-11 rounded-full bg-zinc-800/90 hover:bg-zinc-700 text-white flex items-center justify-center shadow-lg transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500"
        >
          {isFullscreen ? (
            <Minimize2 className="w-5 h-5" />
          ) : (
            <Maximize2 className="w-5 h-5" />
          )}
        </button>
      </div>

      {/* Main Image */}
      <img
        ref={imgRef}
        src={images[currentIndex]}
        alt={title ? `${title} - ảnh ${currentIndex + 1}` : `Ảnh ${currentIndex + 1}`}
        onLoad={() => {
          if (zoomStep === 0) {
            measureBaseSize();
          }
        }}
        onClick={(e) => {
          e.stopPropagation();
          if (zoomStep > 0) {
            setZoomStep(0);
          } else {
            if (!baseSize) measureBaseSize();
            setZoomStep(1);
          }
        }}
        style={zoomedDimensions}
        className={cn(
          'm-auto shrink-0 select-none transition-[width,height,transform] duration-150',
          zoom > 1
            ? 'object-contain cursor-zoom-out'
            : 'max-w-[96vw] max-h-screen w-auto h-auto object-contain cursor-zoom-in'
        )}
      />

      {/* Left / Right arrows */}
      {images.length > 1 && (
        <>
          <button
            type="button"
            onClick={handlePrev}
            aria-label="Ảnh trước"
            className="fixed left-4 top-1/2 -translate-y-1/2 z-20 w-11 h-11 rounded-full bg-zinc-800/85 hover:bg-zinc-700 text-white flex items-center justify-center shadow-lg transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
          <button
            type="button"
            onClick={handleNext}
            aria-label="Ảnh tiếp theo"
            className="fixed right-4 top-1/2 -translate-y-1/2 z-20 w-11 h-11 rounded-full bg-zinc-800/85 hover:bg-zinc-700 text-white flex items-center justify-center shadow-lg transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500"
          >
            <ChevronRight className="w-6 h-6" />
          </button>
          <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-20 px-3 py-1 rounded-full bg-zinc-900/85 text-white text-xs font-bold tabular-nums pointer-events-none">
            {currentIndex + 1} / {images.length}
          </div>
        </>
      )}
    </div>,
    document.body
  );
};
