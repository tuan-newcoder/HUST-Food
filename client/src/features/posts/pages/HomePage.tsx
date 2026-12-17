import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { QuickPostBar } from '../components/QuickPostBar';
import { FeedTabs, FeedTabType } from '../components/FeedTabs';
import { PostCard } from '../components/PostCard';
import { ComposerMode, CreatePostModal } from '../components/CreatePostModal';
import { PostDetailPage } from './PostDetailPage';
import { RightWidgets } from '../../../components/layout/RightWidgets';
import { INITIAL_POSTS } from '../mockPosts';
import { Post } from '@/types/post.types';
import { X, Search, Sparkles } from 'lucide-react';
import { Button } from '@/components/common/Button';
import { PostCardSkeleton } from '@/components/feedback/Skeleton';
import { EmptyState } from '@/components/feedback/EmptyState';
import { ErrorState } from '@/components/feedback/ErrorState';
import { toast } from '@/components/feedback/Toast';
import { postService } from '@/services/postService';
import { getApiErrorMessage, isNetworkError } from '@/services/axiosClient';
import { useAuthStore } from '@/stores/useAuthStore';
import { useDebounce } from '@/hooks/useDebounce';

export { INITIAL_POSTS };

interface HomePageProps {
  selectedPostId?: string | null;
  onSelectPost?: (postId: string | null) => void;
  onSelectAuthor?: (username: string) => void;
  onSelectPlace?: (placeId: string) => void;
  searchQuery?: string;
  onClearSearch?: () => void;
  latestCreatedPost?: Post | null;
}

export const HomePage: React.FC<HomePageProps> = ({
  selectedPostId,
  onSelectPost,
  onSelectAuthor,
  onSelectPlace,
  searchQuery = '',
  onClearSearch,
  latestCreatedPost,
}) => {
  const navigate = useNavigate();
  const { isDemoMode, isAuthenticated } = useAuthStore();
  const debouncedSearch = useDebounce(searchQuery.trim(), 350);

  const [activeTab, setActiveTab] = useState<FeedTabType>('ALL');
  const [activeTag, setActiveTag] = useState<string | null>(null);
  const [posts, setPosts] = useState<Post[]>(isDemoMode ? INITIAL_POSTS : []);
  const [usingMockData, setUsingMockData] = useState<boolean>(isDemoMode);
  const [isInitialLoading, setIsInitialLoading] = useState<boolean>(!isDemoMode);
  const [hasError, setHasError] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [composerMode, setComposerMode] = useState<ComposerMode>('EXPERIENCE');
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(isDemoMode);
  const [reloadTick, setReloadTick] = useState(0);

  useEffect(() => {
    if (!latestCreatedPost) return;
    setPosts((prev) =>
      prev.some((p) => p._id === latestCreatedPost._id)
        ? prev
        : [latestCreatedPost, ...prev]
    );
  }, [latestCreatedPost]);

  useEffect(() => {
    if (isDemoMode) {
      setUsingMockData(true);
      setPosts(INITIAL_POSTS);
      setIsInitialLoading(false);
      setHasError(false);
      setErrorMessage('');
      setNextCursor(null);
      setHasMore(true);
      return;
    }

    let cancelled = false;
    setIsInitialLoading(true);
    setHasError(false);
    setErrorMessage('');

    const fetchFeed = async () => {
      try {
        const useSearchEndpoint = Boolean(debouncedSearch || activeTag);
        const response = useSearchEndpoint
          ? await postService.searchPosts({
              q: debouncedSearch || undefined,
              postType: activeTab,
              tag: activeTag || undefined,
              limit: 10,
            })
          : await postService.getFeed({
              postType: activeTab,
              limit: 10,
            });

        if (cancelled) return;
        setUsingMockData(false);
        setPosts(response.data || []);
        setNextCursor(response.meta?.nextCursor || null);
        setHasMore(Boolean(response.meta?.hasMore));
      } catch (error) {
        if (cancelled) return;
        if (isNetworkError(error)) {
          setUsingMockData(true);
          setPosts(INITIAL_POSTS);
          setNextCursor(null);
          setHasMore(false);
        } else {
          setUsingMockData(false);
          setHasError(true);
          setErrorMessage(
            getApiErrorMessage(
              error,
              'Đã có lỗi khi nạp các bài viết mới. Vui lòng nhấn nút thử lại để tải lại dữ liệu.'
            )
          );
        }
      } finally {
        if (!cancelled) {
          setIsInitialLoading(false);
        }
      }
    };

    fetchFeed();

    return () => {
      cancelled = true;
    };
  }, [isDemoMode, activeTab, activeTag, debouncedSearch, reloadTick]);

  // Lọc cục bộ khi dùng dữ liệu demo/offline; khi online BE đã lọc sẵn theo query, tag & postType
  const filteredPosts = usingMockData
    ? posts.filter((post) => {
        if (activeTag && !post.tags.includes(activeTag)) return false;

        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          const matchTitle = post.title.toLowerCase().includes(q);
          const matchContent = post.content.toLowerCase().includes(q);
          const matchTag = post.tags.some((t) => t.toLowerCase().includes(q));
          const matchPlace = post.place?.name.toLowerCase().includes(q);
          if (!matchTitle && !matchContent && !matchTag && !matchPlace) return false;
        }

        if (activeTab === 'ALL') return true;
        return post.postType === activeTab;
      })
    : posts.filter((post) => activeTab === 'ALL' || post.postType === activeTab);

  // Nếu đang xem chi tiết bài viết (SCR-06)
  const currentDetailPost = selectedPostId
    ? posts.find((p) => p._id === selectedPostId)
    : undefined;

  if (currentDetailPost) {
    return (
      <PostDetailPage
        post={currentDetailPost}
        onBack={() => onSelectPost?.(null)}
        onSelectAuthor={onSelectAuthor}
        onSelectPlace={onSelectPlace}
      />
    );
  }

  const handleOpenCreateModal = (mode: ComposerMode = 'EXPERIENCE') => {
    if (!isAuthenticated && !isDemoMode) {
      toast.info('Vui lòng đăng nhập để đăng bài viết mới');
      navigate('/login');
      return;
    }
    setComposerMode(mode);
    setIsCreateModalOpen(true);
  };

  const handlePostCreated = (newPost: Post) => {
    setPosts((prev) =>
      prev.some((p) => p._id === newPost._id) ? prev : [newPost, ...prev]
    );
  };

  const handleDeletePost = (postId: string) => {
    setPosts((prev) => prev.filter((p) => p._id !== postId));
  };

  const handlePostUpdated = (updatedPost: Post) => {
    setPosts((prev) =>
      prev.map((p) => (p._id === updatedPost._id ? updatedPost : p))
    );
  };

  const handleLoadMore = async () => {
    if (isLoadingMore || !hasMore) return;

    if (usingMockData) {
      setIsLoadingMore(true);
      setTimeout(() => {
        const extraPost: Post = {
          _id: 'post_extra_' + Date.now(),
          authorId: 'usr_hust_01',
          author: {
            _id: 'usr_hust_01',
            fullName: 'Lê Anh Tuấn',
            username: 'tuan_le',
            avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&h=100&fit=crop',
          },
          postType: 'EXPERIENCE',
          createdAt: '2026-11-05T12:00:00Z',
          title: 'Bánh mì chảo cột điện ngõ 27 Tạ Quang Bửu - Món ngon không thể bỏ qua',
          content: 'Chảo pate béo ngậy kèm trứng ốp la lòng đào và xúc xích rán giòn. Nước sốt đậm đà chấm bánh mì nóng hổi cực kỳ đưa miệng!',
          tags: ['banh-mi-chao', 'ta-quang-buu', 'mon-ngon-bk'],
          images: [
            'https://images.unsplash.com/photo-1509722747041-616f39b57569?w=600&h=400&fit=crop',
          ],
          metrics: {
            yummyCount: 78,
            commentsCount: 12,
            savesCount: 35,
          },
          status: 'PUBLISHED',
        };
        setPosts((prev) => [...prev, extraPost]);
        setIsLoadingMore(false);
        setHasMore(false);
      }, 600);
      return;
    }

    if (!nextCursor) {
      setHasMore(false);
      return;
    }

    setIsLoadingMore(true);
    try {
      const useSearchEndpoint = Boolean(debouncedSearch || activeTag);
      const response = useSearchEndpoint
        ? await postService.searchPosts({
            q: debouncedSearch || undefined,
            postType: activeTab,
            tag: activeTag || undefined,
            cursor: nextCursor,
            limit: 10,
          })
        : await postService.getFeed({
            postType: activeTab,
            cursor: nextCursor,
            limit: 10,
          });

      const incoming = response.data || [];
      setPosts((prev) => {
        const existingIds = new Set(prev.map((p) => p._id));
        return [...prev, ...incoming.filter((p) => !existingIds.has(p._id))];
      });
      setNextCursor(response.meta?.nextCursor || null);
      setHasMore(Boolean(response.meta?.hasMore));
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Không thể tải thêm bài viết'));
    } finally {
      setIsLoadingMore(false);
    }
  };

  return (
    <div className="flex gap-8">
      {/* Center Feed Column */}
      <div className="flex-1 max-w-[700px] w-full min-w-0">
        {/* Quick Post Box */}
        <QuickPostBar onOpenModal={handleOpenCreateModal} />

        {/* Tab Filters */}
        <FeedTabs activeTab={activeTab} onChange={setActiveTab} />

        {/* Active Filters Bar (Search & Tag) */}
        {(activeTag || searchQuery) && (
          <div className="mb-4 flex flex-wrap items-center gap-2">
            {searchQuery && (
              <div className="flex items-center gap-1.5 bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-900/50 text-blue-700 dark:text-blue-300 px-3 py-1.5 rounded-xl text-xs font-bold">
                <Search className="w-3.5 h-3.5" />
                <span>Tìm kiếm: "{searchQuery}"</span>
                <button
                  type="button"
                  onClick={onClearSearch}
                  className="p-1 hover:bg-blue-200 dark:hover:bg-blue-900/60 rounded-md ml-1 transition-colors"
                  aria-label="Xóa tìm kiếm"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {activeTag && (
              <div className="flex items-center gap-1.5 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/50 text-brand-600 dark:text-rose-400 px-3 py-1.5 rounded-xl text-xs font-bold">
                <span>Tag: #{activeTag}</span>
                <button
                  type="button"
                  onClick={() => setActiveTag(null)}
                  className="p-1 hover:bg-rose-200 dark:hover:bg-rose-900/60 rounded-md ml-1 transition-colors"
                  aria-label="Bỏ chọn tag"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>
        )}

        {/* Posts Stream - 4 States */}
        {isInitialLoading ? (
          <div className="space-y-6">
            <PostCardSkeleton />
            <PostCardSkeleton />
          </div>
        ) : hasError ? (
          <ErrorState
            title="Không thể tải bảng tin"
            message={
              errorMessage ||
              'Đã có lỗi khi nạp các bài viết mới. Vui lòng nhấn nút thử lại để tải lại dữ liệu.'
            }
            onRetry={() => setReloadTick((prev) => prev + 1)}
          />
        ) : filteredPosts.length === 0 ? (
          <EmptyState
            icon={searchQuery || activeTag ? 'search' : 'food'}
            title={
              searchQuery || activeTag
                ? 'Không tìm thấy bài viết phù hợp'
                : 'Chưa có bài viết nào trong mục này'
            }
            description={
              searchQuery || activeTag
                ? 'Hãy thử tìm kiếm với từ khóa khác hoặc xóa bộ lọc để xem toàn bộ bảng tin ẩm thực.'
                : 'Hãy trở thành người đầu tiên chia sẻ món ngon hoặc công thức nấu ăn nhé!'
            }
            actionLabel={
              searchQuery || activeTag
                ? 'Xóa tất cả bộ lọc'
                : 'Chia sẻ bài viết đầu tiên'
            }
            onAction={
              searchQuery || activeTag
                ? () => {
                    onClearSearch?.();
                    setActiveTag(null);
                  }
                : () => handleOpenCreateModal('EXPERIENCE')
            }
          />
        ) : (
          <div className="space-y-6">
            {filteredPosts.map((post) => (
              <PostCard
                key={post._id}
                post={post}
                onSelectPost={(id) => onSelectPost?.(id)}
                onSelectAuthor={onSelectAuthor}
                onSelectPlace={onSelectPlace}
                onFilterTag={(t) => setActiveTag(t)}
                onDeletePost={handleDeletePost}
                onPostUpdated={handlePostUpdated}
              />
            ))}

            {/* Load more trigger */}
            {hasMore ? (
              <div className="text-center pt-2 pb-6">
                <Button
                  variant="outline"
                  size="md"
                  onClick={handleLoadMore}
                  isLoading={isLoadingMore}
                  className="rounded-2xl bg-white border-slate-200 text-slate-700 hover:text-brand-600 min-h-[44px]"
                >
                  Tải thêm bài viết cũ hơn...
                </Button>
              </div>
            ) : (
              <div className="text-center py-6 text-xs text-slate-400 font-medium flex items-center justify-center gap-1.5">
                <Sparkles className="w-4 h-4 text-amber-500" />
                <span>Bạn đã xem hết các bài viết mới nhất trên bảng tin!</span>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Right Column: Trending Tags & Top Reviewers */}
      <RightWidgets
        onSelectTag={(t) => setActiveTag(t)}
        onSelectAuthor={onSelectAuthor}
      />

      {/* Create Post Modal (SCR-05) */}
      <CreatePostModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onPostCreated={handlePostCreated}
        initialMode={composerMode}
      />
    </div>
  );
};
