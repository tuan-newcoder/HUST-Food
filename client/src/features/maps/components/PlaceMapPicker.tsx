import React, { useEffect, useMemo, useState } from 'react';
import { MapContainer, Marker, TileLayer, useMap } from 'react-leaflet';
import L from 'leaflet';
import { CheckCircle2, MapPin, Search, Star, X } from 'lucide-react';
import { Place } from '@/types/place.types';
import { HUST_COORDINATES } from '../mockPlaces';
import { cn } from '@/utils/cn';

interface PlaceMapPickerProps {
  places: Place[];
  selectedPlaceId: string;
  onSelectPlace: (placeId: string) => void;
}

const TILE_URL = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';
const TILE_ATTRIBUTION = '© OpenStreetMap contributors';

const createPickerPin = (isSelected: boolean) =>
  L.divIcon({
    className: 'custom-picker-pin',
    html: `<div style="
      width:${isSelected ? 34 : 26}px;
      height:${isSelected ? 34 : 26}px;
      border-radius:50% 50% 50% 0;
      transform:rotate(-45deg);
      background:${isSelected ? '#E11D48' : '#F59E0B'};
      border:${isSelected ? '3px' : '2px'} solid #FFFFFF;
      box-shadow:0 4px 10px rgba(0,0,0,0.28);
      display:flex;align-items:center;justify-content:center;
    "><div style="width:${isSelected ? 9 : 6}px;height:${isSelected ? 9 : 6}px;border-radius:50%;background:#FFFFFF;transform:rotate(45deg);"></div></div>`,
    iconSize: isSelected ? [34, 40] : [26, 32],
    iconAnchor: isSelected ? [17, 36] : [13, 28],
  });

const PickerController: React.FC<{ focusCoords: [number, number] | null }> = ({
  focusCoords,
}) => {
  const map = useMap();

  useEffect(() => {
    map.invalidateSize();
    const t1 = setTimeout(() => map.invalidateSize(), 150);
    const t2 = setTimeout(() => map.invalidateSize(), 400);
    const container = map.getContainer();
    const observer =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => map.invalidateSize())
        : null;
    observer?.observe(container);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      observer?.disconnect();
    };
  }, [map]);

  useEffect(() => {
    if (focusCoords) {
      map.flyTo(focusCoords, 16, { duration: 0.5 });
    }
  }, [focusCoords, map]);

  return null;
};

export const PlaceMapPicker: React.FC<PlaceMapPickerProps> = ({
  places,
  selectedPlaceId,
  onSelectPlace,
}) => {
  const [search, setSearch] = useState('');

  const mappablePlaces = useMemo(
    () =>
      places.filter((p) => {
        const coords = p.location?.coordinates;
        if (!Array.isArray(coords) || coords.length < 2) return false;
        if (!search.trim()) return true;
        const q = search.toLowerCase();
        return (
          p.name.toLowerCase().includes(q) ||
          p.address.toLowerCase().includes(q)
        );
      }),
    [places, search]
  );

  const selectedPlace = places.find((p) => p._id === selectedPlaceId) || null;

  const focusCoords = useMemo<[number, number] | null>(() => {
    if (selectedPlace?.location?.coordinates) {
      return [
        selectedPlace.location.coordinates[1],
        selectedPlace.location.coordinates[0],
      ];
    }
    if (mappablePlaces[0]?.location?.coordinates) {
      return [
        mappablePlaces[0].location.coordinates[1],
        mappablePlaces[0].location.coordinates[0],
      ];
    }
    return HUST_COORDINATES;
  }, [selectedPlace, mappablePlaces]);

  return (
    <div className="space-y-2.5">
      {/* Search input */}
      <div className="relative">
        <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Tìm quán theo tên, ngõ, đường rồi chạm vào ghim trên bản đồ..."
          className="w-full h-11 pl-9 pr-9 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs sm:text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-brand-600"
        />
        {search && (
          <button
            type="button"
            onClick={() => setSearch('')}
            aria-label="Xóa từ khóa tìm quán"
            className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Interactive Leaflet Map */}
      <div className="relative isolate z-0 h-56 w-full rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800">
        <MapContainer
          center={HUST_COORDINATES}
          zoom={15}
          scrollWheelZoom
          style={{ width: '100%', height: '100%', minHeight: 224 }}
        >
          <TileLayer url={TILE_URL} attribution={TILE_ATTRIBUTION} maxZoom={19} />
          <PickerController focusCoords={focusCoords} />

          {mappablePlaces.map((p) => {
            const [lng, lat] = p.location!.coordinates;
            const isSelected = p._id === selectedPlaceId;
            return (
              <Marker
                key={p._id}
                position={[lat, lng]}
                icon={createPickerPin(isSelected)}
                eventHandlers={{
                  click: () => onSelectPlace(p._id),
                }}
              />
            );
          })}
        </MapContainer>

        <span className="pointer-events-none absolute left-2.5 bottom-2.5 z-[400] px-2.5 py-1 rounded-lg bg-white/95 dark:bg-slate-900/90 text-[11px] font-medium text-slate-700 dark:text-slate-200 shadow">
          Chạm vào ghim trên bản đồ để gắn quán ({mappablePlaces.length} quán)
        </span>
      </div>

      {/* Selected place preview or quick list */}
      {selectedPlace ? (
        <div className="flex items-center justify-between gap-3 p-3 rounded-xl bg-rose-50/70 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/60">
          <div className="flex items-center gap-3 min-w-0">
            <img
              src={selectedPlace.coverImage}
              alt={selectedPlace.name}
              className="w-11 h-11 rounded-lg object-cover shrink-0 bg-slate-200 dark:bg-slate-700"
            />
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900 dark:text-white truncate">
                <CheckCircle2 className="w-3.5 h-3.5 text-brand-600 dark:text-rose-400 shrink-0" />
                <span className="truncate">{selectedPlace.name}</span>
              </div>
              <div className="text-[11px] text-slate-600 dark:text-slate-300 truncate mt-0.5">
                {selectedPlace.address}
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onSelectPlace('')}
            className="min-h-[36px] px-2.5 rounded-lg text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-800 shrink-0 transition"
          >
            Đổi quán
          </button>
        </div>
      ) : (
        <div className="flex gap-2 overflow-x-auto pb-1">
          {mappablePlaces.slice(0, 8).map((p) => (
            <button
              key={p._id}
              type="button"
              onClick={() => onSelectPlace(p._id)}
              className={cn(
                'shrink-0 min-h-[40px] px-3 py-1.5 rounded-xl border text-left flex items-center gap-2 transition',
                'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:border-brand-500 hover:bg-rose-50/40 dark:hover:bg-rose-950/20'
              )}
            >
              <MapPin className="w-3.5 h-3.5 text-brand-600 dark:text-rose-400 shrink-0" />
              <span className="text-xs font-semibold text-slate-800 dark:text-slate-100 max-w-[160px] truncate">
                {p.name}
              </span>
              {(p.averageRatings?.overall ?? 0) > 0 && (
                <span className="inline-flex items-center gap-0.5 text-[11px] font-bold text-amber-700 dark:text-amber-400 tabular-nums">
                  <Star className="w-3 h-3 fill-amber-500 text-amber-500" />
                  {(p.averageRatings?.overall ?? 0).toFixed(1)}
                </span>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
