import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Flame, Crown, UserPlus, UserCheck } from 'lucide-react';
import { Avatar } from '@/components/common/Avatar';
import { toast } from '@/components/feedback/Toast';
import { postService } from '@/services/postService';
import { userService } from '@/services/userService';
import { isNetworkError, getApiErrorMessage } from '@/services/axiosClient';
import { useAuthStore } from '@/stores/useAuthStore';
import { TrendingTag } from '@/types/post.types';
import { isObjectId } from '@/utils/isObjectId';

interface RightWidgetsProps {
  onSelectTag?: (tag: string) => void;
  onSelectAuthor?: (username: string) => void;
}

interface TrendingTagItem extends TrendingTag {
  isHot?: boolean;
}

interface TopReviewerItem {
  id: string;
  name: string;
  username: string;
  avatar: string;
  postsCount: number;
  subtitle: string;
  isFollowing?: boolean;
}

const DEFAULT_TRENDING_TAGS: TrendingTagItem[] = [
  { tag: 'bun-ca-cay', postsCount: 142, isHot: true },
  { tag: 'ngo-tu-do', postsCount: 98, isHot: true },
  { tag: 'mon-ngon-bk', postsCount: 86, isHot: false },
  { tag: 'cong-thuc', postsCount: 65, isHot: false },
  { tag: 'cafe-hoc-bai', postsCount: 43, isHot: false },
  { tag: 'ta-quang-buu', postsCount: 39, isHot: false },
];

const DEFAULT_TOP_REVIEWERS: TopReviewerItem[] = [
  {
    id: 'rev1',
    name: 'Lê Minh Trang',
    username: 'tranglee',
    avatar:
      'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop&crop=faces',
    postsCount: 38,
    subtitle: 'Chuyên gia Bún cá',
  },
  {
    id: 'rev2',
    name: 'Trần Hoàng Long',
    username: 'longtran.bk',
    avatar:
      'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop&crop=faces',
    postsCount: 29,
    subtitle: 'Thánh ăn vặt',
  },
  {
    id: 'rev3',
    name: 'Phạm Thuỳ Dung',
    username: 'dungpham_food',
    avatar:
      'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&h=100&fit=crop&crop=faces',
    postsCount: 24,
    subtitle: 'Reviewer tích cực',
  },
];

export const RightWidgets: React.FC<RightWidgetsProps> = ({
  onSelectTag,
  onSelectAuthor,
}) => {
  const { user: currentUser, isDemoMode, isAuthenticated } = useAuthStore();
  const [following, setFollowing] = useState<{ [key: string]: boolean }>({});
  const [trendingTags, setTrendingTags] = useState<TrendingTagItem[]>(
    isDemoMode ? DEFAULT_TRENDING_TAGS : []
  );
  const [topReviewers, setTopReviewers] = useState<TopReviewerItem[]>(
    isDemoMode ? DEFAULT_TOP_REVIEWERS : []
  );
  const [isLoadingTags, setIsLoadingTags] = useState(!isDemoMode);
  const [isLoadingReviewers, setIsLoadingReviewers] = useState(!isDemoMode);

  useEffect(() => {
    if (isDemoMode) {
      setTrendingTags(DEFAULT_TRENDING_TAGS);
      setTopReviewers(DEFAULT_TOP_REVIEWERS);
      setIsLoadingTags(false);
      setIsLoadingReviewers(false);
      return;
    }

    let cancelled = false;
    setIsLoadingTags(true);
    setIsLoadingReviewers(true);

    postService
      .getTrendingTags(8)
      .then((res) => {
        if (cancelled) return;
        const items = (res.data || []).map((item, index) => ({
          ...item,
          isHot: index < 2 || item.postsCount >= 5,
        }));
        setTrendingTags(items);
      })
      .catch((error) => {
        if (cancelled) return;
        if (isNetworkError(error)) {
          setTrendingTags(DEFAULT_TRENDING_TAGS);
        }
      })
      .finally(() => {
        if (!cancelled) {
          setIsLoadingTags(false);
        }
      });

    userService
      .getTopReviewers(5)
      .then((res) => {
        if (cancelled) return;
        const users = res.data || [];
        const mapped: TopReviewerItem[] = users.map((u) => ({
          id: u._id,
          name: u.fullName,
          username: u.username,
          avatar: u.avatarUrl,
          postsCount: u.postsCount ?? 0,
          subtitle: u.bio || `${u.followersCount ?? 0} người theo dõi`,
          isFollowing: Boolean(u.isFollowing),
        }));
        setTopReviewers(mapped);
        const initialFollowMap: Record<string, boolean> = {};
        mapped.forEach((m) => {
          initialFollowMap[m.id] = Boolean(m.isFollowing);
        });
        setFollowing(initialFollowMap);
      })
      .catch((error) => {
        if (cancelled) return;
        if (isNetworkError(error)) {
          setTopReviewers(DEFAULT_TOP_REVIEWERS);
        }
      })
      .finally(() => {
        if (!cancelled) {
          setIsLoadingReviewers(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [isDemoMode, isAuthenticated]);

  const toggleFollow = async (id: string, name: string) => {
    const isNowFollowed = !following[id];

    if (isDemoMode || !isObjectId(id)) {
      setFollowing((prev) => ({
        ...prev,
        [id]: isNowFollowed,
      }));
      toast.success(
        isNowFollowed ? `Đã theo dõi ${name}!` : `Đã hủy theo dõi ${name}`
      );
      return;
    }

    if (!isAuthenticated) {
      toast.info('Vui lòng đăng nhập để theo dõi người dùng');
      return;
    }

    setFollowing((prev) => ({
      ...prev,
      [id]: isNowFollowed,
    }));

    try {
      const res = await userService.toggleFollow(id);
      if (res.data) {
        setFollowing((prev) => ({
          ...prev,
          [id]: res.data!.isFollowing,
        }));
        toast.success(
          res.data.isFollowing ? `Đã theo dõi ${name}!` : `Đã hủy theo dõi ${name}`
        );
      }
    } catch (error) {
      setFollowing((prev) => ({
        ...prev,
        [id]: !isNowFollowed,
      }));
      toast.error(getApiErrorMessage(error, 'Không thể cập nhật trạng thái theo dõi'));
    }
  };

  return (
    <aside className="w-[320px] hidden lg:block space-y-6">
      {/* Trending Tags Widget */}
      <div className="bg-white dark:bg-[#151D2C] rounded-3xl p-5 border border-slate-100 dark:border-slate-800 shadow-sm transition-colors duration-150">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-rose-50 dark:bg-rose-950/40 text-brand-600 dark:text-rose-400 flex items-center justify-center">
              <Flame className="w-4 h-4 fill-brand-600 dark:fill-rose-400" />
            </div>
            <h3 className="font-bold text-slate-900 dark:text-slate-100 text-sm">
              Chủ đề thịnh hành
            </h3>
          </div>
          {trendingTags.length > 0 && (
            <button
              type="button"
              onClick={() => onSelectTag?.(trendingTags[0].tag)}
              className="text-xs font-semibold text-slate-500 dark:text-slate-400 hover:text-brand-600 dark:hover:text-rose-400 cursor-pointer"
            >
              Nổi bật
            </button>
          )}
        </div>

        <div className="space-y-1.5">
          {isLoadingTags ? (
            <div className="space-y-2 py-1">
              {[1, 2, 3, 4].map((skeleton) => (
                <div
                  key={skeleton}
                  className="h-11 rounded-xl bg-slate-100 dark:bg-slate-800/70 animate-pulse"
                />
              ))}
            </div>
          ) : trendingTags.length === 0 ? (
            <div className="text-xs text-slate-500 dark:text-slate-400 py-3 text-center">
              Chưa có chủ đề thịnh hành nào
            </div>
          ) : (
            trendingTags.map((item, idx) => (
              <div
                key={item.tag}
                onClick={() => {
                  onSelectTag?.(item.tag);
                  toast.info(`Lọc bài viết theo chủ đề #${item.tag}`);
                }}
                className="flex items-center justify-between group cursor-pointer p-2 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/60 transition"
              >
                <div className="flex items-center gap-2.5">
                  <span className="text-xs font-bold text-slate-500 dark:text-slate-400 w-5 tabular-nums">
                    #{idx + 1}
                  </span>
                  <div>
                    <div className="text-sm font-semibold text-slate-900 dark:text-slate-100 group-hover:text-brand-600 dark:group-hover:text-rose-400 transition">
                      #{item.tag}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                      {item.postsCount} bài viết
                    </div>
                  </div>
                </div>
                {item.isHot && (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-50 dark:bg-rose-950/40 text-brand-600 dark:text-rose-300 border border-rose-200 dark:border-rose-900/60">
                    HOT
                  </span>
                )}
              </div>
            ))
          )}
        </div>
      </div>

      {/* Top Reviewers Widget */}
      <div className="bg-white dark:bg-[#151D2C] rounded-3xl p-5 border border-slate-100 dark:border-slate-800 shadow-sm transition-colors duration-150">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400 flex items-center justify-center">
              <Crown className="w-4 h-4 fill-amber-500 text-amber-500" />
            </div>
            <h3 className="font-bold text-slate-900 dark:text-slate-100 text-sm">
              Reviewer nổi bật
            </h3>
          </div>
        </div>

        <div className="space-y-3.5">
          {isLoadingReviewers ? (
            <div className="space-y-3 py-1">
              {[1, 2, 3].map((skeleton) => (
                <div
                  key={skeleton}
                  className="h-11 rounded-xl bg-slate-100 dark:bg-slate-800/70 animate-pulse"
                />
              ))}
            </div>
          ) : topReviewers.length === 0 ? (
            <div className="text-xs text-slate-500 dark:text-slate-400 py-3 text-center">
              Chưa có dữ liệu reviewer nổi bật
            </div>
          ) : (
            topReviewers.map((reviewer) => {
              const isFollowed = Boolean(following[reviewer.id]);
              const isSelf = currentUser?._id === reviewer.id;
              return (
                <div key={reviewer.id} className="flex items-center justify-between gap-2">
                  <div
                    onClick={() => onSelectAuthor?.(reviewer.username)}
                    className="flex items-center gap-2.5 min-w-0 cursor-pointer"
                  >
                    <Avatar
                      src={reviewer.avatar}
                      name={reviewer.name}
                      size="md"
                      className="ring-2 ring-slate-100 dark:ring-slate-700"
                    />
                    <div className="min-w-0">
                      <div className="text-xs sm:text-sm font-bold text-slate-900 dark:text-slate-100 leading-tight truncate hover:underline">
                        {reviewer.name}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                        {reviewer.postsCount} bài viết • {reviewer.subtitle}
                      </div>
                    </div>
                  </div>

                  {!isSelf && (
                    <button
                      type="button"
                      onClick={() => toggleFollow(reviewer.id, reviewer.name)}
                      className={`min-h-[36px] px-3 py-1.5 rounded-xl text-xs font-bold transition-all shrink-0 flex items-center gap-1 ${
                        isFollowed
                          ? 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                          : 'bg-rose-50 dark:bg-rose-950/40 text-brand-600 dark:text-rose-300 hover:bg-rose-100 dark:hover:bg-rose-900/60'
                      }`}
                    >
                      {isFollowed ? (
                        <>
                          <UserCheck className="w-3.5 h-3.5" />
                          <span>Đã theo</span>
                        </>
                      ) : (
                        <>
                          <UserPlus className="w-3.5 h-3.5" />
                          <span>Theo dõi</span>
                        </>
                      )}
                    </button>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Quick Footer Links */}
      <div className="px-3 text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
        <div className="flex flex-wrap gap-x-3 gap-y-1.5 mb-2">
          <Link to="/about" className="hover:text-brand-600 dark:hover:text-rose-400 hover:underline">
            Về HUST-Food
          </Link>
          <Link to="/terms" className="hover:text-brand-600 dark:hover:text-rose-400 hover:underline">
            Điều khoản
          </Link>
          <Link to="/guidelines" className="hover:text-brand-600 dark:hover:text-rose-400 hover:underline">
            Quy tắc cộng đồng
          </Link>
          <Link to="/contact" className="hover:text-brand-600 dark:hover:text-rose-400 hover:underline">
            Liên hệ
          </Link>
        </div>
        <div>© 2026 HUST-Food Project • Cộng đồng Ẩm thực</div>
      </div>
    </aside>
  );
};
