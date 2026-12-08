import React, { useEffect, useState } from 'react';
import { Modal } from '@/components/common/Modal';
import { Avatar } from '@/components/common/Avatar';
import { Button } from '@/components/common/Button';
import { UserCheck, UserPlus, Users, Loader2 } from 'lucide-react';
import { User } from '@/types/user.types';
import { toast } from '@/components/feedback/Toast';
import { userService } from '@/services/userService';
import { getApiErrorMessage, isNetworkError } from '@/services/axiosClient';
import { useAuthStore } from '@/stores/useAuthStore';
import { isObjectId } from '@/utils/isObjectId';

export interface FollowersModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: 'Người theo dõi' | 'Đang theo dõi';
  userId?: string;
  type?: 'followers' | 'following';
  users?: User[];
  onSelectUser?: (username: string) => void;
  onFollowChanged?: () => void;
}

const SAMPLE_FOLLOWERS: User[] = [
  {
    _id: 'usr_f1',
    username: 'minh_nguyen',
    fullName: 'Nguyễn Quang Minh',
    email: 'minh.nq@hust.edu.vn',
    avatarUrl: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=120&h=120&fit=crop',
    bio: 'Reviewer bún bò Tạ Quang Bửu • K65 CTTN',
    role: 'USER',
    status: 'ACTIVE',
    followersCount: 89,
    followingCount: 120,
    postsCount: 14,
    isFollowing: true,
    createdAt: '2026-09-01',
  },
  {
    _id: 'usr_f2',
    username: 'thao_linh',
    fullName: 'Trần Thảo Linh',
    email: 'linh.tt@hust.edu.vn',
    avatarUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=120&h=120&fit=crop',
    bio: 'Chuyên gia săn deal quán cà phê học bài HUST ☕',
    role: 'USER',
    status: 'ACTIVE',
    followersCount: 230,
    followingCount: 95,
    postsCount: 28,
    isFollowing: false,
    createdAt: '2026-08-15',
  },
  {
    _id: 'usr_f3',
    username: 'hoang_nam',
    fullName: 'Lê Hoàng Nam',
    email: 'nam.lh@hust.edu.vn',
    avatarUrl: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=120&h=120&fit=crop',
    bio: 'Ăn hết các quán cơm bình dân quanh Lê Thanh Nghị 🍚',
    role: 'USER',
    status: 'ACTIVE',
    followersCount: 54,
    followingCount: 62,
    postsCount: 8,
    isFollowing: true,
    createdAt: '2026-10-02',
  },
];

export const FollowersModal: React.FC<FollowersModalProps> = ({
  isOpen,
  onClose,
  title,
  userId,
  type,
  users,
  onSelectUser,
  onFollowChanged,
}) => {
  const { user: currentAuthUser, isDemoMode, isAuthenticated } = useAuthStore();
  const resolvedType = type ?? (title === 'Người theo dõi' ? 'followers' : 'following');

  const [list, setList] = useState<User[]>(users || SAMPLE_FOLLOWERS);
  const [usingMockData, setUsingMockData] = useState(
    Boolean(isDemoMode || !userId || !isObjectId(userId))
  );
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);

  useEffect(() => {
    if (!isOpen) return;

    if (users) {
      setUsingMockData(true);
      setList(users);
      setIsLoading(false);
      setErrorMessage('');
      setHasMore(false);
      return;
    }

    if (isDemoMode || !userId || !isObjectId(userId)) {
      setUsingMockData(true);
      setList(SAMPLE_FOLLOWERS);
      setIsLoading(false);
      setErrorMessage('');
      setHasMore(false);
      return;
    }

    let cancelled = false;
    setIsLoading(true);
    setErrorMessage('');
    setNextCursor(null);
    setHasMore(false);

    const request =
      resolvedType === 'followers'
        ? userService.getFollowers(userId, { limit: 20 })
        : userService.getFollowing(userId, { limit: 20 });

    request
      .then((res) => {
        if (cancelled) return;
        setUsingMockData(false);
        setList(res.data || []);
        setNextCursor(res.meta?.nextCursor || null);
        setHasMore(Boolean(res.meta?.hasMore));
      })
      .catch((error) => {
        if (cancelled) return;
        if (isNetworkError(error)) {
          setUsingMockData(true);
          setList(SAMPLE_FOLLOWERS);
          setHasMore(false);
        } else {
          setErrorMessage(
            getApiErrorMessage(error, 'Không thể tải danh sách người dùng')
          );
          setList([]);
        }
      })
      .finally(() => {
        if (!cancelled) {
          setIsLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [isOpen, userId, resolvedType, isDemoMode, users]);

  const handleLoadMore = async () => {
    if (!userId || !nextCursor || isLoadingMore || usingMockData) return;
    setIsLoadingMore(true);
    try {
      const res =
        resolvedType === 'followers'
          ? await userService.getFollowers(userId, { cursor: nextCursor, limit: 20 })
          : await userService.getFollowing(userId, { cursor: nextCursor, limit: 20 });

      const incoming = res.data || [];
      setList((prev) => {
        const ids = new Set(prev.map((u) => u._id));
        return [...prev, ...incoming.filter((u) => !ids.has(u._id))];
      });
      setNextCursor(res.meta?.nextCursor || null);
      setHasMore(Boolean(res.meta?.hasMore));
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Không thể tải thêm danh sách'));
    } finally {
      setIsLoadingMore(false);
    }
  };

  const handleToggleFollow = async (targetUserId: string, currentStatus?: boolean) => {
    if (usingMockData || !isObjectId(targetUserId)) {
      setList((prev) =>
        prev.map((u) =>
          u._id === targetUserId
            ? {
                ...u,
                isFollowing: !currentStatus,
                followersCount: currentStatus
                  ? Math.max(0, u.followersCount - 1)
                  : u.followersCount + 1,
              }
            : u
        )
      );
      toast.success(currentStatus ? 'Đã hủy theo dõi' : 'Đã theo dõi thành công!');
      return;
    }

    if (!isAuthenticated) {
      toast.info('Vui lòng đăng nhập để theo dõi người dùng');
      return;
    }

    // Optimistic UI update
    setList((prev) =>
      prev.map((u) =>
        u._id === targetUserId
          ? {
              ...u,
              isFollowing: !currentStatus,
              followersCount: currentStatus
                ? Math.max(0, (u.followersCount || 0) - 1)
                : (u.followersCount || 0) + 1,
            }
          : u
      )
    );

    try {
      const res = await userService.toggleFollow(targetUserId);
      if (res.data) {
        setList((prev) =>
          prev.map((u) =>
            u._id === targetUserId
              ? {
                  ...u,
                  isFollowing: res.data!.isFollowing,
                  followersCount: res.data!.followersCount,
                }
              : u
          )
        );
        onFollowChanged?.();
        toast.success(
          res.data.isFollowing ? 'Đã theo dõi thành công!' : 'Đã hủy theo dõi'
        );
      }
    } catch (error) {
      // Revert on failure
      setList((prev) =>
        prev.map((u) =>
          u._id === targetUserId
            ? {
                ...u,
                isFollowing: currentStatus,
                followersCount: currentStatus
                  ? (u.followersCount || 0) + 1
                  : Math.max(0, (u.followersCount || 0) - 1),
              }
            : u
        )
      );
      toast.error(getApiErrorMessage(error, 'Không thể cập nhật trạng thái theo dõi'));
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={
        <div className="flex items-center gap-2">
          <Users className="w-5 h-5 text-brand-600 dark:text-rose-400" />
          <span className="text-slate-900 dark:text-slate-100">{title}</span>
        </div>
      }
      maxWidth="md"
    >
      <div className="divide-y divide-slate-100 dark:divide-slate-800 max-h-[60vh] overflow-y-auto">
        {isLoading ? (
          <div className="py-10 flex flex-col items-center justify-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <Loader2 className="w-5 h-5 animate-spin text-brand-600" />
            <span>Đang tải danh sách...</span>
          </div>
        ) : errorMessage ? (
          <div className="text-center py-8 text-xs text-red-500 dark:text-red-400">
            {errorMessage}
          </div>
        ) : list.length === 0 ? (
          <div className="text-center py-8 text-xs text-slate-400 dark:text-slate-500">
            Chưa có người dùng nào trong danh sách này
          </div>
        ) : (
          <>
            {list.map((u) => {
              const isSelf = currentAuthUser?._id === u._id;
              return (
                <div
                  key={u._id}
                  className="py-3 flex items-center justify-between gap-3 hover:bg-slate-50/60 dark:hover:bg-slate-800/60 rounded-xl px-2 transition"
                >
                  <div
                    onClick={() => {
                      if (onSelectUser) {
                        onClose();
                        onSelectUser(u.username);
                      }
                    }}
                    className={`flex items-center gap-3 min-w-0 ${onSelectUser ? 'cursor-pointer' : ''}`}
                  >
                    <Avatar src={u.avatarUrl} name={u.fullName} size="md" />
                    <div className="min-w-0 text-left">
                      <div className="text-sm font-bold text-slate-900 dark:text-slate-100 truncate hover:underline">
                        {u.fullName}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                        @{u.username}
                      </div>
                      {u.bio && (
                        <div className="text-[11px] text-slate-400 dark:text-slate-500 truncate mt-0.5">
                          {u.bio}
                        </div>
                      )}
                    </div>
                  </div>

                  {!isSelf && (
                    <Button
                      variant={u.isFollowing ? 'outline' : 'primary'}
                      size="sm"
                      onClick={() => handleToggleFollow(u._id, u.isFollowing)}
                      leftIcon={
                        u.isFollowing ? (
                          <UserCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                        ) : (
                          <UserPlus className="w-3.5 h-3.5" />
                        )
                      }
                    >
                      {u.isFollowing ? 'Đang theo dõi' : 'Theo dõi'}
                    </Button>
                  )}
                </div>
              );
            })}

            {hasMore && (
              <div className="pt-3 text-center">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleLoadMore}
                  isLoading={isLoadingMore}
                >
                  Tải thêm
                </Button>
              </div>
            )}
          </>
        )}
      </div>
    </Modal>
  );
};

