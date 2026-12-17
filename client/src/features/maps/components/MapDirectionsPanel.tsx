import React, { useState } from 'react';
import {
  Bike,
  ChevronDown,
  ChevronUp,
  Crosshair,
  ExternalLink,
  Footprints,
  Navigation,
  X,
} from 'lucide-react';
import { MapPlace } from '../types';
import { MapRouteResult, TravelMode } from '../services/routingService';

interface MapDirectionsPanelProps {
  place: MapPlace;
  route: MapRouteResult;
  userLocation: [number, number];
  isLoading: boolean;
  onChangeMode: (mode: TravelMode) => void;
  onRefreshLocation: () => void;
  onClose: () => void;
}

const formatDuration = (seconds: number) => {
  const mins = Math.max(1, Math.round(seconds / 60));
  if (mins >= 60) {
    const h = Math.floor(mins / 60);
    const rem = mins % 60;
    return rem > 0 ? `${h} giờ ${rem} phút` : `${h} giờ`;
  }
  return `${mins} phút`;
};

const formatDistance = (meters: number) =>
  meters >= 1000 ? `${(meters / 1000).toFixed(1)} km` : `${Math.round(meters)} m`;

export const MapDirectionsPanel: React.FC<MapDirectionsPanelProps> = ({
  place,
  route,
  userLocation,
  isLoading,
  onChangeMode,
  onRefreshLocation,
  onClose,
}) => {
  const [showSteps, setShowSteps] = useState(true);
  const [destLng, destLat] = place.location.coordinates;
  const googleMapsUrl = `https://www.google.com/maps/dir/?api=1&origin=${userLocation[0]},${userLocation[1]}&destination=${destLat},${destLng}&travelmode=${route.mode === 'walking' ? 'walking' : 'driving'}`;

  return (
    <aside
      aria-label="Chỉ đường đến quán"
      className="absolute top-[132px] lg:top-4 right-4 lg:right-20 z-[550] w-[min(340px,calc(100vw-2rem))] max-h-[calc(100vh-280px)] lg:max-h-[calc(100vh-140px)] flex flex-col bg-white/95 dark:bg-[#151D2C]/95 backdrop-blur-md rounded-2xl shadow-[0_12px_32px_rgba(15,23,42,0.16)] border border-slate-200/90 dark:border-slate-800 pointer-events-auto overflow-hidden"
    >
      {/* Header */}
      <div className="p-3.5 border-b border-slate-100 dark:border-slate-800 flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-blue-600 dark:text-blue-400">
            <Navigation className="w-3.5 h-3.5 shrink-0" />
            <span>Chỉ đường trên web</span>
          </div>
          <h3 className="text-sm font-bold text-slate-900 dark:text-white truncate mt-0.5">
            Tới {place.name}
          </h3>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Đóng chỉ đường"
          className="min-w-[36px] min-h-[36px] rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 flex items-center justify-center transition shrink-0"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Mode Switcher + Summary */}
      <div className="p-3.5 border-b border-slate-100 dark:border-slate-800 space-y-2.5">
        <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-slate-800">
          <button
            type="button"
            onClick={() => onChangeMode('walking')}
            className={`min-h-[38px] rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition ${
              route.mode === 'walking'
                ? 'bg-white dark:bg-slate-700 text-brand-600 dark:text-rose-300 shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Footprints className="w-3.5 h-3.5" />
            <span>Đi bộ</span>
          </button>
          <button
            type="button"
            onClick={() => onChangeMode('driving')}
            className={`min-h-[38px] rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition ${
              route.mode === 'driving'
                ? 'bg-white dark:bg-slate-700 text-brand-600 dark:text-rose-300 shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Bike className="w-3.5 h-3.5" />
            <span>Xe máy / Ô tô</span>
          </button>
        </div>

        <div className="flex items-center justify-between gap-2">
          <div className="flex items-baseline gap-2">
            <span className="text-lg font-extrabold text-slate-900 dark:text-white tabular-nums">
              {isLoading ? 'Đang tính...' : formatDuration(route.durationSeconds)}
            </span>
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 tabular-nums">
              ({formatDistance(route.distanceMeters)})
            </span>
          </div>

          <button
            type="button"
            onClick={() => setShowSteps((v) => !v)}
            className="min-h-[36px] px-2.5 rounded-lg text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-1 transition"
          >
            <span>{showSteps ? 'Thu gọn' : `${route.steps.length} chặng`}</span>
            {showSteps ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>
        </div>

        {route.isFallback && (
          <p className="text-[11px] text-amber-700 dark:text-amber-300">
            Đang dùng đường ước lượng trực tiếp (máy chủ dẫn đường tạm bận).
          </p>
        )}
      </div>

      {/* Turn-by-turn steps */}
      {showSteps && (
        <div className="flex-1 overflow-y-auto px-3.5 py-2.5 space-y-2">
          {route.steps.map((step, idx) => (
            <div
              key={`${idx}-${step.instruction}`}
              className="flex items-start gap-2.5 py-1.5 border-b last:border-b-0 border-slate-100 dark:border-slate-800/80 text-xs"
            >
              <span className="w-5 h-5 rounded-full bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300 font-bold text-[10px] flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                {idx + 1}
              </span>
              <div className="flex-1 min-w-0">
                <div className="font-semibold text-slate-800 dark:text-slate-100 leading-snug">
                  {step.instruction}
                </div>
                {step.distanceMeters > 0 && (
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
                    {formatDistance(step.distanceMeters)}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Footer tools */}
      <div className="p-3 bg-slate-50/90 dark:bg-slate-900/50 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2 text-xs">
        <button
          type="button"
          onClick={onRefreshLocation}
          className="min-h-[36px] px-2.5 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-800 font-semibold flex items-center gap-1.5 transition"
        >
          <Crosshair className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
          <span>Cập nhật GPS</span>
        </button>

        <a
          href={googleMapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="min-h-[36px] px-2.5 rounded-lg text-blue-700 dark:text-blue-300 hover:bg-blue-50 dark:hover:bg-blue-950/40 font-semibold flex items-center gap-1 transition"
        >
          <span>Google Maps</span>
          <ExternalLink className="w-3 h-3" />
        </a>
      </div>
    </aside>
  );
};
