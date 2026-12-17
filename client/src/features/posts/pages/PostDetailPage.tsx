import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Heart,
  Bookmark,
  Share2,
  Clock,
  Coins,
  Sparkles,
  MapPin,
  Star,
  CheckSquare,
  Square,
  UserCheck,
  UserPlus,
  Flag,
  UtensilsCrossed,
  ChefHat,
} from 'lucide-react';
import { Post } from '@/types/post.types';
import { Avatar } from '@/components/common/Avatar';
import { Button } from '@/components/common/Button';
import { ImageLightbox } from '@/components/common/ImageLightbox';
import { PostCardSkeleton } from '@/components/feedback/Skeleton';
import { EmptyState } from '@/components/feedback/EmptyState';
import { ErrorState } from '@/components/feedback/ErrorState';
import { CommentSection } from '../components/CommentSection';
import { ReportModal } from '../components/ReportModal';
import { INITIAL_POSTS } from '../mockPosts';
import { postService } from '@/services/postService';
import { bookmarkService } from '@/services/bookmarkService';
import { userService } from '@/services/userService';
import { getApiErrorMessage, isNetworkError } from '@/services/axiosClient';
import { useAuthStore } from '@/stores/useAuthStore';
import { toast } from '@/components/feedback/Toast';
import { formatDate } from '@/utils/formatDate';
import { formatCurrency } from '@/utils/formatCurrency';
import { isObjectId } from '@/utils/isObjectId';
import { assertAuthenticated } from '@/utils/guestGuard';
import { cn } from '@/utils/cn';

interface PostDetailPageProps {
  post?: Post;
  postId?: string;
  onBack: () => void;
  onSelectAuthor?: (username: string) => void;
  onSelectPlace?: (placeId: string) => void;
}

export const PostDetailPage: React.FC<PostDetailPageProps> = ({
  post: propPost,
  postId,
  onBack,
  onSelectAuthor,
  onSelectPlace,
}) => {
  const { user, isAuthenticated, isDemoMode } = useAuthStore();
  const [post, setPost] = useState<Post | null>(propPost || null);
  const [isLoading, setIsLoading] = useState(!propPost && Boolean(postId));
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [isYummied, setIsYummied] = useState(propPost?.isYummied || false);
  const [yummyCount, setYummyCount] = useState(propPost?.metrics?.yummyCount || 0);
  const [commentsCount, setCommentsCount] = useState(propPost?.metrics?.commentsCount || 0);
  const [isBookmarked, setIsBookmarked] = useState(propPost?.isBookmarked || false);
  const [isFollowing, setIsFollowing] = useState(false);
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const [checkedIngredients, setCheckedIngredients] = useState<number[]>([]);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  useEffect(() => {
    if (propPost) {
      setPost(propPost);
      setIsYummied(propPost.isYummied || false);
      setYummyCount(propPost.metrics?.yummyCount || 0);
      setCommentsCount(propPost.metrics?.commentsCount || 0);
      setIsBookmarked(propPost.isBookmarked || false);
      setIsLoading(false);
      return;
    }

    if (!postId) return;

    if (isDemoMode || !isObjectId(postId)) {
      const found = INITIAL_POSTS.find((p) => p._id === postId) || null;
      setPost(found);
      if (found) {
        setIsYummied(found.isYummied || false);
        setYummyCount(found.metrics?.yummyCount || 0);
        setCommentsCount(found.metrics?.commentsCount || 0);
        setIsBookmarked(found.isBookmarked || false);
      }
      setIsLoading(false);
      return;
    }

    let cancelled = false;
    const fetchPost = async () => {
      setIsLoading(true);
      setErrorMsg(null);
      try {
        const res = await postService.getPostById(postId);
        if (cancelled) return;
        const fetched = res.data?.post;
        setPost(fetched || null);
        if (fetched) {
          setIsYummied(fetched.isYummied || false);
          setYummyCount(fetched.metrics?.yummyCount || 0);
          setCommentsCount(fetched.metrics?.commentsCount || 0);
          setIsBookmarked(fetched.isBookmarked || false);
        }
      } catch (err) {
        if (cancelled) return;
        if (isNetworkError(err)) {
          const fallback = INITIAL_POSTS.find((p) => p._id === postId) || null;
          if (fallback) {
            setPost(fallback);
            setIsYummied(fallback.isYummied || false);
            setYummyCount(fallback.metrics?.yummyCount || 0);
            setCommentsCount(fallback.metrics?.commentsCount || 0);
            setIsBookmarked(fallback.isBookmarked || false);
          } else {
            setErrorMsg('Không thể kết nối tới máy chủ để tải bài viết');
          }
        } else {
          setErrorMsg(getApiErrorMessage(err, 'Không tìm thấy bài viết'));
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    };

    fetchPost();
    return () => {
      cancelled = true;
    };
  }, [propPost, postId, isDemoMode]);

  useEffect(() => {
    if (!post || isDemoMode || !isAuthenticated || user?._id === post.author._id) return;
    let cancelled = false;
    userService
      .getUserProfile(post.author.username)
      .then((res) => {
        if (!cancelled && res.data?.user) {
          setIsFollowing(Boolean(res.data.user.isFollowing));
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [post?.author._id, post?.author.username, isDemoMode, isAuthenticated, user?._id]);

  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto pb-16">
        <PostCardSkeleton />
      </div>
    );
  }

  if (errorMsg) {
    return (
      <div className="max-w-4xl mx-auto pb-16 space-y-4">
        <button
          type="button"
          onClick={onBack}
          className="min-h-[44px] inline-flex items-center gap-2 text-sm font-bold text-slate-600 dark:text-slate-300 hover:text-brand-600"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Quay lại Bảng tin</span>
        </button>
        <ErrorState title="Không thể tải bài viết" message={errorMsg} onRetry={onBack} />
      </div>
    );
  }

  if (!post) {
    return (
      <div className="max-w-4xl mx-auto pb-16">
        <EmptyState
          icon="food"
          title="Không tìm thấy bài viết"
          description="Bài viết này có thể đã bị xóa hoặc đường dẫn không tồn tại."
          actionLabel="Quay lại Bảng tin"
          onAction={onBack}
        />
      </div>
    );
  }

  const isOwnPost = user?._id === post.author._id;

  const handleToggleYummy = async () => {
    if (!assertAuthenticated()) return;
    const prev = isYummied;
    const prevCount = yummyCount;
    const next = !prev;
    setIsYummied(next);
    setYummyCount(next ? prevCount + 1 : Math.max(0, prevCount - 1));

    if (isDemoMode || !isObjectId(post._id)) return;

    try {
      const res = await postService.toggleYummy(post._id);
      if (res.data) {
        setIsYummied(res.data.isYummied);
        setYummyCount(res.data.yummyCount);
      }
    } catch (err) {
      if (!isNetworkError(err)) {
        setIsYummied(prev);
        setYummyCount(prevCount);
        toast.error(getApiErrorMessage(err, 'Không thể thả Yummy'));
      }
    }
  };

  const handleToggleBookmark = async () => {
    if (!assertAuthenticated()) return;
    const prev = isBookmarked;
    const next = !prev;
    setIsBookmarked(next);
    toast[next ? 'success' : 'info'](
      next ? 'Đã lưu bài viết vào Bookmarks!' : 'Đã bỏ lưu bài viết'
    );

    if (isDemoMode || !isObjectId(post._id)) return;

    try {
      const res = await bookmarkService.toggleBookmark({
        targetType: 'POST',
        targetId: post._id,
      });
      if (res.data) {
        setIsBookmarked(res.data.isBookmarked);
      }
    } catch (err) {
      if (!isNetworkError(err)) {
        setIsBookmarked(prev);
        toast.error(getApiErrorMessage(err, 'Không thể cập nhật Bookmark'));
      }
    }
  };

  const handleToggleFollow = async () => {
    if (!assertAuthenticated()) return;
    const prev = isFollowing;
    const next = !prev;
    setIsFollowing(next);
    toast.success(next ? `Đang theo dõi ${post.author.fullName}` : 'Đã hủy theo dõi');

    if (isDemoMode || !isObjectId(post.author._id)) return;

    try {
      const res = await userService.toggleFollow(post.author._id);
      if (res.data) {
        setIsFollowing(res.data.isFollowing);
      }
    } catch (err) {
      if (!isNetworkError(err)) {
        setIsFollowing(prev);
        toast.error(getApiErrorMessage(err, 'Không thể cập nhật theo dõi'));
      }
    }
  };

  const handleToggleIngredient = (idx: number) => {
    setCheckedIngredients((prev) =>
      prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx]
    );
  };

  const handleShare = () => {
    navigator.clipboard?.writeText(`${window.location.origin}/posts/${post._id}`);
    toast.success('Đã sao chép liên kết bài viết!');
  };

  return (
    <div className="max-w-4xl mx-auto pb-16 animate-in fade-in duration-200">
      <button
        type="button"
        onClick={onBack}
        className="min-h-[44px] mb-5 inline-flex items-center gap-2 text-sm font-bold text-slate-600 dark:text-slate-300 hover:text-brand-600 dark:hover:text-rose-400 transition"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Quay lại Bảng tin</span>
      </button>

      <article className="bg-white dark:bg-[#151D2C] rounded-3xl p-6 sm:p-10 border border-slate-100 dark:border-slate-800 shadow-sm mb-8 transition-colors duration-150">
        {/* Author Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-6 mb-6 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-3 sm:gap-4">
            <button
              type="button"
              onClick={() => onSelectAuthor?.(post.author.username)}
              className="rounded-full"
            >
              <Avatar
                src={post.author.avatarUrl}
                name={post.author.fullName}
                size="lg"
                className="ring-2 ring-rose-100 dark:ring-rose-900"
              />
            </button>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h3
                  onClick={() => onSelectAuthor?.(post.author.username)}
                  className="font-bold text-slate-900 dark:text-slate-100 hover:text-brand-600 cursor-pointer text-base sm:text-lg"
                >
                  {post.author.fullName}
                </h3>
                <span
                  className={cn(
                    'px-2.5 py-0.5 rounded-full text-xs font-bold flex items-center gap-1',
                    post.postType === 'RECIPE'
                      ? 'bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-900/60'
                      : 'bg-rose-50 dark:bg-rose-950/40 text-brand-600 dark:text-rose-300 border border-rose-200 dark:border-rose-900/60'
                  )}
                >
                  {post.postType === 'RECIPE' ? (
                    <>
                      <ChefHat className="w-3.5 h-3.5" />
                      <span>Công thức nấu ăn</span>
                    </>
                  ) : (
                    <>
                      <UtensilsCrossed className="w-3.5 h-3.5" />
                      <span>Trải nghiệm quán</span>
                    </>
                  )}
                </span>
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                @{post.author.username} • Đăng ngày {formatDate(post.createdAt)}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {!isOwnPost && (
              <Button
                variant={isFollowing ? 'outline' : 'primary'}
                size="sm"
                onClick={handleToggleFollow}
                leftIcon={
                  isFollowing ? (
                    <UserCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  ) : (
                    <UserPlus className="w-4 h-4" />
                  )
                }
                className="min-h-[44px]"
              >
                {isFollowing ? 'Đang theo dõi' : 'Theo dõi'}
              </Button>
            )}

            {!isOwnPost && (
              <button
                type="button"
                onClick={() => {
                  if (!assertAuthenticated()) return;
                  setIsReportModalOpen(true);
                }}
                title="Báo cáo vi phạm"
                className="min-w-[44px] min-h-[44px] rounded-xl text-slate-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 flex items-center justify-center transition"
              >
                <Flag className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Title */}
        <h1 className="text-xl sm:text-3xl font-extrabold text-slate-900 dark:text-slate-100 mb-4 leading-tight">
          {post.title}
        </h1>

        {/* Tags */}
        {post.tags && post.tags.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-6">
            {post.tags.map((tag) => (
              <span
                key={tag}
                className="px-3 py-1 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-xs font-semibold"
              >
                #{tag}
              </span>
            ))}
          </div>
        )}

        {/* Full Content */}
        <div className="text-sm sm:text-base text-slate-800 dark:text-slate-200 leading-relaxed whitespace-pre-wrap mb-8">
          {post.content}
        </div>

        {/* Linked Place Card (If EXPERIENCE) */}
        {post.postType === 'EXPERIENCE' && post.place && (
          <div
            onClick={() => post.place && onSelectPlace?.(post.place._id)}
            className={cn(
              'mb-8 p-5 sm:p-6 rounded-3xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/80 space-y-4',
              onSelectPlace && 'cursor-pointer hover:border-brand-300 dark:hover:border-rose-800 transition'
            )}
          >
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <div className="w-12 h-12 rounded-2xl bg-brand-600 text-white flex items-center justify-center shrink-0 shadow-md shadow-rose-500/20">
                  <MapPin className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="text-base font-bold text-slate-900 dark:text-slate-100">
                    {post.place.name}
                  </h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    {post.place.address}
                  </p>
                </div>
              </div>

              {post.place.averageRatings?.overall ? (
                <div className="flex items-center gap-1.5 bg-white dark:bg-slate-800 px-3.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 text-amber-600 dark:text-amber-400 font-bold text-sm shadow-sm">
                  <Star className="w-4 h-4 fill-amber-500 text-amber-500" />
                  <span>{post.place.averageRatings.overall.toFixed(1)} / 5.0</span>
                </div>
              ) : null}
            </div>

            {post.place.averageRatings && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 border-t border-slate-200/60 dark:border-slate-700/60">
                <div className="bg-white dark:bg-slate-800 p-3 rounded-2xl border border-slate-200/60 dark:border-slate-700/60 text-center">
                  <div className="text-xs text-slate-500 dark:text-slate-400 mb-1">Hương vị</div>
                  <div className="font-extrabold text-amber-700 dark:text-amber-400 text-sm flex items-center justify-center gap-1">
                    <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                    <span>{post.place.averageRatings.taste?.toFixed(1) || '0.0'}</span>
                  </div>
                </div>
                <div className="bg-white dark:bg-slate-800 p-3 rounded-2xl border border-slate-200/60 dark:border-slate-700/60 text-center">
                  <div className="text-xs text-slate-500 dark:text-slate-400 mb-1">Giá cả</div>
                  <div className="font-extrabold text-amber-700 dark:text-amber-400 text-sm flex items-center justify-center gap-1">
                    <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                    <span>{post.place.averageRatings.price?.toFixed(1) || '0.0'}</span>
                  </div>
                </div>
                <div className="bg-white dark:bg-slate-800 p-3 rounded-2xl border border-slate-200/60 dark:border-slate-700/60 text-center">
                  <div className="text-xs text-slate-500 dark:text-slate-400 mb-1">Vệ sinh</div>
                  <div className="font-extrabold text-amber-700 dark:text-amber-400 text-sm flex items-center justify-center gap-1">
                    <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                    <span>{post.place.averageRatings.hygiene?.toFixed(1) || '0.0'}</span>
                  </div>
                </div>
                <div className="bg-white dark:bg-slate-800 p-3 rounded-2xl border border-slate-200/60 dark:border-slate-700/60 text-center">
                  <div className="text-xs text-slate-500 dark:text-slate-400 mb-1">Phục vụ</div>
                  <div className="font-extrabold text-amber-700 dark:text-amber-400 text-sm flex items-center justify-center gap-1">
                    <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                    <span>{post.place.averageRatings.service?.toFixed(1) || '0.0'}</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Recipe Info Block */}
        {post.postType === 'RECIPE' &&
          post.recipeInfo &&
          ((post.recipeInfo.cookingTimeMinutes || 0) > 0 ||
            (post.recipeInfo.estimatedCost || 0) > 0 ||
            (post.recipeInfo.ingredients?.length || 0) > 0 ||
            (post.recipeInfo.steps?.length || 0) > 0) && (
          <div className="mb-8 p-6 rounded-3xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200/80 dark:border-amber-900/40 space-y-6">
            {((post.recipeInfo.cookingTimeMinutes || 0) > 0 ||
              (post.recipeInfo.estimatedCost || 0) > 0) && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
                {(post.recipeInfo.cookingTimeMinutes || 0) > 0 && (
                  <div className="bg-white dark:bg-slate-800 p-3.5 rounded-2xl border border-amber-200/50 dark:border-amber-900/30 shadow-sm">
                    <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center justify-center gap-1 mb-1">
                      <Clock className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" /> Thời gian
                    </div>
                    <div className="font-extrabold text-slate-900 dark:text-slate-100 text-sm">
                      {post.recipeInfo.cookingTimeMinutes} phút
                    </div>
                  </div>
                )}
                {(post.recipeInfo.estimatedCost || 0) > 0 && (
                  <div className="bg-white dark:bg-slate-800 p-3.5 rounded-2xl border border-amber-200/50 dark:border-amber-900/30 shadow-sm">
                    <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center justify-center gap-1 mb-1">
                      <Coins className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" /> Chi phí
                    </div>
                    <div className="font-extrabold text-slate-900 dark:text-slate-100 text-sm">
                      {formatCurrency(post.recipeInfo.estimatedCost)}
                    </div>
                  </div>
                )}
                <div className="bg-white dark:bg-slate-800 p-3.5 rounded-2xl border border-amber-200/50 dark:border-amber-900/30 shadow-sm">
                  <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center justify-center gap-1 mb-1">
                    <Sparkles className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" /> Độ khó
                  </div>
                  <div className="font-extrabold text-slate-900 dark:text-slate-100 text-sm">
                    {post.recipeInfo.difficulty === 'EASY'
                      ? 'Dễ làm'
                      : post.recipeInfo.difficulty === 'MEDIUM'
                      ? 'Trung bình'
                      : 'Thử thách'}
                  </div>
                </div>
                <div className="bg-white dark:bg-slate-800 p-3.5 rounded-2xl border border-amber-200/50 dark:border-amber-900/30 shadow-sm">
                  <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center justify-center gap-1 mb-1">
                    <ChefHat className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" /> Khẩu phần
                  </div>
                  <div className="font-extrabold text-slate-900 dark:text-slate-100 text-sm">
                    {post.recipeInfo.servings || 2} người ăn
                  </div>
                </div>
              </div>
            )}

            {post.recipeInfo.ingredients && post.recipeInfo.ingredients.length > 0 && (
              <div>
                <h4 className="font-bold text-slate-900 dark:text-slate-100 text-base mb-3 flex items-center gap-2">
                  <span>Nguyên liệu chuẩn bị ({post.recipeInfo.ingredients.length})</span>
                  <span className="text-xs font-normal text-slate-500 dark:text-slate-400">
                    (nhấn để đánh dấu đã mua/chuẩn bị)
                  </span>
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {post.recipeInfo.ingredients.map((ing, idx) => {
                    const isChecked = checkedIngredients.includes(idx);
                    return (
                      <div
                        key={idx}
                        onClick={() => handleToggleIngredient(idx)}
                        className={cn(
                          'flex items-center justify-between p-3 rounded-2xl border cursor-pointer transition select-none',
                          isChecked
                            ? 'bg-amber-100/60 dark:bg-amber-950/60 border-amber-300 dark:border-amber-800 text-slate-400 dark:text-slate-500 line-through'
                            : 'bg-white dark:bg-slate-800 border-amber-200/70 dark:border-amber-900/50 text-slate-800 dark:text-slate-200 hover:border-amber-400'
                        )}
                      >
                        <div className="flex items-center gap-2.5">
                          {isChecked ? (
                            <CheckSquare className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
                          ) : (
                            <Square className="w-4 h-4 text-amber-500 shrink-0" />
                          )}
                          <span className="text-xs sm:text-sm font-semibold">{ing.name}</span>
                        </div>
                        <span className="text-xs font-bold text-amber-700 dark:text-amber-400">
                          {ing.amount}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {post.recipeInfo.steps && post.recipeInfo.steps.length > 0 && (
              <div>
                <h4 className="font-bold text-slate-900 dark:text-slate-100 text-base mb-4">
                  Các bước thực hiện ({post.recipeInfo.steps.length} bước)
                </h4>
                <div className="space-y-4">
                  {post.recipeInfo.steps.map((st) => (
                    <div
                      key={st.stepNumber}
                      className="flex items-start gap-3.5 bg-white dark:bg-slate-800 p-4 rounded-2xl border border-amber-200/50 dark:border-amber-900/30"
                    >
                      <div className="w-7 h-7 rounded-full bg-amber-500 text-white font-extrabold text-xs flex items-center justify-center shrink-0">
                        {st.stepNumber}
                      </div>
                      <div className="flex-1 text-xs sm:text-sm text-slate-800 dark:text-slate-200 leading-relaxed pt-0.5">
                        {st.instruction}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Images Gallery */}
        {post.images && post.images.length > 0 && (
          <div className="mb-8 space-y-4">
            <h4 className="font-bold text-slate-900 dark:text-slate-100 text-base">
              Hình ảnh thực tế ({post.images.length})
            </h4>
            {post.images.length === 1 ? (
              <button
                type="button"
                onClick={() => setLightboxIndex(0)}
                aria-label="Phóng to ảnh bài viết"
                className="block w-full rounded-2xl overflow-hidden border border-slate-100 dark:border-slate-800 shadow-sm bg-slate-100/80 dark:bg-slate-900/70 cursor-zoom-in group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
              >
                <img
                  src={post.images[0]}
                  alt={post.title || 'Ảnh bài viết'}
                  className="w-full max-h-[640px] object-contain mx-auto group-hover:scale-[1.01] transition-transform duration-300"
                  loading="lazy"
                />
              </button>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {post.images.map((img, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setLightboxIndex(i)}
                    aria-label={`Phóng to ảnh ${i + 1}`}
                    className="rounded-2xl overflow-hidden border border-slate-100 dark:border-slate-800 shadow-sm aspect-[4/3] bg-slate-100 dark:bg-slate-800 cursor-zoom-in group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
                  >
                    <img
                      src={img}
                      alt={`Ảnh ${i + 1}`}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      loading="lazy"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Action Interaction Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 pt-6 border-t border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleToggleYummy}
              className={cn(
                'min-h-[44px] px-4 py-2.5 rounded-xl text-sm font-bold flex items-center gap-2 transition select-none',
                isYummied
                  ? 'bg-rose-50 dark:bg-rose-950/40 text-brand-600 dark:text-rose-400 shadow-sm'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white'
              )}
            >
              <Heart
                className={cn(
                  'w-5 h-5 transition-transform duration-150',
                  isYummied ? 'fill-brand-600 text-brand-600 scale-110' : 'text-slate-400 dark:text-slate-500'
                )}
              />
              <span>{yummyCount} Yummy</span>
            </button>

            <button
              type="button"
              onClick={handleToggleBookmark}
              className={cn(
                'min-h-[44px] px-4 py-2.5 rounded-xl text-sm font-bold flex items-center gap-2 transition select-none',
                isBookmarked
                  ? 'bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 shadow-sm'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white'
              )}
            >
              <Bookmark
                className={cn('w-5 h-5', isBookmarked && 'fill-amber-500 text-amber-500')}
              />
              <span>{isBookmarked ? 'Đã lưu' : 'Lưu lại'}</span>
            </button>
          </div>

          <button
            type="button"
            onClick={handleShare}
            className="min-h-[44px] px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-slate-800 text-sm font-semibold flex items-center gap-2 transition"
          >
            <Share2 className="w-4 h-4" />
            <span>Chia sẻ</span>
          </button>
        </div>
      </article>

      <CommentSection
        postId={post._id}
        totalCount={commentsCount}
        onCommentCountChange={setCommentsCount}
        onSelectAuthor={onSelectAuthor}
      />

      <ReportModal
        isOpen={isReportModalOpen}
        onClose={() => setIsReportModalOpen(false)}
        targetType="POST"
        targetId={post._id}
        targetTitle={post.title}
      />

      <ImageLightbox
        images={post.images || []}
        initialIndex={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        title={post.title}
      />
    </div>
  );
};
