import React from 'react';
import { Crosshair, Search, Star, Wallet } from 'lucide-react';
import { PlaceCategory } from '../types';

interface MapFloatingTopBarProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  radiusMeters: number;
  onRadiusChange: (radius: number) => void;
  selectedCategory: 'ALL' | PlaceCategory;
  onCategoryChange: (cat: 'ALL' | PlaceCategory) => void;
  maxPrice?: number;
  onMaxPriceToggle: () => void;
  minRating?: number;
  onMinRatingToggle: () => void;
}

export const MapFloatingTopBar: React.FC<MapFloatingTopBarProps> = ({
  searchQuery,
  onSearchChange,
  radiusMeters,
  onRadiusChange,
  selectedCategory,
  onCategoryChange,
  maxPrice,
  onMaxPriceToggle,
  minRating,
  onMinRatingToggle,
}) => {
  const radiusOptions = [500, 1000, 2000, 5000];

  const formatRadius = (meters: number) => {
    if (meters >= 1000) return `${meters / 1000}km`;
    return `${meters}m`;
  };

  return (
    <div className="absolute top-3 left-3 right-3 sm:top-4 sm:left-6 sm:right-auto z-[500] sm:max-w-[640px] sm:w-[calc(100%-3rem)] flex flex-col gap-2 pointer-events-auto select-none">
      {/* Top Search + Radius Control Card */}
      <div className="bg-white/95 dark:bg-[#151D2C]/95 backdrop-blur-md rounded-2xl shadow-[0_6px_24px_rgba(15,23,42,0.1)] border border-slate-200/90 dark:border-slate-700 p-2 sm:p-2.5 flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3">
        {/* Search input */}
        <div className="flex-1 relative flex items-center">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Tìm quán bún cá, cơm tấm, cà phê..."
            className="w-full h-9 sm:h-10 pl-9 pr-3 text-xs bg-slate-50/80 dark:bg-slate-800/80 rounded-xl border border-slate-200/80 dark:border-slate-700 text-slate-800 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500 transition"
          />
        </div>

        {/* Radius Segment Slider */}
        <div className="flex items-center justify-between sm:justify-start bg-slate-100/90 dark:bg-slate-800 p-1 rounded-xl shrink-0 gap-1">
          <span className="text-[10px] font-bold text-slate-500 dark:text-slate-300 uppercase px-1.5 flex items-center gap-1">
            <Crosshair className="w-3.5 h-3.5 text-brand-600 dark:text-rose-400" /> Bán kính:
          </span>
          <div className="flex items-center gap-1">
            {radiusOptions.map((r) => {
              const isActive = radiusMeters === r;
              return (
                <button
                  key={r}
                  type="button"
                  onClick={() => onRadiusChange(r)}
                  className={`px-2 sm:px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all ${
                    isActive
                      ? 'bg-[#E11D48] text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-white/60 dark:hover:bg-slate-700'
                  }`}
                >
                  {formatRadius(r)}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Filter Chips Row */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
        {/* Category: ALL */}
        <button
          type="button"
          onClick={() => onCategoryChange('ALL')}
          className={`h-7 px-3 rounded-full text-[11px] font-semibold border transition shrink-0 backdrop-blur-sm ${
            selectedCategory === 'ALL'
              ? 'bg-[#0F172A] dark:bg-rose-600 text-white border-[#0F172A] dark:border-rose-600 shadow-xs'
              : 'bg-white/90 dark:bg-[#151D2C]/90 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-white dark:hover:bg-slate-800'
          }`}
        >
          Tất cả
        </button>

        {/* Chip: Quán ăn */}
        <button
          type="button"
          onClick={() => onCategoryChange(selectedCategory === 'RESTAURANT' ? 'ALL' : 'RESTAURANT')}
          className={`h-7 px-3 rounded-full text-[11px] font-semibold border flex items-center gap-1.5 transition shrink-0 backdrop-blur-sm ${
            selectedCategory === 'RESTAURANT'
              ? 'bg-[#FFF1F2] dark:bg-rose-950/60 text-[#E11D48] dark:text-rose-300 border-rose-300 dark:border-rose-800 font-bold shadow-xs'
              : 'bg-white/90 dark:bg-[#151D2C]/90 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-white dark:hover:bg-slate-800'
          }`}
        >
          <span className="w-2 h-2 rounded-full bg-[#E11D48]" />
          <span>Quán ăn</span>
        </button>

        {/* Chip: Cà phê */}
        <button
          type="button"
          onClick={() => onCategoryChange(selectedCategory === 'CAFE' ? 'ALL' : 'CAFE')}
          className={`h-7 px-3 rounded-full text-[11px] font-semibold border flex items-center gap-1.5 transition shrink-0 backdrop-blur-sm ${
            selectedCategory === 'CAFE'
              ? 'bg-[#FEF3C7] dark:bg-amber-950/60 text-[#8A5B3D] dark:text-amber-300 border-amber-300 dark:border-amber-800 font-bold shadow-xs'
              : 'bg-white/90 dark:bg-[#151D2C]/90 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-white dark:hover:bg-slate-800'
          }`}
        >
          <span className="w-2 h-2 rounded-full bg-[#8A5B3D]" />
          <span>Cà phê</span>
        </button>

        {/* Chip: Ăn vặt */}
        <button
          type="button"
          onClick={() => onCategoryChange(selectedCategory === 'STREET_FOOD' ? 'ALL' : 'STREET_FOOD')}
          className={`h-7 px-3 rounded-full text-[11px] font-semibold border flex items-center gap-1.5 transition shrink-0 backdrop-blur-sm ${
            selectedCategory === 'STREET_FOOD'
              ? 'bg-[#FEF9C3] dark:bg-amber-950/50 text-[#B45309] dark:text-amber-300 border-yellow-300 dark:border-amber-800 font-bold shadow-xs'
              : 'bg-white/90 dark:bg-[#151D2C]/90 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-white dark:hover:bg-slate-800'
          }`}
        >
          <span className="w-2 h-2 rounded-full bg-[#F59E0B]" />
          <span>Ăn vặt</span>
        </button>

        {/* Chip: Giá < 50k */}
        <button
          type="button"
          onClick={onMaxPriceToggle}
          className={`h-7 px-3 rounded-full text-[11px] font-semibold border flex items-center gap-1 transition shrink-0 backdrop-blur-sm ${
            maxPrice
              ? 'bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-300 border-rose-300 dark:border-rose-800 font-bold shadow-xs'
              : 'bg-white/90 dark:bg-[#151D2C]/90 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-white dark:hover:bg-slate-800'
          }`}
        >
          <Wallet className="w-3.5 h-3.5" />
          <span>{maxPrice ? '< 50.000đ' : 'Giá < 50k'}</span>
        </button>

        {/* Chip: Đánh giá >= 4.7 sao */}
        <button
          type="button"
          onClick={onMinRatingToggle}
          className={`h-7 px-3 rounded-full text-[11px] font-semibold border flex items-center gap-1 transition shrink-0 backdrop-blur-sm ${
            minRating
              ? 'bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border-amber-300 dark:border-amber-800 font-bold shadow-xs'
              : 'bg-white/90 dark:bg-[#151D2C]/90 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-white dark:hover:bg-slate-800'
          }`}
        >
          <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
          <span>{minRating ? '≥ 4.7★' : 'Đánh giá cao'}</span>
        </button>
      </div>
    </div>
  );
};
