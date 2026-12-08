import React from 'react';
import { Bookmark, ChevronRight, MapPin, Star, X } from 'lucide-react';
import { MapPlace } from '../types';
import { isOpenNow } from '@/features/places/placeUtils';

interface MapPlaceCardProps {
  place: MapPlace;
  onClose: () => void;
  onNavigateDetail?: (placeId: string) => void;
  onToggleBookmark?: (placeId: string) => void;
}

export const MapPlaceCard: React.FC<MapPlaceCardProps> = ({
  place,
  onClose,
  onNavigateDetail = () => {},
  onToggleBookmark,
}) => {
  const getCategoryLabel = (cat: string) => {
    switch (cat) {
      case 'RESTAURANT':
        return 'Quán ăn';
      case 'CAFE':
        return 'Cà phê';
      case 'STREET_FOOD':
        return 'Ăn vặt';
      case 'BAKERY':
        return 'Tiệm bánh';
      default:
        return 'Ẩm thực';
    }
  };

  const getCategoryBadgeColor = (cat: string) => {
    switch (cat) {
      case 'RESTAURANT':
        return 'bg-[#FFF1F2] dark:bg-rose-950/50 text-[#E11D48] dark:text-rose-300 border-rose-200 dark:border-rose-900/60';
      case 'CAFE':
        return 'bg-[#FEF3C7] dark:bg-amber-950/50 text-[#B45309] dark:text-amber-300 border-amber-200 dark:border-amber-900/60';
      case 'STREET_FOOD':
        return 'bg-[#FEF9C3] dark:bg-amber-950/40 text-[#B45309] dark:text-amber-300 border-amber-200 dark:border-amber-900/60';
      default:
        return 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700';
    }
  };

  const formatPrice = (price: number) => `${(price / 1000).toLocaleString('vi-VN')}k`;
  const open = isOpenNow(place.openingHours);

  return (
    <div className="absolute bottom-20 left-4 sm:left-6 z-[600] w-[min(370px,calc(100vw-2rem))] bg-white dark:bg-[#151D2C] rounded-2xl shadow-[0_12px_32px_rgba(15,23,42,0.16)] border border-slate-200/90 dark:border-slate-800 p-4 transition-all duration-200 pointer-events-auto select-none">
      {/* Close button */}
      <button
        type="button"
        onClick={onClose}
        aria-label="Đóng thẻ thông tin quán"
        className="absolute top-3 right-3 min-w-[36px] min-h-[36px] rounded-full bg-slate-100/90 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 flex items-center justify-center transition z-10"
        title="Đóng"
      >
        <X className="w-4 h-4" />
      </button>

      {/* Main place card body */}
      <div className="flex gap-3.5 items-start">
        <div className="relative w-[96px] h-[96px] rounded-xl overflow-hidden shrink-0 border border-slate-100 dark:border-slate-800">
          <img
            src={place.coverImage}
            alt={place.name}
            className="w-full h-full object-cover"
          />
          <span
            className={`absolute bottom-1 left-1 px-1.5 py-0.5 rounded text-[10px] font-bold text-white backdrop-blur-sm ${
              open ? 'bg-emerald-600/95' : 'bg-slate-800/90'
            }`}
          >
            {open ? 'Mở cửa' : 'Đóng cửa'}
          </span>
        </div>

        <div className="flex-1 min-w-0 pr-7">
          <div className="flex flex-wrap items-center gap-1.5 mb-1">
            <span
              className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${getCategoryBadgeColor(place.category)}`}
            >
              {getCategoryLabel(place.category)}
            </span>
            {place.distanceMeters != null && (
              <span className="text-[11px] font-semibold text-brand-600 dark:text-rose-400 inline-flex items-center gap-0.5 tabular-nums">
                <MapPin className="w-3 h-3" />
                {place.distanceMeters}m
              </span>
            )}
          </div>

          <h4 className="font-bold text-sm text-slate-900 dark:text-white leading-snug line-clamp-2 mb-1">
            {place.name}
          </h4>

          <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-1 mb-1.5">
            {place.address}
          </p>

          <div className="flex items-center gap-2 text-xs">
            <div className="flex items-center gap-1 font-bold text-amber-700 dark:text-amber-400 tabular-nums">
              <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
              <span>{place.averageRatings.overall.toFixed(1)}</span>
              <span className="text-[10px] font-normal text-slate-500 dark:text-slate-400">
                ({place.totalReviews})
              </span>
            </div>
            <span className="text-slate-300 dark:text-slate-600">•</span>
            <span className="font-semibold text-slate-700 dark:text-slate-300 text-[11px] tabular-nums">
              {formatPrice(place.priceRange.min)} – {formatPrice(place.priceRange.max)}
            </span>
          </div>
        </div>
      </div>

      {/* Action CTA Button */}
      <div className="mt-3.5 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center gap-2">
        <button
          type="button"
          onClick={() => onNavigateDetail(place._id)}
          className="flex-1 min-h-[40px] rounded-xl bg-brand-600 text-white text-xs font-semibold flex items-center justify-center gap-1.5 hover:bg-brand-700 active:scale-[0.98] transition shadow-md shadow-rose-500/20"
        >
          <span>Xem chi tiết & Menu</span>
          <ChevronRight className="w-3.5 h-3.5" />
        </button>

        <button
          type="button"
          onClick={() => onToggleBookmark?.(place._id)}
          aria-label={place.isBookmarked ? 'Bỏ lưu quán' : 'Lưu quán'}
          aria-pressed={Boolean(place.isBookmarked)}
          className={`min-h-[40px] min-w-[40px] rounded-xl border flex items-center justify-center transition ${
            place.isBookmarked
              ? 'bg-amber-50 dark:bg-amber-950/40 border-amber-300 dark:border-amber-800 text-amber-700 dark:text-amber-400'
              : 'border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-slate-800'
          }`}
          title={place.isBookmarked ? 'Đã lưu' : 'Lưu quán'}
        >
          <Bookmark className={`w-4 h-4 ${place.isBookmarked ? 'fill-current' : ''}`} />
        </button>
      </div>
    </div>
  );
};
