import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Bookmark,
  Clock,
  FileText,
  Heart,
  MapPin,
  MessageCircle,
  Navigation,
  Pencil,
  Share2,
  Star,
  Trash2,
} from 'lucide-react';
import { Avatar } from '@/components/common/Avatar';
import { Button } from '@/components/common/Button';
import { Modal } from '@/components/common/Modal';
import { EmptyState } from '@/components/feedback/EmptyState';
import { ErrorState } from '@/components/feedback/ErrorState';
import { Skeleton } from '@/components/feedback/Skeleton';
import { toast } from '@/components/feedback/Toast';
import { useAuthStore } from '@/stores/useAuthStore';
import { placeService } from '@/services/placeService';
import { postService } from '@/services/postService';
import { reviewService } from '@/services/reviewService';
import { bookmarkService } from '@/services/bookmarkService';
import { getApiErrorMessage, isNetworkError } from '@/services/axiosClient';
import { Place } from '@/types/place.types';
import { Post } from '@/types/post.types';
import { Review, ReviewPayload } from '@/types/review.types';
import { cn } from '@/utils/cn';
import { formatTimeAgo } from '@/utils/formatDate';
import { isObjectId } from '@/utils/isObjectId';
import { requireLoginToast } from '@/utils/guestGuard';
import { INITIAL_POSTS } from '@/features/posts/mockPosts';
import { RatingSummary } from '@/features/reviews/components/RatingSummary';
import { ReviewCard } from '@/features/reviews/components/ReviewCard';
import { ReviewFormModal } from '@/features/reviews/components/ReviewFormModal';
import { ReportModal } from '@/features/posts/components/ReportModal';
import { PlaceMiniMap } from '../components/PlaceMiniMap';
import { usePlaceStore } from '../usePlaceStore';
import { CATEGORY_LABELS, formatPriceRange, isOpenNow } from '../placeUtils';

interface PlaceDetailPageProps {
  placeId: string;
  onBack: () => void;
  onOpenMap: (withDirections?: boolean) => void;
  onEditPlace?: (placeId: string) => void;
  onSelectPost?: (postId: string) => void;
  onRequireAuth?: () => void;
}

type StarFilter = 'ALL' | 1 | 2 | 3 | 4 | 5;
const REVIEWS_PAGE = 10;

export const PlaceDetailPage: React.FC<PlaceDetailPageProps> = ({
  placeId,
  onBack,
  onOpenMap,
  onEditPlace,
  onSelectPost,
  onRequireAuth,
}) => {
  const mockPlace = usePlaceStore((s) => s.places.find((p) => p._id === placeId));
  const mockReviews = usePlaceStore((s) => s.reviews[placeId]) ?? [];
  const { toggleBookmark, saveReview, deleteReview, deletePlace: removeMockPlace } =
    usePlaceStore();
  const { user, isAuthenticated, isDemoMode } = useAuthStore();

  const shouldUseApi = !isDemoMode && isObjectId(placeId);

  const [apiPlace, setApiPlace] = useState<Place | null>(null);
  const [apiMyReview, setApiMyReview] = useState<Review | null>(null);
  const [apiReviews, setApiReviews] = useState<Review[]>([]);
  const [apiPosts, setApiPosts] = useState<Post[]>([]);
  const [isLoadingPosts, setIsLoadingPosts] = useState(shouldUseApi);
  const [usingMockData, setUsingMockData] = useState(!shouldUseApi);
  const [isLoadingPlace, setIsLoadingPlace] = useState(shouldUseApi);
  const [isLoadingReviews, setIsLoadingReviews] = useState(shouldUseApi);
  const [notFound, setNotFound] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [reviewCursor, setReviewCursor] = useState<string | null>(null);
  const [hasMoreReviews, setHasMoreReviews] = useState(false);
  const [isLoadingMoreReviews, setIsLoadingMoreReviews] = useState(false);
  const [reloadTick, setReloadTick] = useState(0);

  const [starFilter, setStarFilter] = useState<StarFilter>('ALL');
  const [onlyPhotos, setOnlyPhotos] = useState(false);
  const [mockVisibleReviews, setMockVisibleReviews] = useState(5);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<Review | null>(null);
  const [isDeletingPlace, setIsDeletingPlace] = useState(false);
  const [isConfirmDeletePlaceOpen, setIsConfirmDeletePlaceOpen] = useState(false);
  const [reportingReview, setReportingReview] = useState<Review | null>(null);
  const [galleryIndex, setGalleryIndex] = useState<number | null>(null);

  // 1. Nạp thông tin chi tiết quán
  useEffect(() => {
    if (!shouldUseApi) {
      setUsingMockData(true);
      setIsLoadingPlace(false);
      setNotFound(false);
      setHasError(false);
      return;
    }

    let cancelled = false;
    setIsLoadingPlace(true);
    setNotFound(false);
    setHasError(false);
    setErrorMessage('');

    placeService
      .getPlaceById(placeId)
      .then((res) => {
        if (cancelled) return;
        const fetched = res.data?.place || null;
        if (!fetched) {
          setNotFound(true);
          return;
        }
        setUsingMockData(false);
        setApiPlace(fetched);
        setApiMyReview(fetched.myReview || null);
      })
      .catch((error) => {
        if (cancelled) return;
        const status = (error as { response?: { status?: number } })?.response?.status;
        if (status === 404) {
          setNotFound(true);
        } else if (isNetworkError(error)) {
          setUsingMockData(true);
        } else {
          setHasError(true);
          setErrorMessage(getApiErrorMessage(error, 'Không thể tải thông tin quán ăn'));
        }
      })
      .finally(() => {
        if (!cancelled) setIsLoadingPlace(false);
      });

    return () => {
      cancelled = true;
    };
  }, [placeId, shouldUseApi, reloadTick]);

  // 2. Nạp danh sách đánh giá theo bộ lọc sao / ảnh
  useEffect(() => {
    if (!shouldUseApi || usingMockData || notFound) {
      setIsLoadingReviews(false);
      return;
    }

    let cancelled = false;
    setIsLoadingReviews(true);

    reviewService
      .getPlaceReviews(placeId, {
        star: starFilter,
        hasImages: onlyPhotos ? true : undefined,
        limit: REVIEWS_PAGE,
      })
      .then((res) => {
        if (cancelled) return;
        setApiReviews(res.data || []);
        setReviewCursor(res.meta?.nextCursor || null);
        setHasMoreReviews(Boolean(res.meta?.hasMore));
      })
      .catch((error) => {
        if (cancelled) return;
        if (isNetworkError(error)) {
          setUsingMockData(true);
        }
      })
      .finally(() => {
        if (!cancelled) setIsLoadingReviews(false);
      });

    return () => {
      cancelled = true;
    };
  }, [placeId, shouldUseApi, usingMockData, notFound, starFilter, onlyPhotos, reloadTick]);

  // 3. Nạp các bài đăng chia sẻ về quán này
  useEffect(() => {
    if (!shouldUseApi || usingMockData || notFound) {
      setIsLoadingPosts(false);
      return;
    }

    let cancelled = false;
    setIsLoadingPosts(true);

    postService
      .getFeed({ placeId, limit: 10 })
      .then((res) => {
        if (cancelled) return;
        setApiPosts(res.data || []);
      })
      .catch(() => {
        if (!cancelled) setApiPosts([]);
      })
      .finally(() => {
        if (!cancelled) setIsLoadingPosts(false);
      });

    return () => {
      cancelled = true;
    };
  }, [placeId, shouldUseApi, usingMockData, notFound, reloadTick]);

  const place = usingMockData ? mockPlace : apiPlace;
  const reviews = usingMockData ? mockReviews : apiReviews;
  const relatedPosts = useMemo(() => {
    if (!usingMockData) return apiPosts;
    return INITIAL_POSTS.filter(
      (p) => p.place?._id === placeId || p.placeId === placeId
    );
  }, [usingMockData, apiPosts, placeId]);

  const myReview = useMemo(() => {
    if (!usingMockData) return apiMyReview;
    return user ? mockReviews.find((r) => r.author._id === user._id) ?? null : null;
  }, [usingMockData, apiMyReview, mockReviews, user]);

  const filteredReviews = useMemo(() => {
    if (!usingMockData) return apiReviews;
    return mockReviews.filter((r) => {
      if (starFilter !== 'ALL' && Math.round(r.ratings.overall) !== starFilter) return false;
      if (onlyPhotos && r.images.length === 0) return false;
      return true;
    });
  }, [usingMockData, apiReviews, mockReviews, starFilter, onlyPhotos]);

  if (isLoadingPlace) {
    return (
      <div className="flex flex-col gap-6">
        <Skeleton className="h-9 w-36 rounded-xl" />
        <Skeleton className="h-64 sm:h-80 w-full rounded-3xl" />
        <div className="space-y-3">
          <Skeleton className="h-6 w-48 rounded-lg" />
          <Skeleton className="h-9 w-2/3 rounded-xl" />
          <Skeleton className="h-5 w-1/2 rounded-lg" />
        </div>
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
          <Skeleton className="h-52 w-full rounded-2xl" />
          <Skeleton className="h-72 w-full rounded-2xl" />
        </div>
      </div>
    );
  }

  if (hasError) {
    return (
      <ErrorState
        title="Không thể tải thông tin quán ăn"
        message={errorMessage}
        onRetry={() => setReloadTick((v) => v + 1)}
      />
    );
  }

  if (notFound || !place) {
    return (
      <EmptyState
        icon="search"
        title="Không tìm thấy quán ăn"
        description="Quán có thể đã bị xóa hoặc đường dẫn không đúng."
        actionLabel="Về danh bạ quán"
        onAction={onBack}
      />
    );
  }

  const open = isOpenNow(place.openingHours);
  const gallery = place.images?.length ? place.images : [place.coverImage];
  const [lng, lat] = place.location?.coordinates ?? [105.8431, 21.0055];
  const canEditPlace = Boolean(
    user &&
      (String(place.createdBy || place.authorId || '') === user._id ||
        user.role === 'ADMIN')
  );
  const isAdmin = user?.role === 'ADMIN';

  const requireAuth = (_message: string) => {
    if (isAuthenticated && user) return true;
    requireLoginToast();
    return false;
  };

  const handleBookmark = async () => {
    if (!requireAuth('Vui lòng đăng nhập để lưu quán')) return;

    if (usingMockData || !isObjectId(place._id)) {
      toast.success(toggleBookmark(place._id) ? 'Đã lưu quán vào Bookmarks' : 'Đã bỏ lưu quán');
      return;
    }

    const prevBookmarked = Boolean(place.isBookmarked);
    setApiPlace((prev) =>
      prev
        ? {
            ...prev,
            isBookmarked: !prevBookmarked,
            bookmarksCount: Math.max((prev.bookmarksCount ?? 0) + (!prevBookmarked ? 1 : -1), 0),
          }
        : prev
    );

    try {
      const res = await bookmarkService.toggleBookmark({
        targetType: 'PLACE',
        targetId: place._id,
      });
      if (res.data) {
        setApiPlace((prev) =>
          prev ? { ...prev, isBookmarked: res.data!.isBookmarked } : prev
        );
        toast.success(
          res.data.isBookmarked ? 'Đã lưu quán vào Bookmarks' : 'Đã bỏ lưu quán'
        );
      }
    } catch (error) {
      setApiPlace((prev) =>
        prev
          ? {
              ...prev,
              isBookmarked: prevBookmarked,
              bookmarksCount: Math.max((prev.bookmarksCount ?? 0) + (prevBookmarked ? 1 : -1), 0),
            }
          : prev
      );
      toast.error(getApiErrorMessage(error, 'Không thể cập nhật trạng thái lưu quán'));
    }
  };

  const handleShare = async () => {
    const url = `${window.location.origin}/places/${place._id}`;
    try {
      await navigator.clipboard.writeText(url);
      toast.success('Đã sao chép liên kết quán');
    } catch {
      toast.info(url, 'Liên kết quán');
    }
  };

  const handleSubmitReview = async (payload: ReviewPayload) => {
    if (!user) return;

    if (usingMockData || !isObjectId(place._id)) {
      saveReview(place._id, payload, user, myReview?._id);
      toast.success(myReview ? 'Đã cập nhật đánh giá của bạn' : 'Cảm ơn bạn đã đánh giá quán!');
      setIsFormOpen(false);
      return;
    }

    try {
      if (myReview) {
        const res = await reviewService.updateReview(myReview._id, payload);
        if (res.data) {
          const { review, updatedPlaceStats } = res.data;
          setApiMyReview(review);
          setApiReviews((prev) => prev.map((r) => (r._id === review._id ? review : r)));
          setApiPlace((prev) =>
            prev
              ? {
                  ...prev,
                  averageRatings: updatedPlaceStats.averageRatings,
                  totalReviews: updatedPlaceStats.totalReviews,
                }
              : prev
          );
          toast.success('Đã cập nhật đánh giá của bạn');
        }
      } else {
        const res = await reviewService.createReview(place._id, payload);
        if (res.data) {
          const { review, updatedPlaceStats } = res.data;
          setApiMyReview(review);
          setApiReviews((prev) => [review, ...prev.filter((r) => r._id !== review._id)]);
          setApiPlace((prev) =>
            prev
              ? {
                  ...prev,
                  averageRatings: updatedPlaceStats.averageRatings,
                  totalReviews: updatedPlaceStats.totalReviews,
                }
              : prev
          );
          toast.success('Cảm ơn bạn đã đánh giá quán!');
        }
      }
      setIsFormOpen(false);
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Không thể gửi đánh giá'));
    }
  };

  const confirmDelete = async () => {
    if (!pendingDelete) return;

    if (usingMockData || !isObjectId(pendingDelete._id)) {
      deleteReview(place._id, pendingDelete._id);
      toast.success('Đã xóa đánh giá');
      setPendingDelete(null);
      return;
    }

    try {
      const res = await reviewService.deleteReview(pendingDelete._id);
      const deletedId = pendingDelete._id;
      setApiReviews((prev) => prev.filter((r) => r._id !== deletedId));
      if (apiMyReview?._id === deletedId) setApiMyReview(null);
      if (res.data?.updatedPlaceStats) {
        setApiPlace((prev) =>
          prev
            ? {
                ...prev,
                averageRatings: res.data!.updatedPlaceStats.averageRatings,
                totalReviews: res.data!.updatedPlaceStats.totalReviews,
              }
            : prev
        );
      }
      toast.success('Đã xóa đánh giá');
      setPendingDelete(null);
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Không thể xóa đánh giá'));
    }
  };

  const handleLoadMoreReviews = async () => {
    if (usingMockData) {
      setMockVisibleReviews((v) => v + 5);
      return;
    }
    if (!reviewCursor || isLoadingMoreReviews) return;

    setIsLoadingMoreReviews(true);
    try {
      const res = await reviewService.getPlaceReviews(place._id, {
        star: starFilter,
        hasImages: onlyPhotos ? true : undefined,
        cursor: reviewCursor,
        limit: REVIEWS_PAGE,
      });
      const incoming = res.data || [];
      setApiReviews((prev) => {
        const ids = new Set(prev.map((r) => r._id));
        return [...prev, ...incoming.filter((r) => !ids.has(r._id))];
      });
      setReviewCursor(res.meta?.nextCursor || null);
      setHasMoreReviews(Boolean(res.meta?.hasMore));
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Không thể tải thêm đánh giá'));
    } finally {
      setIsLoadingMoreReviews(false);
    }
  };

  const handleDeletePlace = async () => {
    if (usingMockData || !isObjectId(place._id)) {
      removeMockPlace(place._id);
      toast.success('Đã xóa quán ăn (Demo)');
      setIsConfirmDeletePlaceOpen(false);
      onBack();
      return;
    }

    setIsDeletingPlace(true);
    try {
      await placeService.deletePlace(place._id);
      toast.success('Đã ẩn quán ăn khỏi hệ thống');
      setIsConfirmDeletePlaceOpen(false);
      onBack();
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Không thể xóa quán ăn'));
    } finally {
      setIsDeletingPlace(false);
    }
  };

  const starTabs: { id: StarFilter; label: string }[] = [
    { id: 'ALL', label: `Tất cả (${place.totalReviews ?? reviews.length})` },
    ...([5, 4, 3, 2, 1] as const).map((n) => ({ id: n as StarFilter, label: `${n} sao` })),
  ];

  const displayedReviews = usingMockData
    ? filteredReviews.slice(0, mockVisibleReviews)
    : filteredReviews;
  const showMoreReviewsBtn = usingMockData
    ? mockVisibleReviews < filteredReviews.length
    : hasMoreReviews;

  return (
    <div className="flex flex-col gap-6">
      <button
        type="button"
        onClick={onBack}
        className="self-start min-h-[44px] flex items-center gap-1.5 text-sm font-semibold text-slate-600 dark:text-slate-300 hover:text-brand-600 transition"
      >
        <ArrowLeft className="w-4 h-4" /> Danh bạ quán ăn
      </button>

      {/* Gallery: 1 ảnh lớn + 4 ảnh nhỏ */}
      <section
        aria-label="Bộ sưu tập ảnh"
        className="grid grid-cols-4 grid-rows-2 gap-2 h-64 sm:h-80 rounded-3xl overflow-hidden"
      >
        {gallery.slice(0, 5).map((src, i) => (
          <button
            key={i}
            type="button"
            onClick={() => setGalleryIndex(i)}
            className={cn(
              'relative bg-slate-100 dark:bg-slate-800 overflow-hidden',
              i === 0 ? 'col-span-4 sm:col-span-2 row-span-2' : 'hidden sm:block'
            )}
          >
            <img
              src={src}
              alt={`${place.name} – ảnh ${i + 1}`}
              className="w-full h-full object-cover hover:scale-105 transition-transform"
            />
            {i === 4 && gallery.length > 5 && (
              <span className="absolute inset-0 bg-slate-900/60 text-white font-semibold flex items-center justify-center">
                +{gallery.length - 5} ảnh
              </span>
            )}
          </button>
        ))}
      </section>

      {/* Hero info */}
      <section className="flex flex-wrap items-start justify-between gap-5">
        <div className="flex-1 min-w-[280px] flex flex-col gap-2.5">
          <div className="flex flex-wrap gap-2">
            <span className="px-2.5 py-1 rounded-full bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 text-xs font-bold">
              {CATEGORY_LABELS[place.category]}
            </span>
            <span
              className={cn(
                'px-2.5 py-1 rounded-full text-xs font-bold',
                open
                  ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300'
                  : 'bg-rose-50 text-rose-700 dark:bg-rose-950/50 dark:text-rose-300'
              )}
            >
              {open ? 'Đang mở cửa' : 'Đã đóng cửa'}
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold leading-tight text-slate-900 dark:text-white">
            {place.name}
          </h1>
          <div className="flex flex-wrap gap-x-5 gap-y-1.5 text-sm text-slate-600 dark:text-slate-300">
            <span className="flex items-center gap-1.5">
              <MapPin className="w-4 h-4 shrink-0" />
              {place.address}
            </span>
            {place.openingHours && (
              <span className="flex items-center gap-1.5">
                <Clock className="w-4 h-4 shrink-0" />
                {place.openingHours.open} – {place.openingHours.close}
              </span>
            )}
            <span className="font-semibold text-slate-900 dark:text-white">
              {formatPriceRange(place.priceRange)}
            </span>
          </div>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Button
            variant={place.isBookmarked ? 'primary' : 'outline'}
            onClick={handleBookmark}
            aria-pressed={!!place.isBookmarked}
            leftIcon={<Bookmark className={cn('w-4 h-4', place.isBookmarked && 'fill-current')} />}
          >
            {place.isBookmarked ? 'Đã lưu' : 'Lưu vào Bookmarks'}
          </Button>
          <Button
            variant="outline"
            onClick={() => onOpenMap(true)}
            leftIcon={<Navigation className="w-4 h-4 text-blue-600 dark:text-blue-400" />}
          >
            Chỉ đường
          </Button>
          <Button variant="outline" onClick={handleShare} leftIcon={<Share2 className="w-4 h-4" />}>
            Chia sẻ
          </Button>
          {canEditPlace && onEditPlace && (
            <Button
              variant="outline"
              onClick={() => onEditPlace(place._id)}
              leftIcon={<Pencil className="w-4 h-4" />}
            >
              Sửa quán
            </Button>
          )}
          {isAdmin && (
            <Button
              variant="danger"
              onClick={() => setIsConfirmDeletePlaceOpen(true)}
              leftIcon={<Trash2 className="w-4 h-4" />}
            >
              Ẩn quán
            </Button>
          )}
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px] items-start">
        <div className="flex flex-col gap-6 min-w-0">
          <RatingSummary ratings={place.averageRatings} totalReviews={place.totalReviews} />

          {/* Thực đơn */}
          {place.menu && place.menu.length > 0 && (
            <section className="bg-white dark:bg-[#151D2C] border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5 sm:p-6">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-4">Thực đơn</h2>
              <ul className="grid gap-3 sm:grid-cols-2">
                {place.menu.map((m, i) => (
                  <li
                    key={i}
                    className="flex items-center gap-3 p-2.5 rounded-xl border border-slate-100 dark:border-slate-800"
                  >
                    {m.imageUrl ? (
                      <img
                        src={m.imageUrl}
                        alt={m.name}
                        className="w-14 h-14 rounded-lg object-cover"
                      />
                    ) : (
                      <div className="w-14 h-14 rounded-lg bg-amber-50 dark:bg-amber-950/30 flex items-center justify-center text-amber-700 dark:text-amber-300 font-bold">
                        {m.name.charAt(0)}
                      </div>
                    )}
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-slate-900 dark:text-white">
                        {m.name}
                      </div>
                      <div className="text-sm font-bold text-brand-600 dark:text-rose-400 tabular-nums">
                        {m.price.toLocaleString('vi-VN')}đ
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* Bài đăng về quán */}
          <section className="bg-white dark:bg-[#151D2C] border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5 sm:p-6 flex flex-col gap-4">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <FileText className="w-5 h-5 text-brand-600 dark:text-rose-400" />
                <span>Bài đăng về quán</span>
                {!isLoadingPosts && (
                  <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 tabular-nums">
                    {relatedPosts.length}
                  </span>
                )}
              </h2>
            </div>

            {isLoadingPosts ? (
              <div className="space-y-3">
                {[1, 2].map((n) => (
                  <Skeleton key={n} className="h-24 w-full rounded-xl" />
                ))}
              </div>
            ) : relatedPosts.length === 0 ? (
              <p className="py-6 text-center text-sm text-slate-500 dark:text-slate-400">
                Chưa có bài viết trải nghiệm nào gắn thẻ quán này.
              </p>
            ) : (
              <div className="grid gap-3">
                {relatedPosts.map((post) => {
                  const thumb = post.images?.[0];
                  return (
                    <button
                      key={post._id}
                      type="button"
                      onClick={() => onSelectPost?.(post._id)}
                      className="text-left w-full p-3.5 rounded-xl border border-slate-200/80 dark:border-slate-800 hover:border-rose-300 dark:hover:border-rose-800 hover:bg-rose-50/30 dark:hover:bg-slate-800/60 transition flex items-start gap-3.5 group"
                    >
                      {thumb && (
                        <img
                          src={thumb}
                          alt={post.title}
                          className="w-20 h-20 rounded-xl object-cover shrink-0 border border-slate-100 dark:border-slate-700"
                        />
                      )}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <Avatar
                            src={post.author?.avatarUrl}
                            name={post.author?.fullName || post.author?.username || 'Thành viên'}
                            size="xs"
                          />
                          <span className="text-xs font-semibold text-slate-700 dark:text-slate-200 truncate">
                            {post.author?.fullName || `@${post.author?.username}`}
                          </span>
                          <span className="text-[11px] text-slate-400 shrink-0">
                            · {formatTimeAgo(post.createdAt)}
                          </span>
                        </div>
                        <h3 className="text-sm font-bold text-slate-900 dark:text-white group-hover:text-brand-600 dark:group-hover:text-rose-400 transition line-clamp-1">
                          {post.title}
                        </h3>
                        <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2 mt-0.5 leading-relaxed">
                          {post.content}
                        </p>
                        <div className="mt-2 flex items-center gap-4 text-[11px] font-semibold text-slate-500 dark:text-slate-400 tabular-nums">
                          <span className="inline-flex items-center gap-1">
                            <Heart className="w-3.5 h-3.5 text-rose-500" />
                            {post.metrics?.yummyCount ?? 0} Yummy
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <MessageCircle className="w-3.5 h-3.5" />
                            {post.metrics?.commentsCount ?? 0} bình luận
                          </span>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </section>

          {/* Đánh giá cộng đồng */}
          <section className="bg-white dark:bg-[#151D2C] border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5 sm:p-6 flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                Đánh giá cộng đồng
              </h2>
              <Button
                onClick={() =>
                  requireAuth('Vui lòng đăng nhập để viết đánh giá') && setIsFormOpen(true)
                }
                leftIcon={<Star className="w-4 h-4" />}
              >
                {myReview ? 'Chỉnh sửa đánh giá của bạn' : 'Viết đánh giá'}
              </Button>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {starTabs.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  aria-pressed={starFilter === t.id}
                  onClick={() => {
                    setStarFilter(t.id);
                    setMockVisibleReviews(5);
                  }}
                  className={cn(
                    'min-h-[36px] px-3.5 rounded-full text-xs font-semibold border transition',
                    starFilter === t.id
                      ? 'bg-slate-900 text-white border-slate-900 dark:bg-white dark:text-slate-900 dark:border-white'
                      : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-300 dark:border-slate-700'
                  )}
                >
                  {t.label}
                </button>
              ))}
              <label className="ml-auto flex items-center gap-2 min-h-[44px] text-sm text-slate-700 dark:text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={onlyPhotos}
                  onChange={(e) => setOnlyPhotos(e.target.checked)}
                  className="w-4 h-4 accent-rose-600"
                />
                Chỉ xem bài có ảnh
              </label>
            </div>

            {isLoadingReviews ? (
              <div className="space-y-4 pt-2">
                {[1, 2].map((n) => (
                  <div key={n} className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-2.5">
                    <div className="flex items-center gap-3">
                      <Skeleton className="w-10 h-10 rounded-full" />
                      <Skeleton className="h-4 w-36 rounded-md" />
                    </div>
                    <Skeleton className="h-14 w-full rounded-xl" />
                  </div>
                ))}
              </div>
            ) : displayedReviews.length === 0 ? (
              <p className="py-8 text-center text-sm text-slate-500 dark:text-slate-400">
                Chưa có đánh giá nào phù hợp bộ lọc.
              </p>
            ) : (
              displayedReviews.map((r) => {
                const isMine = Boolean(
                  (myReview && r._id === myReview._id) ||
                    (user && r.author?._id === user._id)
                );
                return (
                  <ReviewCard
                    key={r._id}
                    review={r}
                    isMine={isMine}
                    onEdit={() => setIsFormOpen(true)}
                    onDelete={() => setPendingDelete(r)}
                    onReport={
                      !isMine
                        ? () => {
                            if (!requireAuth('Vui lòng đăng nhập để báo cáo đánh giá')) return;
                            setReportingReview(r);
                          }
                        : undefined
                    }
                  />
                );
              })
            )}

            {showMoreReviewsBtn && !isLoadingReviews && (
              <Button
                variant="outline"
                className="self-center"
                onClick={handleLoadMoreReviews}
                isLoading={isLoadingMoreReviews}
              >
                Xem thêm đánh giá
              </Button>
            )}
          </section>
        </div>

        <aside className="flex flex-col gap-4 lg:sticky lg:top-24">
          <section className="relative isolate z-0 bg-white dark:bg-[#151D2C] border border-slate-200/80 dark:border-slate-800 rounded-2xl overflow-hidden">
            <PlaceMiniMap position={[lat, lng]} className="h-56 w-full z-0" />
            <div className="p-4 flex flex-col gap-2.5">
              <h2 className="font-bold text-slate-900 dark:text-white">Vị trí</h2>
              <p className="text-sm text-slate-600 dark:text-slate-300">
                {place.address}
                {place.distanceMeters != null && ` · cách bạn ${place.distanceMeters}m`}
              </p>
              <div className="flex flex-col sm:flex-row gap-2">
                <Button
                  variant="outline"
                  className="flex-1"
                  onClick={() => onOpenMap(false)}
                >
                  Phóng to bản đồ
                </Button>
                <Button
                  variant="primary"
                  className="flex-1"
                  onClick={() => onOpenMap(true)}
                  leftIcon={<Navigation className="w-4 h-4" />}
                >
                  Chỉ đường
                </Button>
              </div>
            </div>
          </section>
          <section className="bg-white dark:bg-[#151D2C] border border-slate-200/80 dark:border-slate-800 rounded-2xl p-4 flex flex-col gap-2.5 text-sm">
            <h2 className="font-bold text-slate-900 dark:text-white">Thông tin</h2>
            {place.openingHours && (
              <div className="flex justify-between">
                <span className="text-slate-500 dark:text-slate-400">Giờ mở cửa</span>
                <b>
                  {place.openingHours.open} – {place.openingHours.close}
                </b>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-slate-500 dark:text-slate-400">Khoảng giá</span>
              <b>{formatPriceRange(place.priceRange)}</b>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500 dark:text-slate-400">Lượt lưu</span>
              <b className="tabular-nums">{place.bookmarksCount ?? 0}</b>
            </div>
          </section>
        </aside>
      </div>

      <ReviewFormModal
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        placeName={place.name}
        initialReview={myReview}
        onSubmit={handleSubmitReview}
      />

      {reportingReview && (
        <ReportModal
          isOpen={!!reportingReview}
          onClose={() => setReportingReview(null)}
          targetType="REVIEW"
          targetId={reportingReview._id}
          targetTitle={`Đánh giá của ${reportingReview.author?.fullName || 'thành viên'} tại ${place.name}`}
        />
      )}

      <Modal
        isOpen={!!pendingDelete}
        onClose={() => setPendingDelete(null)}
        title="Xóa đánh giá?"
        maxWidth="sm"
        footer={
          <>
            <Button variant="outline" onClick={() => setPendingDelete(null)}>
              Hủy
            </Button>
            <Button variant="danger" onClick={confirmDelete}>
              Xóa đánh giá
            </Button>
          </>
        }
      >
        <p className="text-sm text-slate-600 dark:text-slate-300">
          Điểm trung bình của quán sẽ được tính lại sau khi xóa. Thao tác này không thể hoàn tác.
        </p>
      </Modal>

      <Modal
        isOpen={isConfirmDeletePlaceOpen}
        onClose={() => setIsConfirmDeletePlaceOpen(false)}
        title="Ẩn quán ăn khỏi hệ thống?"
        maxWidth="sm"
        footer={
          <>
            <Button
              variant="outline"
              onClick={() => setIsConfirmDeletePlaceOpen(false)}
              disabled={isDeletingPlace}
            >
              Hủy
            </Button>
            <Button variant="danger" onClick={handleDeletePlace} isLoading={isDeletingPlace}>
              Xác nhận ẩn
            </Button>
          </>
        }
      >
        <p className="text-sm text-slate-600 dark:text-slate-300">
          Quán “{place.name}” sẽ bị ẩn khỏi bản đồ và danh bạ quán ăn. Bạn có chắc muốn tiếp tục?
        </p>
      </Modal>

      <Modal
        isOpen={galleryIndex !== null}
        onClose={() => setGalleryIndex(null)}
        title={place.name}
        description={galleryIndex !== null ? `Ảnh ${galleryIndex + 1} / ${gallery.length}` : undefined}
        maxWidth="2xl"
      >
        {galleryIndex !== null && (
          <div className="flex flex-col gap-3">
            <img
              src={gallery[galleryIndex]}
              alt=""
              className="w-full max-h-[60vh] object-contain rounded-xl bg-slate-900"
            />
            <div className="flex gap-2 overflow-x-auto">
              {gallery.map((src, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setGalleryIndex(i)}
                  aria-label={`Xem ảnh ${i + 1}`}
                  className={cn(
                    'shrink-0 w-16 h-16 rounded-lg overflow-hidden border-2',
                    i === galleryIndex ? 'border-brand-600' : 'border-transparent'
                  )}
                >
                  <img src={src} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
