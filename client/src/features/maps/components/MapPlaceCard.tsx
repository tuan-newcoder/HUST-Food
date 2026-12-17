import React from 'react';
import {
  Bookmark,
  ChevronRight,
  Clock,
  MapPin,
  Navigation,
  Star,
  Utensils,
  X,
} from 'lucide-react';
import { MapPlace } from '../types';
import { isOpenNow } from '@/features/places/placeUtils';

interface MapPlaceCardProps {
  place: MapPlace;
  onClose: () => void;
  onNavigateDetail?: (placeId: string) => void;
  onToggleBookmark?: (placeId: string) => void;
  onGetDirections?: (place: MapPlace) => void;
  isLoadingDirections?: boolean;
  hasActiveDirections?: boolean;
}

const formatPrice = (price: number) => `${(price / 1000).toLocaleString('vi-VN')}k`;

const formatDistance = (meters: number) =>
  meters >= 1000 ? `${(meters / 1000).toFixed(1)}km` : `${Math.round(meters)}m`;

export const MapPlaceCard: React.FC<MapPlaceCardProps> = ({
  place,
  onClose,
  onNavigateDetail = () => {},
  onToggleBookmark,
  onGetDirections,
  isLoadingDirections = false,
  hasActiveDirections = false,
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

  const open = isOpenNow(place.openingHours);
  const topMenu = (place.menu || []).slice(0, 2);
  const hasRatings = place.totalReviews > 0 && place.averageRatings.overall > 0;

  return (
    <div className="absolute bottom-20 left-4 sm:left-6 z-[600] w-[min(390px,calc(100vw-2rem))] bg-white dark:bg-[#151D2C] rounded-2xl shadow-[0_12px_32px_rgba(15,23,42,0.16)] border border-slate-200/90 dark:border-slate-800 p-4 transition-all duration-200 pointer-events-auto select-none">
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
        <div className="relative w-[92px] h-[92px] rounded-xl overflow-hidden shrink-0 border border-slate-100 dark:border-slate-800 bg-slate-100 dark:bg-slate-800">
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
                {formatDistance(place.distanceMeters)}
              </span>
            )}
          </div>

          <h4 className="font-bold text-sm text-slate-900 dark:text-white leading-snug line-clamp-2 mb-1">
            {place.name}
          </h4>

          <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-1 mb-1.5">
            {place.address}
          </p>

          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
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

      {/* Extra details: Opening Hours, 4-criteria scores, and Signature Menu */}
      <div className="mt-3 pt-2.5 border-t border-slate-100 dark:border-slate-800 space-y-2 text-[11px]">
        <div className="flex items-center justify-between gap-2 text-slate-600 dark:text-slate-300">
          <span className="inline-flex items-center gap-1.5 font-medium tabular-nums">
            <Clock className="w-3.5 h-3.5 text-slate-400" />
            Giờ mở cửa: {place.openingHours.open} – {place.openingHours.close}
          </span>
          {place.bookmarksCount != null && place.bookmarksCount > 0 && (
            <span className="text-slate-500 dark:text-slate-400 tabular-nums">
              {place.bookmarksCount} lượt lưu
            </span>
          )}
        </div>

        {hasRatings && (
          <div className="grid grid-cols-4 gap-1.5 pt-0.5 text-center">
            {[
              { label: 'Hương vị', val: place.averageRatings.taste },
              { label: 'Giá cả', val: place.averageRatings.price },
              { label: 'Vệ sinh', val: place.averageRatings.hygiene },
              { label: 'Phục vụ', val: place.averageRatings.service },
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-lg bg-slate-50 dark:bg-slate-800/70 px-1.5 py-1"
              >
                <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                  {item.label}
                </div>
                <div className="font-bold text-amber-700 dark:text-amber-400 tabular-nums">
                  {item.val.toFixed(1)}
                </div>
              </div>
            ))}
          </div>
        )}

        {topMenu.length > 0 && (
          <div className="flex flex-col gap-1 pt-0.5">
            <span className="inline-flex items-center gap-1 font-semibold text-slate-700 dark:text-slate-200">
              <Utensils className="w-3 h-3 text-brand-600 dark:text-rose-400" />
              Món nổi bật
            </span>
            <div className="flex flex-wrap gap-1.5">
              {topMenu.map((item, idx) => (
                <span
                  key={`${item.name}-${idx}`}
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-medium"
                >
                  <span className="truncate max-w-[150px]">{item.name}</span>
                  <span className="text-brand-600 dark:text-rose-400 font-bold tabular-nums">
                    {formatPrice(item.price)}
                  </span>
                </span>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Action CTA Buttons */}
      <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center gap-2">
        {onGetDirections && (
          <button
            type="button"
            onClick={() => onGetDirections(place)}
            disabled={isLoadingDirections}
            className={`min-h-[44px] px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 border transition shrink-0 ${
              hasActiveDirections
                ? 'bg-blue-600 text-white border-blue-600 hover:bg-blue-700'
                : 'bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-800 hover:bg-blue-100 dark:hover:bg-blue-900/60'
            }`}
          >
            <Navigation className="w-3.5 h-3.5" />
            <span>{isLoadingDirections ? 'Đang tìm...' : 'Chỉ đường'}</span>
          </button>
        )}

        <button
          type="button"
          onClick={() => onNavigateDetail(place._id)}
          className="flex-1 min-h-[44px] rounded-xl bg-brand-600 text-white text-xs font-semibold flex items-center justify-center gap-1 hover:bg-brand-700 active:scale-[0.98] transition shadow-md shadow-rose-500/20 px-3"
        >
          <span>Xem chi tiết & Menu</span>
          <ChevronRight className="w-3.5 h-3.5" />
        </button>

        <button
          type="button"
          onClick={() => onToggleBookmark?.(place._id)}
          aria-label={place.isBookmarked ? 'Bỏ lưu quán' : 'Lưu quán'}
          aria-pressed={Boolean(place.isBookmarked)}
          className={`min-h-[44px] min-w-[44px] rounded-xl border flex items-center justify-center transition ${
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
