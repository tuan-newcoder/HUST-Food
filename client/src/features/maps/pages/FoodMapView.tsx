import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Loader2, Search } from 'lucide-react';
import { toast } from '@/components/feedback/Toast';
import { placeService } from '@/services/placeService';
import { bookmarkService } from '@/services/bookmarkService';
import { getApiErrorMessage, isNetworkError } from '@/services/axiosClient';
import { useAuthStore } from '@/stores/useAuthStore';
import { usePlaceStore } from '@/features/places/usePlaceStore';
import { Place } from '@/types/place.types';
import { isObjectId } from '@/utils/isObjectId';
import { MapCanvas } from '../components/MapCanvas';
import { MapFloatingTopBar } from '../components/MapFloatingTopBar';
import { MapLegend } from '../components/MapLegend';
import { MapControls } from '../components/MapControls';
import { MapPlaceCard } from '../components/MapPlaceCard';
import { MapDirectionsPanel } from '../components/MapDirectionsPanel';
import { HUST_COORDINATES, MOCK_MAP_PLACES } from '../mockPlaces';
import {
  computeHaversineMeters,
  fetchMapDirections,
  MapRouteResult,
  TravelMode,
} from '../services/routingService';
import { MapPlace, MapTileLayerType, PlaceCategory } from '../types';

interface FoodMapViewProps {
  onNavigatePlaceDetail?: (placeId: string) => void;
  onRequireAuth?: () => void;
}

const DEFAULT_RATINGS = { taste: 0, price: 0, hygiene: 0, service: 0, overall: 0 };

const toMapPlace = (p: Place, origin?: [number, number]): MapPlace => {
  const coordinates = p.location?.coordinates || [
    HUST_COORDINATES[1],
    HUST_COORDINATES[0],
  ];
  const distanceMeters =
    p.distanceMeters ??
    (origin ? computeHaversineMeters(origin, [coordinates[1], coordinates[0]]) : undefined);
  return {
    _id: p._id,
    name: p.name,
    category: p.category,
    address: p.address,
    coverImage: p.coverImage,
    priceRange: p.priceRange,
    openingHours: p.openingHours || { open: '08:00', close: '22:00' },
    menu: p.menu,
    averageRatings: p.averageRatings || DEFAULT_RATINGS,
    totalReviews: p.totalReviews ?? 0,
    bookmarksCount: p.bookmarksCount,
    location: { type: 'Point', coordinates },
    distanceMeters,
    isBookmarked: p.isBookmarked,
  };
};

export const FoodMapView: React.FC<FoodMapViewProps> = ({
  onNavigatePlaceDetail = () => {},
  onRequireAuth,
}) => {
  const [searchParams, setSearchParams] = useSearchParams();
  const targetPlaceIdParam = searchParams.get('placeId');
  const autoDirectionsParam = searchParams.get('directions') === '1';

  const { isDemoMode, isAuthenticated } = useAuthStore();
  const { toggleBookmark: toggleMockBookmark, places: mockStorePlaces } = usePlaceStore();

  // Map settings state
  const [userLocation, setUserLocation] = useState<[number, number]>(HUST_COORDINATES);
  const [tileLayer, setTileLayer] = useState<MapTileLayerType>('warm');
  const [selectedPlace, setSelectedPlace] = useState<MapPlace | null>(
    isDemoMode ? MOCK_MAP_PLACES[0] : null
  );

  // Viewport action triggers
  const [triggerRecenter, setTriggerRecenter] = useState(0);
  const [triggerZoomIn, setTriggerZoomIn] = useState(0);
  const [triggerZoomOut, setTriggerZoomOut] = useState(0);

  // Filters state
  const [searchQuery, setSearchQuery] = useState('');
  const [radiusMeters, setRadiusMeters] = useState(1500);
  const [selectedCategory, setSelectedCategory] = useState<'ALL' | PlaceCategory>('ALL');
  const [maxPrice, setMaxPrice] = useState<number | undefined>(undefined);
  const [minRating, setMinRating] = useState<number | undefined>(undefined);

  // Live API data state
  const [nearbyPlaces, setNearbyPlaces] = useState<MapPlace[]>(
    isDemoMode ? MOCK_MAP_PLACES : []
  );
  const [usingMockData, setUsingMockData] = useState(isDemoMode);
  const [isLoading, setIsLoading] = useState(!isDemoMode);

  // In-web Directions state
  const [travelMode, setTravelMode] = useState<TravelMode>('walking');
  const [activeRoute, setActiveRoute] = useState<MapRouteResult | null>(null);
  const [routeTargetPlace, setRouteTargetPlace] = useState<MapPlace | null>(null);
  const [isLoadingRoute, setIsLoadingRoute] = useState(false);
  const handledParamRef = useRef<string | null>(null);

  const runDirections = useCallback(
    async (place: MapPlace, mode: TravelMode, origin: [number, number]) => {
      const [lng, lat] = place.location.coordinates;
      setIsLoadingRoute(true);
      setRouteTargetPlace(place);
      const result = await fetchMapDirections(origin, [lat, lng], mode, place.name);
      setActiveRoute(result);
      setIsLoadingRoute(false);
    },
    []
  );

  const handleGetDirections = useCallback(
    (place: MapPlace) => {
      runDirections(place, travelMode, userLocation);
    },
    [runDirections, travelMode, userLocation]
  );

  const handleChangeTravelMode = (mode: TravelMode) => {
    setTravelMode(mode);
    if (routeTargetPlace) {
      runDirections(routeTargetPlace, mode, userLocation);
    }
  };

  const handleClearDirections = () => {
    setActiveRoute(null);
    setRouteTargetPlace(null);
  };

  const handleRefreshGPS = () => {
    if (!navigator.geolocation) {
      toast.warning('Trình duyệt không hỗ trợ định vị GPS');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const nextCoords: [number, number] = [pos.coords.latitude, pos.coords.longitude];
        setUserLocation(nextCoords);
        toast.success('Đã cập nhật vị trí GPS của bạn');
        if (routeTargetPlace) {
          runDirections(routeTargetPlace, travelMode, nextCoords);
        }
      },
      () => {
        toast.warning('Không thể lấy GPS, đang dùng vị trí cổng Parabol HUST');
      },
      { timeout: 6000 }
    );
  };

  // Xin vị trí GPS thực tế khi vào bản đồ (nếu người dùng không cấp quyền giữ mặc định Bách Khoa)
  useEffect(() => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const coords: [number, number] = [pos.coords.latitude, pos.coords.longitude];
        const distToHust = Math.hypot(
          coords[0] - HUST_COORDINATES[0],
          coords[1] - HUST_COORDINATES[1]
        );
        if (distToHust < 0.25) {
          setUserLocation(coords);
        }
      },
      () => {
        // Giữ nguyên tọa độ mặc định Đại học Bách Khoa Hà Nội
      },
      { timeout: 5000 }
    );
  }, []);

  // Gọi API $geoNear khi thay đổi tâm, bán kính hoặc bộ lọc
  useEffect(() => {
    if (isDemoMode) {
      setUsingMockData(true);
      setNearbyPlaces(MOCK_MAP_PLACES);
      setIsLoading(false);
      return;
    }

    let cancelled = false;
    setIsLoading(true);

    placeService
      .getNearbyPlaces({
        lat: userLocation[0],
        lng: userLocation[1],
        radius: radiusMeters,
        category: selectedCategory,
        maxPrice,
        minRating,
        limit: 50,
      })
      .then((res) => {
        if (cancelled) return;
        const mapped = (res.data || []).map((p) => toMapPlace(p, userLocation));
        setUsingMockData(false);
        setNearbyPlaces(mapped);
        if (!targetPlaceIdParam) {
          setSelectedPlace((prev) => {
            if (prev && mapped.some((p) => p._id === prev._id)) {
              return mapped.find((p) => p._id === prev._id) || null;
            }
            return mapped[0] || null;
          });
        }
      })
      .catch((error) => {
        if (cancelled) return;
        if (isNetworkError(error)) {
          setUsingMockData(true);
          setNearbyPlaces(MOCK_MAP_PLACES);
        } else {
          toast.error(getApiErrorMessage(error, 'Không thể quét quán ăn quanh vị trí này'));
        }
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [
    isDemoMode,
    userLocation,
    radiusMeters,
    selectedCategory,
    maxPrice,
    minRating,
    targetPlaceIdParam,
  ]);

  // Hỗ trợ deep-link /map?placeId=...&directions=1 từ Chi tiết quán ăn
  useEffect(() => {
    if (!targetPlaceIdParam) return;
    const key = `${targetPlaceIdParam}:${autoDirectionsParam}`;
    if (handledParamRef.current === key) return;

    const existing = nearbyPlaces.find((p) => p._id === targetPlaceIdParam);
    if (existing) {
      handledParamRef.current = key;
      setSelectedPlace(existing);
      if (autoDirectionsParam) {
        runDirections(existing, travelMode, userLocation);
      }
      setSearchParams({}, { replace: true });
      return;
    }

    if (isDemoMode || !isObjectId(targetPlaceIdParam)) {
      const mockMatch = [...MOCK_MAP_PLACES, ...mockStorePlaces.map((p) => toMapPlace(p, userLocation))].find(
        (p) => p._id === targetPlaceIdParam
      );
      if (mockMatch) {
        handledParamRef.current = key;
        setNearbyPlaces((prev) =>
          prev.some((p) => p._id === mockMatch._id) ? prev : [mockMatch, ...prev]
        );
        setSelectedPlace(mockMatch);
        if (autoDirectionsParam) {
          runDirections(mockMatch, travelMode, userLocation);
        }
        setSearchParams({}, { replace: true });
      }
      return;
    }

    let cancelled = false;
    placeService
      .getPlaceById(targetPlaceIdParam)
      .then((res) => {
        if (cancelled || !res.data?.place) return;
        handledParamRef.current = key;
        const mapped = toMapPlace(res.data.place, userLocation);
        setNearbyPlaces((prev) =>
          prev.some((p) => p._id === mapped._id) ? prev : [mapped, ...prev]
        );
        setSelectedPlace(mapped);
        if (autoDirectionsParam) {
          runDirections(mapped, travelMode, userLocation);
        }
        setSearchParams({}, { replace: true });
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [
    targetPlaceIdParam,
    autoDirectionsParam,
    nearbyPlaces,
    isDemoMode,
    mockStorePlaces,
    runDirections,
    travelMode,
    userLocation,
    setSearchParams,
  ]);

  // Filtered places (áp dụng tìm kiếm từ khóa + fallback lọc cục bộ khi Demo/Offline)
  const filteredPlaces = useMemo(() => {
    return nearbyPlaces.filter((place) => {
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchName = place.name.toLowerCase().includes(q);
        const matchAddress = place.address.toLowerCase().includes(q);
        if (!matchName && !matchAddress) return false;
      }

      if (usingMockData) {
        if (selectedCategory !== 'ALL' && place.category !== selectedCategory) {
          return false;
        }
        if (maxPrice && place.priceRange.min > maxPrice) {
          return false;
        }
        if (minRating && place.averageRatings.overall < minRating) {
          return false;
        }
        if (place.distanceMeters && place.distanceMeters > radiusMeters) {
          return false;
        }
      }

      return true;
    });
  }, [
    nearbyPlaces,
    usingMockData,
    searchQuery,
    selectedCategory,
    maxPrice,
    minRating,
    radiusMeters,
  ]);

  const handleToggleBookmark = async (placeId: string) => {
    if (!isAuthenticated) {
      toast.warning('Vui lòng đăng nhập để lưu quán vào Bookmarks', 'Yêu cầu đăng nhập');
      onRequireAuth?.();
      return;
    }

    if (usingMockData || !isObjectId(placeId)) {
      const saved = toggleMockBookmark(placeId);
      setNearbyPlaces((prev) =>
        prev.map((p) => (p._id === placeId ? { ...p, isBookmarked: saved } : p))
      );
      setSelectedPlace((prev) =>
        prev && prev._id === placeId ? { ...prev, isBookmarked: saved } : prev
      );
      toast.success(saved ? 'Đã lưu quán vào Bookmarks' : 'Đã bỏ lưu quán');
      return;
    }

    const current = nearbyPlaces.find((p) => p._id === placeId);
    const prevSaved = Boolean(current?.isBookmarked);
    setNearbyPlaces((prev) =>
      prev.map((p) => (p._id === placeId ? { ...p, isBookmarked: !prevSaved } : p))
    );
    setSelectedPlace((prev) =>
      prev && prev._id === placeId ? { ...prev, isBookmarked: !prevSaved } : prev
    );

    try {
      const res = await bookmarkService.toggleBookmark({
        targetType: 'PLACE',
        targetId: placeId,
      });
      if (res.data) {
        const nextSaved = res.data.isBookmarked;
        setNearbyPlaces((prev) =>
          prev.map((p) => (p._id === placeId ? { ...p, isBookmarked: nextSaved } : p))
        );
        setSelectedPlace((prev) =>
          prev && prev._id === placeId ? { ...prev, isBookmarked: nextSaved } : prev
        );
        toast.success(nextSaved ? 'Đã lưu quán vào Bookmarks' : 'Đã bỏ lưu quán');
      }
    } catch (error) {
      setNearbyPlaces((prev) =>
        prev.map((p) => (p._id === placeId ? { ...p, isBookmarked: prevSaved } : p))
      );
      setSelectedPlace((prev) =>
        prev && prev._id === placeId ? { ...prev, isBookmarked: prevSaved } : prev
      );
      toast.error(getApiErrorMessage(error, 'Không thể cập nhật lưu quán'));
    }
  };

  return (
    <div className="relative isolate z-0 w-full h-[calc(100vh-82px)] overflow-hidden bg-slate-100 dark:bg-slate-900 select-none">
      {/* 1. Real Leaflet OpenStreetMap Canvas */}
      <MapCanvas
        center={userLocation}
        userLocation={userLocation}
        places={filteredPlaces}
        selectedPlace={selectedPlace}
        onSelectPlace={(place) => {
          setSelectedPlace(place);
          if (routeTargetPlace && routeTargetPlace._id !== place._id) {
            handleClearDirections();
          }
        }}
        radiusMeters={radiusMeters}
        tileLayer={tileLayer}
        zoomLevel={16}
        triggerRecenter={triggerRecenter}
        triggerZoomIn={triggerZoomIn}
        triggerZoomOut={triggerZoomOut}
        route={activeRoute}
      />

      {/* 2. Top Floating Filter & Search Bar */}
      <MapFloatingTopBar
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        radiusMeters={radiusMeters}
        onRadiusChange={(r) => {
          setRadiusMeters(r);
          if (selectedPlace?.distanceMeters && selectedPlace.distanceMeters > r) {
            setSelectedPlace(null);
            handleClearDirections();
          }
        }}
        selectedCategory={selectedCategory}
        onCategoryChange={setSelectedCategory}
        maxPrice={maxPrice}
        onMaxPriceToggle={() => setMaxPrice((prev) => (prev ? undefined : 50000))}
        minRating={minRating}
        onMinRatingToggle={() => setMinRating((prev) => (prev ? undefined : 4.7))}
      />

      {/* 3. In-web Directions Panel */}
      {activeRoute && routeTargetPlace && (
        <MapDirectionsPanel
          place={routeTargetPlace}
          route={activeRoute}
          userLocation={userLocation}
          isLoading={isLoadingRoute}
          onChangeMode={handleChangeTravelMode}
          onRefreshLocation={handleRefreshGPS}
          onClose={handleClearDirections}
        />
      )}

      {/* 4. Bottom Center Legend Pill */}
      <MapLegend
        selectedCategory={selectedCategory}
        onSelectCategory={setSelectedCategory}
      />

      {/* 5. Right Tool Controls & Compass */}
      <MapControls
        onZoomIn={() => setTriggerZoomIn((prev) => prev + 1)}
        onZoomOut={() => setTriggerZoomOut((prev) => prev + 1)}
        onRecenter={() => {
          setTriggerRecenter((prev) => prev + 1);
          setSelectedPlace(null);
          handleClearDirections();
        }}
        currentLayer={tileLayer}
        onChangeLayer={setTileLayer}
      />

      {/* 6. Selected Place Details Card (Bottom-Left popup) */}
      {selectedPlace && (
        <MapPlaceCard
          place={selectedPlace}
          onClose={() => {
            setSelectedPlace(null);
            handleClearDirections();
          }}
          onNavigateDetail={onNavigatePlaceDetail}
          onToggleBookmark={handleToggleBookmark}
          onGetDirections={handleGetDirections}
          isLoadingDirections={isLoadingRoute}
          hasActiveDirections={Boolean(activeRoute && routeTargetPlace?._id === selectedPlace._id)}
        />
      )}

      {/* 7. Loading or Empty State Pill */}
      {isLoading ? (
        <div className="absolute top-28 left-1/2 -translate-x-1/2 z-[500] px-4 py-2 rounded-xl bg-slate-900/85 backdrop-blur-md text-white text-xs font-semibold shadow-lg flex items-center gap-2">
          <Loader2 className="w-4 h-4 animate-spin text-rose-400" />
          <span>Đang quét quán ăn quanh bán kính {radiusMeters}m...</span>
        </div>
      ) : (
        filteredPlaces.length === 0 && (
          <div className="absolute top-28 left-1/2 -translate-x-1/2 z-[500] px-4 py-2 rounded-xl bg-slate-900/85 backdrop-blur-md text-white text-xs font-semibold shadow-lg flex items-center gap-2">
            <Search className="w-4 h-4 text-rose-400 shrink-0" />
            <span>
              Không tìm thấy quán ăn nào trong bán kính {radiusMeters}m. Hãy thử tăng bán kính!
            </span>
          </div>
        )
      )}
    </div>
  );
};
