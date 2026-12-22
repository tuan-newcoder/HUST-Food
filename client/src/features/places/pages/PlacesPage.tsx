import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { MapPin, Plus, Search } from 'lucide-react';
import { Button } from '@/components/common/Button';
import { EmptyState } from '@/components/feedback/EmptyState';
import { ErrorState } from '@/components/feedback/ErrorState';
import { Skeleton } from '@/components/feedback/Skeleton';
import { toast } from '@/components/feedback/Toast';
import { useAuthStore } from '@/stores/useAuthStore';
import { useDebounce } from '@/hooks/useDebounce';
import { placeService } from '@/services/placeService';
import { bookmarkService } from '@/services/bookmarkService';
import { getApiErrorMessage, isNetworkError } from '@/services/axiosClient';
import { Place, PlaceCategory } from '@/types/place.types';
import { cn } from '@/utils/cn';
import { isObjectId } from '@/utils/isObjectId';
import { assertAuthenticated } from '@/utils/guestGuard';
import { PlaceCard } from '../components/PlaceCard';
import { usePlaceStore } from '../usePlaceStore';
import { CATEGORY_LABELS, isOpenNow } from '../placeUtils';

interface PlacesPageProps {
  onSelectPlace: (placeId: string) => void;
  onAddPlace: () => void;
  onRequireAuth?: () => void;
}

type SortKey = 'rating' | 'reviews' | 'newest';
type QuickFilter = 'ALL' | 'OPEN' | 'CHEAP' | 'TOP';
type AreaFilter = 'ALL' | 'BACH_KHOA' | 'HAI_BA_TRUNG' | 'HOAN_KIEM' | 'DONG_DA';

const PAGE_SIZE = 12;

const AREA_FILTERS: { id: AreaFilter; label: string; keywords: string[] }[] = [
  { id: 'ALL', label: 'Tất cả khu vực', keywords: [] },
  {
    id: 'BACH_KHOA',
    label: 'Quanh Bách Khoa',
    keywords: ['bách khoa', 'tạ quang bửu', 'trần đại nghĩa', 'lê thanh nghị', 'ngõ tự do', 'bạch mai', 'đại cồ việt'],
  },
  { id: 'HAI_BA_TRUNG', label: 'Q. Hai Bà Trưng', keywords: ['hai bà trưng'] },
  { id: 'HOAN_KIEM', label: 'Q. Hoàn Kiếm', keywords: ['hoàn kiếm'] },
  { id: 'DONG_DA', label: 'Q. Đống Đa', keywords: ['đống đa'] },
];

const QUICK_FILTERS: { id: QuickFilter; label: string }[] = [
  { id: 'ALL', label: 'Tất cả' },
  { id: 'OPEN', label: 'Đang mở cửa' },
  { id: 'CHEAP', label: 'Dưới 40.000đ' },
  { id: 'TOP', label: '4.5★ trở lên' },
];

const selectClass =
  'h-11 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-brand-600';

const PlaceCardSkeleton: React.FC = () => (
  <div className="bg-white dark:bg-[#151D2C] border border-slate-200/80 dark:border-slate-800 rounded-2xl overflow-hidden flex flex-col">
    <Skeleton className="aspect-video w-full rounded-none" />
    <div className="p-4 flex flex-col gap-2.5">
      <Skeleton className="h-3 w-24 rounded-md" />
      <Skeleton className="h-5 w-4/5 rounded-lg" />
      <Skeleton className="h-3.5 w-3/4 rounded-md" />
      <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex justify-between">
        <Skeleton className="h-4 w-20 rounded-md" />
        <Skeleton className="h-4 w-24 rounded-md" />
      </div>
    </div>
  </div>
);

export const PlacesPage: React.FC<PlacesPageProps> = ({
  onSelectPlace,
  onAddPlace,
  onRequireAuth,
}) => {
  const { places: mockPlaces, toggleBookmark: toggleMockBookmark } = usePlaceStore();
  const { isAuthenticated, isDemoMode } = useAuthStore();
  const [searchParams, setSearchParams] = useSearchParams();

  const [query, setQuery] = useState(() => searchParams.get('q') || '');
  const debouncedQuery = useDebounce(query.trim(), 350);

  const [category, setCategory] = useState<'ALL' | PlaceCategory>(
    () => (searchParams.get('cat') as 'ALL' | PlaceCategory) || 'ALL'
  );
  const [area, setArea] = useState<AreaFilter>(
    () => (searchParams.get('area') as AreaFilter) || 'ALL'
  );
  const [sortBy, setSortBy] = useState<SortKey>(
    () => (searchParams.get('sort') as SortKey) || 'rating'
  );
  const [minPrice, setMinPrice] = useState(() => searchParams.get('min') || '');
  const [maxPrice, setMaxPrice] = useState(() => searchParams.get('max') || '');
  const [quick, setQuick] = useState<QuickFilter>(
    () => (searchParams.get('quick') as QuickFilter) || 'ALL'
  );

  // Đồng bộ bộ lọc lên URL query params để giữ nguyên trạng thái khi quay lại từ trang chi tiết
  useEffect(() => {
    const next = new URLSearchParams();
    if (query.trim()) next.set('q', query.trim());
    if (category !== 'ALL') next.set('cat', category);
    if (area !== 'ALL') next.set('area', area);
    if (sortBy !== 'rating') next.set('sort', sortBy);
    if (minPrice.trim()) next.set('min', minPrice.trim());
    if (maxPrice.trim()) next.set('max', maxPrice.trim());
    if (quick !== 'ALL') next.set('quick', quick);
    setSearchParams(next, { replace: true });
  }, [query, category, area, sortBy, minPrice, maxPrice, quick, setSearchParams]);

  const [apiPlaces, setApiPlaces] = useState<Place[]>([]);
  const [usingMockData, setUsingMockData] = useState(isDemoMode);
  const [isLoading, setIsLoading] = useState(!isDemoMode);
  const [hasError, setHasError] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [mockVisible, setMockVisible] = useState(8);
  const [reloadTick, setReloadTick] = useState(0);

  const numericMaxPrice = Number(maxPrice.replace(/\D/g, '')) || 0;
  const effectiveApiMaxPrice = useMemo(() => {
    if (quick === 'CHEAP' && numericMaxPrice > 0) return Math.min(40000, numericMaxPrice);
    if (quick === 'CHEAP') return 40000;
    return numericMaxPrice > 0 ? numericMaxPrice : undefined;
  }, [quick, numericMaxPrice]);

  useEffect(() => {
    if (isDemoMode) {
      setUsingMockData(true);
      setIsLoading(false);
      setHasError(false);
      setErrorMessage('');
      return;
    }

    let cancelled = false;
    setIsLoading(true);
    setHasError(false);
    setErrorMessage('');

    placeService
      .getPlaces({
        q: debouncedQuery || undefined,
        category,
        maxPrice: effectiveApiMaxPrice,
        minRating: quick === 'TOP' ? 4.5 : undefined,
        sortBy,
        limit: PAGE_SIZE,
      })
      .then((res) => {
        if (cancelled) return;
        setUsingMockData(false);
        setApiPlaces(res.data || []);
        setNextCursor(res.meta?.nextCursor || null);
        setHasMore(Boolean(res.meta?.hasMore));
      })
      .catch((error) => {
        if (cancelled) return;
        if (isNetworkError(error)) {
          setUsingMockData(true);
          setHasMore(false);
        } else {
          setUsingMockData(false);
          setHasError(true);
          setErrorMessage(getApiErrorMessage(error, 'Không thể tải danh sách quán ăn'));
        }
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [isDemoMode, debouncedQuery, category, sortBy, effectiveApiMaxPrice, quick, reloadTick]);

  const filtered = useMemo(() => {
    const min = Number(minPrice.replace(/\D/g, '')) || 0;
    const max = Number(maxPrice.replace(/\D/g, '')) || Infinity;
    const areaKeywords = AREA_FILTERS.find((a) => a.id === area)?.keywords || [];

    const matchArea = (address: string) => {
      if (areaKeywords.length === 0) return true;
      const lower = address.toLowerCase();
      return areaKeywords.some((kw) => lower.includes(kw));
    };

    if (!usingMockData) {
      return apiPlaces.filter((p) => {
        if (p.priceRange.max < min || p.priceRange.min > max) return false;
        if (quick === 'OPEN' && !isOpenNow(p.openingHours)) return false;
        if (!matchArea(p.address)) return false;
        return true;
      });
    }

    const q = query.trim().toLowerCase();
    const list = mockPlaces.filter((p) => {
      if (q) {
        const inMenu = p.menu?.some((m) => m.name.toLowerCase().includes(q));
        if (
          !p.name.toLowerCase().includes(q) &&
          !p.address.toLowerCase().includes(q) &&
          !inMenu
        ) {
          return false;
        }
      }
      if (category !== 'ALL' && p.category !== category) return false;
      if (!matchArea(p.address)) return false;
      if (p.priceRange.max < min || p.priceRange.min > max) return false;
      if (quick === 'OPEN' && !isOpenNow(p.openingHours)) return false;
      if (quick === 'CHEAP' && p.priceRange.min >= 40000) return false;
      if (quick === 'TOP' && (p.averageRatings?.overall ?? 0) < 4.5) return false;
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'reviews') return (b.totalReviews ?? 0) - (a.totalReviews ?? 0);
      if (sortBy === 'newest') {
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      }
      return (b.averageRatings?.overall ?? 0) - (a.averageRatings?.overall ?? 0);
    });
  }, [
    usingMockData,
    apiPlaces,
    mockPlaces,
    query,
    category,
    area,
    sortBy,
    minPrice,
    maxPrice,
    quick,
  ]);

  const handleLoadMore = async () => {
    if (usingMockData) {
      setMockVisible((v) => v + 8);
      return;
    }
    if (!nextCursor || isLoadingMore) return;

    setIsLoadingMore(true);
    try {
      const res = await placeService.getPlaces({
        q: debouncedQuery || undefined,
        category,
        maxPrice: effectiveApiMaxPrice,
        minRating: quick === 'TOP' ? 4.5 : undefined,
        sortBy,
        cursor: nextCursor,
        limit: PAGE_SIZE,
      });
      const incoming = res.data || [];
      setApiPlaces((prev) => {
        const ids = new Set(prev.map((p) => p._id));
        return [...prev, ...incoming.filter((p) => !ids.has(p._id))];
      });
      setNextCursor(res.meta?.nextCursor || null);
      setHasMore(Boolean(res.meta?.hasMore));
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Không thể tải thêm quán ăn'));
    } finally {
      setIsLoadingMore(false);
    }
  };

  const handleBookmark = async (placeId: string) => {
    if (!assertAuthenticated()) return;

    if (usingMockData || !isObjectId(placeId)) {
      const saved = toggleMockBookmark(placeId);
      toast.success(saved ? 'Đã lưu quán vào Bookmarks' : 'Đã bỏ lưu quán');
      return;
    }

    const target = apiPlaces.find((p) => p._id === placeId);
    const prevBookmarked = Boolean(target?.isBookmarked);
    setApiPlaces((prev) =>
      prev.map((p) =>
        p._id === placeId
          ? {
              ...p,
              isBookmarked: !prevBookmarked,
              bookmarksCount: Math.max((p.bookmarksCount ?? 0) + (!prevBookmarked ? 1 : -1), 0),
            }
          : p
      )
    );

    try {
      const res = await bookmarkService.toggleBookmark({
        targetType: 'PLACE',
        targetId: placeId,
      });
      if (res.data) {
        setApiPlaces((prev) =>
          prev.map((p) =>
            p._id === placeId ? { ...p, isBookmarked: res.data!.isBookmarked } : p
          )
        );
        toast.success(
          res.data.isBookmarked ? 'Đã lưu quán vào Bookmarks' : 'Đã bỏ lưu quán'
        );
      }
    } catch (error) {
      setApiPlaces((prev) =>
        prev.map((p) =>
          p._id === placeId
            ? {
                ...p,
                isBookmarked: prevBookmarked,
                bookmarksCount: Math.max((p.bookmarksCount ?? 0) + (prevBookmarked ? 1 : -1), 0),
              }
            : p
        )
      );
      toast.error(getApiErrorMessage(error, 'Không thể cập nhật trạng thái lưu quán'));
    }
  };

  const resetFilters = () => {
    setQuery('');
    setCategory('ALL');
    setArea('ALL');
    setMinPrice('');
    setMaxPrice('');
    setQuick('ALL');
  };

  const displayedPlaces = usingMockData ? filtered.slice(0, mockVisible) : filtered;
  const showLoadMore = usingMockData ? mockVisible < filtered.length : hasMore;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Khám phá quán ăn
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Danh bạ quán xá quanh Bách Khoa &amp; các quận trung tâm Hà Nội.
          </p>
        </div>
        <Button onClick={onAddPlace} leftIcon={<Plus className="w-4 h-4" />}>
          Đóng góp quán mới
        </Button>
      </div>

      {/* Bộ lọc */}
      <section
        aria-label="Bộ lọc quán ăn"
        className="bg-white dark:bg-[#151D2C] border border-slate-200/80 dark:border-slate-800 rounded-2xl p-4 grid gap-3 grid-cols-1 sm:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr_1fr_1.2fr]"
      >
        <label className="flex flex-col gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-400">
          Tìm kiếm
          <span className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setMockVisible(8);
              }}
              placeholder="Tên quán, địa chỉ, món ăn…"
              className={cn(selectClass, 'w-full pl-9')}
            />
          </span>
        </label>
        <label className="flex flex-col gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-400">
          Danh mục
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as 'ALL' | PlaceCategory)}
            className={selectClass}
          >
            <option value="ALL">Tất cả danh mục</option>
            {(['RESTAURANT', 'CAFE', 'STREET_FOOD', 'BAKERY', 'OTHER'] as PlaceCategory[]).map(
              (c) => (
                <option key={c} value={c}>
                  {CATEGORY_LABELS[c]}
                </option>
              )
            )}
          </select>
        </label>
        <label className="flex flex-col gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-400">
          <span className="inline-flex items-center gap-1">
            <MapPin className="w-3.5 h-3.5 text-brand-600 dark:text-rose-400" /> Khu vực
          </span>
          <select
            value={area}
            onChange={(e) => setArea(e.target.value as AreaFilter)}
            className={selectClass}
          >
            {AREA_FILTERS.map((a) => (
              <option key={a.id} value={a.id}>
                {a.label}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-400">
          Sắp xếp
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortKey)}
            className={selectClass}
          >
            <option value="rating">Điểm đánh giá cao nhất</option>
            <option value="reviews">Nhiều lượt review nhất</option>
            <option value="newest">Mới đóng góp gần đây</option>
          </select>
        </label>
        <fieldset className="flex flex-col gap-1.5">
          <legend className="text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1.5">
            Khoảng giá (đ)
          </legend>
          <div className="flex items-center gap-2">
            <input
              inputMode="numeric"
              aria-label="Giá tối thiểu"
              value={minPrice}
              onChange={(e) => setMinPrice(e.target.value)}
              placeholder="Từ 15.000"
              className={cn(selectClass, 'w-full min-w-0')}
            />
            <span className="text-slate-400">–</span>
            <input
              inputMode="numeric"
              aria-label="Giá tối đa"
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
              placeholder="Đến 70.000"
              className={cn(selectClass, 'w-full min-w-0')}
            />
          </div>
        </fieldset>
      </section>

      <div className="flex flex-wrap items-center gap-2">
        {QUICK_FILTERS.map((f) => (
          <button
            key={f.id}
            type="button"
            onClick={() => setQuick(f.id)}
            aria-pressed={quick === f.id}
            className={cn(
              'min-h-[36px] px-3.5 rounded-full text-xs font-semibold border transition',
              quick === f.id
                ? 'bg-slate-900 text-white border-slate-900 dark:bg-white dark:text-slate-900 dark:border-white'
                : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-300 dark:border-slate-700 hover:border-slate-400'
            )}
          >
            {f.label}
          </button>
        ))}
        <span className="ml-auto text-sm text-slate-500 dark:text-slate-400">
          Tìm thấy <b className="text-slate-900 dark:text-white tabular-nums">{filtered.length}</b> quán
        </span>
      </div>

      {isLoading ? (
        <div className="grid gap-5 grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
            <PlaceCardSkeleton key={n} />
          ))}
        </div>
      ) : hasError ? (
        <ErrorState
          title="Không thể tải danh sách quán ăn"
          message={errorMessage}
          onRetry={() => setReloadTick((prev) => prev + 1)}
        />
      ) : displayedPlaces.length === 0 ? (
        <EmptyState
          icon="search"
          title="Không tìm thấy quán phù hợp"
          description="Thử bỏ bớt bộ lọc hoặc tìm với từ khóa khác."
          actionLabel="Xóa bộ lọc"
          onAction={resetFilters}
        />
      ) : (
        <div className="grid gap-5 grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
          {displayedPlaces.map((p) => (
            <PlaceCard
              key={p._id}
              place={p}
              onSelect={onSelectPlace}
              onToggleBookmark={handleBookmark}
            />
          ))}
        </div>
      )}

      {showLoadMore && !isLoading && !hasError && (
        <div className="flex justify-center pb-4">
          <Button variant="outline" onClick={handleLoadMore} isLoading={isLoadingMore}>
            Tải thêm quán ăn
          </Button>
        </div>
      )}
    </div>
  );
};
