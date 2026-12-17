import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Settings,
  Calendar,
  MapPin,
  Utensils,
  Bookmark,
  Grid,
  Heart,
  MessageCircle,
  MessageSquare,
  UserCheck,
  UserMinus,
  UserPlus,
  UtensilsCrossed,
  ChefHat,
  Layers,
  ArrowRight,
  Star,
  Clock,
} from 'lucide-react';
import { Button } from '@/components/common/Button';
import { Avatar } from '@/components/common/Avatar';
import { EmptyState } from '@/components/feedback/EmptyState';
import { ErrorState } from '@/components/feedback/ErrorState';
import { ProfileSkeleton } from '@/components/feedback/Skeleton';
import { User, FriendshipRelationStatus } from '@/types/user.types';
import { Post } from '@/types/post.types';
import { Place } from '@/types/place.types';
import { useAuthStore, DEMO_USER } from '@/stores/useAuthStore';
import { userService } from '@/services/userService';
import { friendService } from '@/services/friendService';
import { getApiErrorMessage, isNetworkError } from '@/services/axiosClient';
import { EditProfileModal } from '../components/EditProfileModal';
import { FollowersModal } from '../components/FollowersModal';
import { BookmarksList } from '../components/BookmarksList';
import { toast } from '@/components/feedback/Toast';
import { formatDate } from '@/utils/formatDate';
import { formatCurrency } from '@/utils/formatCurrency';
import { cn } from '@/utils/cn';
import { isObjectId } from '@/utils/isObjectId';
import { assertAuthenticated, navigateToLoginFromGuest } from '@/utils/guestGuard';

interface ProfilePageProps {
  username?: string;
  user?: User | null;
  onSelectPost?: (postId: string) => void;
  onSelectPlace?: (placeId: string) => void;
  onSelectUser?: (username: string) => void;
  onExploreMore?: () => void;
}

// Cover ảnh mặc định
const PROFILE_COVER =
  'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=1600&h=500&fit=crop';

const CATEGORY_LABELS: Record<string, string> = {
  STREET_FOOD: 'Ăn vặt vỉa hè',
  RESTAURANT: 'Nhà hàng / Cơm',
  CAFE: 'Cà phê & Trà',
  BAKERY: 'Tiệm bánh',
  BEVERAGE: 'Đồ uống',
};

const SAMPLE_USER_POSTS: Post[] = [
  {
    _id: 'post_u1',
    authorId: 'usr_hust_01',
    author: {
      _id: 'usr_hust_01',
      username: 'tuan_le',
      fullName: 'Lê Anh Tuấn',
      avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&h=150&fit=crop',
    },
    postType: 'EXPERIENCE',
    title: 'Review chi tiết Bún cá cay ngõ 33 Tạ Quang Bửu - Món ruột của dân CNTT',
    content: 'Nước dùng chua thanh đậm đà từ xương cá và me, chả cá thu rán giòn rụm không bị khô. Bát 35k đầy ú ụ cá, lòng cá và dọc mùng giòn sần sật. Chấm 9/10 điểm cho một buổi trưa no nê!',
    images: [
      'https://images.unsplash.com/photo-1594998893017-36147cbcae05?w=500&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=500&auto=format&fit=crop&q=80',
    ],
    tags: ['bun-ca-cay', 'ta-quang-buu', 'an-trua-hust'],
    metrics: {
      yummyCount: 148,
      commentsCount: 32,
      savesCount: 65,
    },
    status: 'PUBLISHED',
    isYummied: true,
    isBookmarked: true,
    createdAt: '2026-11-06T11:20:00Z',
  },
  {
    _id: 'post_u2',
    authorId: 'usr_hust_01',
    author: {
      _id: 'usr_hust_01',
      username: 'tuan_le',
      fullName: 'Lê Anh Tuấn',
      avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&h=150&fit=crop',
    },
    postType: 'RECIPE',
    title: 'Cách làm Cơm chiên dưa bò kim chi siêu nhanh trong phòng trọ',
    content: 'Tận dụng cơm nguội tối hôm qua và hộp kim chi siêu thị. Xào thịt bò lửa lớn cho mềm rồi đảo đều cùng cơm và dưa chua giòn sần sật. Mùi thơm nức mũi cả dãy trọ luôn!',
    images: [
      'https://images.unsplash.com/photo-1603133872878-684f208fb84b?w=500&auto=format&fit=crop&q=80',
    ],
    tags: ['com-rang-dua-bo', 'phong-tro', 'mon-ngon-de-lam'],
    recipeInfo: {
      cookingTimeMinutes: 15,
      estimatedCost: 35000,
      servings: 2,
      difficulty: 'EASY',
      ingredients: [],
      steps: [],
    },
    metrics: {
      yummyCount: 89,
      commentsCount: 14,
      savesCount: 42,
    },
    status: 'PUBLISHED',
    isYummied: false,
    isBookmarked: false,
    createdAt: '2026-10-28T18:45:00Z',
  },
];

const SAMPLE_USER_PLACES: Place[] = [
  {
    _id: 'p1',
    name: 'Bún Cá Cay Hải Phòng - Ngõ Tự Do',
    category: 'STREET_FOOD',
    address: 'Số 18 Ngõ Tự Do, Trần Đại Nghĩa, Hai Bà Trưng',
    coverImage: 'https://images.unsplash.com/photo-1594998893017-36147cbcae05?w=500&auto=format&fit=crop&q=80',
    priceRange: { min: 35000, max: 50000 },
    averageRatings: {
      taste: 4.8,
      price: 4.5,
      hygiene: 4.2,
      service: 4.4,
      overall: 4.8,
    },
    totalReviews: 86,
    createdAt: '2026-10-10',
  },
  {
    _id: 'p2',
    name: 'Cơm Niêu Singapore Kombo - Lê Thanh Nghị',
    category: 'RESTAURANT',
    address: '110 Lê Thanh Nghị, Bách Khoa, Hai Bà Trưng',
    coverImage: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=500&auto=format&fit=crop&q=80',
    priceRange: { min: 65000, max: 110000 },
    averageRatings: {
      taste: 4.6,
      price: 3.9,
      hygiene: 4.8,
      service: 4.5,
      overall: 4.5,
    },
    totalReviews: 124,
    createdAt: '2026-09-20',
  },
];

export const ProfilePage: React.FC<ProfilePageProps> = ({
  username,
  user: propUser,
  onSelectPost,
  onSelectPlace,
  onSelectUser,
  onExploreMore,
}) => {
  const navigate = useNavigate();
  const {
    user: currentAuthUser,
    isDemoMode,
    isAuthenticated,
    updateUser,
  } = useAuthStore();

  const targetUsername =
    username ||
    propUser?.username ||
    currentAuthUser?.username ||
    (isDemoMode ? DEMO_USER.username : undefined);

  const isOwnProfile = Boolean(
    (currentAuthUser && targetUsername && currentAuthUser.username === targetUsername) ||
      (!username && !propUser && (isAuthenticated || isDemoMode))
  );

  const [fetchedProfile, setFetchedProfile] = useState<User | null>(null);
  const [isLoadingProfile, setIsLoadingProfile] = useState<boolean>(
    Boolean(!isDemoMode && targetUsername && !propUser && !isOwnProfile)
  );
  const [profileNotFound, setProfileNotFound] = useState(false);
  const [profileError, setProfileError] = useState('');
  const [usingMockData, setUsingMockData] = useState(isDemoMode);

  const [activeTab, setActiveTab] = useState<'posts' | 'places' | 'bookmarks'>('posts');
  const [postFilter, setPostFilter] = useState<'ALL' | 'EXPERIENCE' | 'RECIPE'>('ALL');
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [followersModalTitle, setFollowersModalTitle] = useState<
    'Người theo dõi' | 'Đang theo dõi' | null
  >(null);

  const profileUser: User | null =
    propUser ||
    (isOwnProfile
      ? fetchedProfile || currentAuthUser || (isDemoMode ? DEMO_USER : null)
      : fetchedProfile ||
        (usingMockData && targetUsername
          ? {
              ...DEMO_USER,
              _id: `demo_${targetUsername}`,
              username: targetUsername,
              fullName: `@${targetUsername}`,
              bio: 'Thành viên cộng đồng ẩm thực Bách Khoa (Chế độ Demo)',
              followersCount: 42,
              followingCount: 18,
              postsCount: SAMPLE_USER_POSTS.length,
              isFollowing: false,
            }
          : null));

  const [isFollowing, setIsFollowing] = useState(Boolean(profileUser?.isFollowing));
  const [followersCount, setFollowersCount] = useState(profileUser?.followersCount ?? 0);
  const [friendshipStatus, setFriendshipStatus] = useState<FriendshipRelationStatus>(
    profileUser?.friendshipStatus || 'NONE'
  );
  const [isFriendBusy, setIsFriendBusy] = useState(false);

  const [userPosts, setUserPosts] = useState<Post[]>(
    isDemoMode ? SAMPLE_USER_POSTS : []
  );
  const [postsCursor, setPostsCursor] = useState<string | null>(null);
  const [hasMorePosts, setHasMorePosts] = useState(false);
  const [isLoadingPosts, setIsLoadingPosts] = useState(false);
  const [isLoadingMorePosts, setIsLoadingMorePosts] = useState(false);

  const [userPlaces, setUserPlaces] = useState<Place[]>(
    isDemoMode ? SAMPLE_USER_PLACES : []
  );
  const [placesCursor, setPlacesCursor] = useState<string | null>(null);
  const [hasMorePlaces, setHasMorePlaces] = useState(false);
  const [isLoadingPlaces, setIsLoadingPlaces] = useState(false);
  const [isLoadingMorePlaces, setIsLoadingMorePlaces] = useState(false);

  const [reloadTick, setReloadTick] = useState(0);

  useEffect(() => {
    setActiveTab('posts');
    setPostFilter('ALL');
  }, [targetUsername]);

  useEffect(() => {
    if (!profileUser) return;
    setIsFollowing(Boolean(profileUser.isFollowing));
    setFollowersCount(profileUser.followersCount ?? 0);
    setFriendshipStatus(profileUser.friendshipStatus || 'NONE');
  }, [
    profileUser?._id,
    profileUser?.isFollowing,
    profileUser?.followersCount,
    profileUser?.friendshipStatus,
  ]);

  useEffect(() => {
    if (!targetUsername) {
      setIsLoadingProfile(false);
      setIsLoadingPosts(false);
      setIsLoadingPlaces(false);
      return;
    }

    if (isDemoMode) {
      setUsingMockData(true);
      setFetchedProfile(null);
      setProfileNotFound(false);
      setProfileError('');
      setUserPosts(SAMPLE_USER_POSTS);
      setUserPlaces(SAMPLE_USER_PLACES);
      setHasMorePosts(false);
      setHasMorePlaces(false);
      setIsLoadingProfile(false);
      setIsLoadingPosts(false);
      setIsLoadingPlaces(false);
      return;
    }

    let cancelled = false;
    setProfileNotFound(false);
    setProfileError('');
    setIsLoadingProfile(!propUser && !isOwnProfile);
    setIsLoadingPosts(true);
    setIsLoadingPlaces(true);

    const fetchAll = async () => {
      try {
        const [profileRes, postsRes, placesRes] = await Promise.all([
          propUser
            ? Promise.resolve({ success: true, message: '', data: { user: propUser } })
            : isOwnProfile
            ? userService.getMe()
            : userService.getUserProfile(targetUsername),
          userService.getUserPosts(targetUsername, { postType: 'ALL', limit: 12 }),
          userService.getUserPlaces(targetUsername, { limit: 12 }),
        ]);

        if (cancelled) return;
        setUsingMockData(false);

        const resolvedUser = profileRes.data?.user;
        if (resolvedUser) {
          setFetchedProfile(resolvedUser);
          if (isOwnProfile) {
            updateUser(resolvedUser);
          }
          setIsFollowing(Boolean(resolvedUser.isFollowing));
          setFollowersCount(resolvedUser.followersCount ?? 0);
          setFriendshipStatus(resolvedUser.friendshipStatus || 'NONE');
        }

        setUserPosts(postsRes.data || []);
        setPostsCursor(postsRes.meta?.nextCursor || null);
        setHasMorePosts(Boolean(postsRes.meta?.hasMore));

        setUserPlaces(placesRes.data || []);
        setPlacesCursor(placesRes.meta?.nextCursor || null);
        setHasMorePlaces(Boolean(placesRes.meta?.hasMore));
      } catch (error) {
        if (cancelled) return;
        const status = (error as { response?: { status?: number } })?.response?.status;
        if (status === 404) {
          setProfileNotFound(true);
          setFetchedProfile(null);
        } else if (isNetworkError(error)) {
          setUsingMockData(true);
          setUserPosts(SAMPLE_USER_POSTS);
          setUserPlaces(SAMPLE_USER_PLACES);
          setHasMorePosts(false);
          setHasMorePlaces(false);
        } else {
          setProfileError(
            getApiErrorMessage(error, 'Không thể tải thông tin hồ sơ người dùng')
          );
        }
      } finally {
        if (!cancelled) {
          setIsLoadingProfile(false);
          setIsLoadingPosts(false);
          setIsLoadingPlaces(false);
        }
      }
    };

    fetchAll();
    return () => {
      cancelled = true;
    };
  }, [targetUsername, isDemoMode, isOwnProfile, propUser, reloadTick]);

  const handleLoadMorePosts = async () => {
    if (!targetUsername || !postsCursor || isLoadingMorePosts || usingMockData) return;
    setIsLoadingMorePosts(true);
    try {
      const res = await userService.getUserPosts(targetUsername, {
        postType: 'ALL',
        cursor: postsCursor,
        limit: 12,
      });
      const incoming = res.data || [];
      setUserPosts((prev) => {
        const ids = new Set(prev.map((p) => p._id));
        return [...prev, ...incoming.filter((p) => !ids.has(p._id))];
      });
      setPostsCursor(res.meta?.nextCursor || null);
      setHasMorePosts(Boolean(res.meta?.hasMore));
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Không thể tải thêm bài viết'));
    } finally {
      setIsLoadingMorePosts(false);
    }
  };

  const handleLoadMorePlaces = async () => {
    if (!targetUsername || !placesCursor || isLoadingMorePlaces || usingMockData) return;
    setIsLoadingMorePlaces(true);
    try {
      const res = await userService.getUserPlaces(targetUsername, {
        cursor: placesCursor,
        limit: 12,
      });
      const incoming = res.data || [];
      setUserPlaces((prev) => {
        const ids = new Set(prev.map((p) => p._id));
        return [...prev, ...incoming.filter((p) => !ids.has(p._id))];
      });
      setPlacesCursor(res.meta?.nextCursor || null);
      setHasMorePlaces(Boolean(res.meta?.hasMore));
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Không thể tải thêm quán đóng góp'));
    } finally {
      setIsLoadingMorePlaces(false);
    }
  };

  const handleToggleFollow = async () => {
    if (!assertAuthenticated()) return;
    if (!profileUser) return;

    if (usingMockData || !isObjectId(profileUser._id)) {
      const nextState = !isFollowing;
      setIsFollowing(nextState);
      setFollowersCount((prev) => (nextState ? prev + 1 : Math.max(0, prev - 1)));
      toast.success(
        nextState ? `Đang theo dõi ${profileUser.fullName}` : 'Đã hủy theo dõi'
      );
      return;
    }

    const prevFollowed = isFollowing;
    const prevCount = followersCount;
    setIsFollowing(!prevFollowed);
    setFollowersCount(prevFollowed ? Math.max(0, prevCount - 1) : prevCount + 1);

    try {
      const res = await userService.toggleFollow(profileUser._id);
      if (res.data) {
        setIsFollowing(res.data.isFollowing);
        setFollowersCount(res.data.followersCount);
        toast.success(
          res.data.isFollowing
            ? `Đang theo dõi ${profileUser.fullName}`
            : 'Đã hủy theo dõi'
        );
      }
    } catch (error) {
      setIsFollowing(prevFollowed);
      setFollowersCount(prevCount);
      toast.error(getApiErrorMessage(error, 'Không thể cập nhật trạng thái theo dõi'));
    }
  };

  const handleFriendAction = async () => {
    if (!assertAuthenticated()) return;
    if (!profileUser || !isObjectId(profileUser._id)) return;

    setIsFriendBusy(true);
    try {
      if (friendshipStatus === 'NONE') {
        const res = await friendService.sendRequest(profileUser._id);
        const next = res.data?.friendshipStatus || 'PENDING_SENT';
        setFriendshipStatus(next);
        toast.success(
          next === 'ACCEPTED'
            ? `Bạn và ${profileUser.fullName} đã trở thành bạn bè!`
            : `Đã gửi lời mời kết bạn tới ${profileUser.fullName}`
        );
      } else if (friendshipStatus === 'PENDING_RECEIVED') {
        const res = await friendService.acceptRequest(profileUser._id);
        setFriendshipStatus(res.data?.friendshipStatus || 'ACCEPTED');
        toast.success(`Bạn và ${profileUser.fullName} đã trở thành bạn bè!`);
      } else {
        await friendService.removeFriendship(profileUser._id);
        setFriendshipStatus('NONE');
        toast.info(
          friendshipStatus === 'ACCEPTED'
            ? `Đã hủy kết bạn với ${profileUser.fullName}`
            : 'Đã hủy lời mời kết bạn'
        );
      }
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Không thể cập nhật trạng thái kết bạn'));
    } finally {
      setIsFriendBusy(false);
    }
  };

  const handleMessageUser = () => {
    if (!assertAuthenticated()) return;
    if (!profileUser || !isObjectId(profileUser._id)) return;
    navigate(`/messages?userId=${encodeURIComponent(profileUser._id)}`);
  };

  if (!targetUsername && !isDemoMode) {
    return (
      <div className="max-w-3xl mx-auto py-8">
        <EmptyState
          icon="user"
          title="Bạn chưa đăng nhập"
          description="Đăng nhập để xem trang cá nhân, quản lý bài viết và danh sách quán ăn đã lưu của bạn."
          actionLabel="Đăng nhập ngay"
          onAction={() => navigateToLoginFromGuest()}
        />
      </div>
    );
  }

  if (isLoadingProfile && !profileUser) {
    return <ProfileSkeleton />;
  }

  if (profileNotFound) {
    return (
      <div className="max-w-3xl mx-auto py-8">
        <EmptyState
          icon="search"
          title="Không tìm thấy người dùng"
          description={`Tài khoản @${targetUsername} không tồn tại hoặc đã bị vô hiệu hóa.`}
          actionLabel="Về bảng tin"
          onAction={() => navigate('/')}
        />
      </div>
    );
  }

  if (profileError && !profileUser) {
    return (
      <div className="max-w-3xl mx-auto py-8">
        <ErrorState
          title="Không thể tải trang cá nhân"
          message={profileError}
          onRetry={() => setReloadTick((prev) => prev + 1)}
        />
      </div>
    );
  }

  if (!profileUser) {
    return <ProfileSkeleton />;
  }

  const filteredPosts = userPosts.filter((p) => {
    if (postFilter === 'ALL') return true;
    return p.postType === postFilter;
  });

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-12 animate-in fade-in duration-200">
      {/* 1. Profile Header Card */}
      <div className="bg-white dark:bg-[#151D2C] rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm overflow-hidden transition-colors duration-150">
        {/* Cover Banner — ảnh trang trí (User chưa có trường coverImage trong CSDL) */}
        <div className="relative h-36 sm:h-52 w-full overflow-hidden bg-rose-600">
          <img
            src={PROFILE_COVER}
            alt=""
            aria-hidden="true"
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-black/10 to-transparent" />
          <div className="absolute top-3 right-3 sm:top-4 sm:right-4 bg-black/35 backdrop-blur-md px-3 py-1.5 rounded-xl text-white text-xs font-semibold flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5" />
            <span>Khu vực Bách Khoa • Hà Nội</span>
          </div>
        </div>

        {/* Profile Info Row */}
        <div className="px-5 sm:px-8 pb-8 relative">
          {/* Hàng 1: Avatar (nhô lên ảnh bìa) + nút hành động (nằm hẳn dưới ảnh bìa) */}
          <div className="flex items-end justify-between gap-3">
            <div className="-mt-12 sm:-mt-16 relative z-10 shrink-0">
              <Avatar
                src={profileUser.avatarUrl}
                name={profileUser.fullName}
                size="xl"
                className="w-24 h-24 sm:w-32 sm:h-32 ring-4 ring-white dark:ring-[#151D2C] shadow-xl text-3xl"
              />
            </div>

            {/* Action buttons */}
            <div className="flex items-center gap-2.5 pt-3">
              {isOwnProfile ? (
                <Button
                  variant="outline"
                  size="md"
                  onClick={() => setIsEditModalOpen(true)}
                  leftIcon={<Settings className="w-4 h-4" />}
                  className="min-h-[44px]"
                >
                  <span className="sm:hidden">Sửa hồ sơ</span>
                  <span className="hidden sm:inline">Chỉnh sửa hồ sơ</span>
                </Button>
              ) : (
                <div className="flex flex-wrap items-center gap-2">
                  <Button
                    variant={friendshipStatus === 'ACCEPTED' ? 'outline' : 'primary'}
                    size="md"
                    isLoading={isFriendBusy}
                    onClick={handleFriendAction}
                    leftIcon={
                      friendshipStatus === 'ACCEPTED' ? (
                        <UserMinus className="w-4 h-4 text-slate-600 dark:text-slate-300" />
                      ) : friendshipStatus === 'PENDING_SENT' ? (
                        <Clock className="w-4 h-4" />
                      ) : (
                        <UserPlus className="w-4 h-4" />
                      )
                    }
                    className="min-h-[44px]"
                  >
                    {friendshipStatus === 'ACCEPTED'
                      ? 'Bạn bè'
                      : friendshipStatus === 'PENDING_SENT'
                        ? 'Đã gửi lời mời'
                        : friendshipStatus === 'PENDING_RECEIVED'
                          ? 'Chấp nhận kết bạn'
                          : 'Kết bạn'}
                  </Button>

                  <Button
                    variant="outline"
                    size="md"
                    onClick={handleMessageUser}
                    leftIcon={<MessageSquare className="w-4 h-4 text-blue-600 dark:text-blue-400" />}
                    className="min-h-[44px]"
                  >
                    Nhắn tin
                  </Button>

                  <Button
                    variant="outline"
                    size="md"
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
                </div>
              )}
            </div>
          </div>

          {/* Hàng 2: Tên & username — luôn nằm dưới ảnh bìa, không đè lên mép */}
          <div className="mt-3 mb-4">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">
                {profileUser.fullName}
              </h1>
              {profileUser.role === 'ADMIN' && (
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-rose-50 dark:bg-rose-950/40 text-brand-600 dark:text-rose-300 border border-rose-200 dark:border-rose-900/60">
                  Quản trị viên
                </span>
              )}
            </div>
            <div className="text-sm text-slate-500 dark:text-slate-400 font-medium">
              @{profileUser.username}
            </div>
          </div>

          {/* Bio text */}
          <div className="max-w-2xl text-sm text-slate-700 dark:text-slate-300 leading-relaxed mb-6">
            {profileUser.bio ||
              'Chưa có tiểu sử giới thiệu.'}
          </div>

          {/* Meta details & Stats Strip */}
          <div className="flex flex-wrap items-center justify-between gap-4 pt-6 border-t border-slate-100 dark:border-slate-800 text-xs">
            <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400 font-medium">
              <Calendar className="w-4 h-4 text-slate-400 dark:text-slate-500" />
              <span>
                Gia nhập từ{' '}
                {profileUser.createdAt ? formatDate(profileUser.createdAt) : 'gần đây'}
              </span>
            </div>

            {/* 3 Clickable Stats Counters */}
            <div className="grid grid-cols-3 w-full sm:w-auto sm:flex sm:items-center sm:gap-6 text-center sm:text-left whitespace-nowrap">
              <button
                type="button"
                onClick={() => setFollowersModalTitle('Người theo dõi')}
                className="min-h-[44px] flex flex-col sm:flex-row items-center justify-center gap-0.5 sm:gap-1.5 hover:text-brand-600 dark:hover:text-rose-400 transition group select-none"
              >
                <span className="font-extrabold text-slate-900 dark:text-slate-100 group-hover:text-brand-600 dark:group-hover:text-rose-400 text-sm">
                  {followersCount}
                </span>
                <span className="text-slate-500 dark:text-slate-400 font-medium">Người theo dõi</span>
              </button>

              <button
                type="button"
                onClick={() => setFollowersModalTitle('Đang theo dõi')}
                className="min-h-[44px] flex flex-col sm:flex-row items-center justify-center gap-0.5 sm:gap-1.5 hover:text-brand-600 dark:hover:text-rose-400 transition group select-none"
              >
                <span className="font-extrabold text-slate-900 dark:text-slate-100 group-hover:text-brand-600 dark:group-hover:text-rose-400 text-sm">
                  {profileUser.followingCount ?? 0}
                </span>
                <span className="text-slate-500 dark:text-slate-400 font-medium">Đang theo dõi</span>
              </button>

              <div className="min-h-[44px] flex flex-col sm:flex-row items-center justify-center gap-0.5 sm:gap-1.5">
                <span className="font-extrabold text-slate-900 dark:text-slate-100 text-sm">
                  {profileUser.postsCount ?? userPosts.length}
                </span>
                <span className="text-slate-500 dark:text-slate-400 font-medium">Bài viết</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Main Profile Tabs */}
      <div className="flex items-center gap-1 sm:gap-2 border-b border-slate-200 dark:border-slate-800 overflow-x-auto [scrollbar-width:none]">
        <button
          type="button"
          onClick={() => setActiveTab('posts')}
          className={cn(
            'min-h-[44px] pb-3.5 px-3 sm:px-4 font-bold text-xs sm:text-sm flex items-center gap-2 border-b-2 transition-all select-none whitespace-nowrap shrink-0',
            activeTab === 'posts'
              ? 'border-brand-600 text-brand-600 dark:border-rose-400 dark:text-rose-400'
              : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
          )}
        >
          <Grid className="w-4 h-4" />
          <span>Bài viết ({isLoadingPosts ? '...' : userPosts.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('places')}
          className={cn(
            'min-h-[44px] pb-3.5 px-3 sm:px-4 font-bold text-xs sm:text-sm flex items-center gap-2 border-b-2 transition-all select-none whitespace-nowrap shrink-0',
            activeTab === 'places'
              ? 'border-brand-600 text-brand-600 dark:border-rose-400 dark:text-rose-400'
              : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
          )}
        >
          <Utensils className="w-4 h-4" />
          <span>Quán đã đóng góp ({isLoadingPlaces ? '...' : userPlaces.length})</span>
        </button>

        {isOwnProfile && (
          <button
            type="button"
            onClick={() => setActiveTab('bookmarks')}
            className={cn(
              'min-h-[44px] pb-3.5 px-3 sm:px-4 font-bold text-xs sm:text-sm flex items-center gap-2 border-b-2 transition-all select-none whitespace-nowrap shrink-0',
              activeTab === 'bookmarks'
                ? 'border-brand-600 text-brand-600 dark:border-rose-400 dark:text-rose-400'
                : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
            )}
          >
            <Bookmark className="w-4 h-4" />
            <span>Mục đã lưu</span>
          </button>
        )}
      </div>

      {/* 3. Tab Contents */}
      {/* TAB 1: POSTS */}
      {activeTab === 'posts' && (
        <div className="space-y-4">
          {/* Sub Filters for Posts */}
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setPostFilter('ALL')}
              className={cn(
                'min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition',
                postFilter === 'ALL'
                  ? 'bg-slate-900 dark:bg-slate-700 text-white shadow-sm'
                  : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700'
              )}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>Tất cả bài viết</span>
            </button>
            <button
              onClick={() => setPostFilter('EXPERIENCE')}
              className={cn(
                'min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition',
                postFilter === 'EXPERIENCE'
                  ? 'bg-brand-600 text-white shadow-sm'
                  : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700'
              )}
            >
              <UtensilsCrossed className="w-3.5 h-3.5" />
              <span>Trải nghiệm quán</span>
            </button>
            <button
              onClick={() => setPostFilter('RECIPE')}
              className={cn(
                'min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition',
                postFilter === 'RECIPE'
                  ? 'bg-amber-500 text-white shadow-sm'
                  : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700'
              )}
            >
              <ChefHat className="w-3.5 h-3.5" />
              <span>Công thức nấu ăn</span>
            </button>
          </div>

          {/* Posts Grid */}
          {isLoadingPosts ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {[1, 2].map((skeleton) => (
                <div
                  key={skeleton}
                  className="h-64 rounded-2xl bg-white dark:bg-[#151D2C] border border-slate-100 dark:border-slate-800 animate-pulse p-5 space-y-3"
                >
                  <div className="h-4 w-1/3 rounded bg-slate-200 dark:bg-slate-700" />
                  <div className="h-5 w-3/4 rounded bg-slate-200 dark:bg-slate-700" />
                  <div className="h-28 rounded-xl bg-slate-200 dark:bg-slate-700" />
                </div>
              ))}
            </div>
          ) : filteredPosts.length === 0 ? (
            <EmptyState
              icon="food"
              title="Chưa có bài viết trong danh mục này"
              description="Hãy chia sẻ những quán ăn ngon quanh trường hoặc bí quyết nấu nướng tại phòng trọ nhé!"
            />
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {filteredPosts.map((post) => (
                  <div
                    key={post._id}
                    onClick={() => onSelectPost?.(post._id)}
                    className="bg-white dark:bg-[#151D2C] rounded-2xl p-5 border border-slate-100 dark:border-slate-800 shadow-sm hover:shadow-md transition cursor-pointer flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center gap-2 mb-2">
                        <span
                          className={cn(
                            'px-2.5 py-0.5 rounded-md text-[11px] font-bold flex items-center gap-1',
                            post.postType === 'RECIPE'
                              ? 'bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-900/60'
                              : 'bg-rose-50 dark:bg-rose-950/40 text-brand-600 dark:text-rose-300 border border-rose-200 dark:border-rose-900/60'
                          )}
                        >
                          {post.postType === 'RECIPE' ? (
                            <>
                              <ChefHat className="w-3 h-3" />
                              <span>Công thức</span>
                            </>
                          ) : (
                            <>
                              <UtensilsCrossed className="w-3 h-3" />
                              <span>Trải nghiệm</span>
                            </>
                          )}
                        </span>
                        <span className="text-[11px] text-slate-400 dark:text-slate-500">
                          {formatDate(post.createdAt)}
                        </span>
                      </div>

                      <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 line-clamp-2 mb-2 hover:text-brand-600 dark:hover:text-rose-400 transition">
                        {post.title}
                      </h3>
                      <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-3 mb-3 leading-relaxed">
                        {post.content}
                      </p>

                      {/* Image preview */}
                      {post.images && post.images.length > 0 && (
                        <div className="h-44 rounded-xl overflow-hidden mb-3 bg-slate-100 dark:bg-slate-800">
                          <img
                            src={post.images[0]}
                            alt={post.title}
                            className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                            loading="lazy"
                          />
                        </div>
                      )}
                    </div>

                    {/* Metrics footer */}
                    <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                      <div className="flex items-center gap-3">
                        <span className="flex items-center gap-1 text-brand-600 dark:text-rose-400 font-bold">
                          <Heart className="w-3.5 h-3.5 fill-brand-600 dark:fill-rose-400 text-brand-600 dark:text-rose-400" />
                          <span>{post.metrics?.yummyCount ?? 0}</span>
                        </span>
                        <span className="flex items-center gap-1">
                          <MessageCircle className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500" />
                          <span>{post.metrics?.commentsCount ?? 0}</span>
                        </span>
                      </div>
                      <span className="text-brand-600 dark:text-rose-400 font-semibold text-xs flex items-center gap-1">
                        <span>Xem bài viết</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              {hasMorePosts && (
                <div className="text-center pt-2">
                  <Button
                    variant="outline"
                    size="md"
                    onClick={handleLoadMorePosts}
                    isLoading={isLoadingMorePosts}
                    className="rounded-2xl"
                  >
                    Tải thêm bài viết
                  </Button>
                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* TAB 2: PLACES CONTRIBUTED */}
      {activeTab === 'places' && (
        <div>
          {isLoadingPlaces ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {[1, 2, 3].map((skeleton) => (
                <div
                  key={skeleton}
                  className="h-64 rounded-3xl bg-white dark:bg-[#151D2C] border border-slate-100 dark:border-slate-800 animate-pulse p-4 space-y-3"
                >
                  <div className="h-36 rounded-2xl bg-slate-200 dark:bg-slate-700" />
                  <div className="h-4 w-3/4 rounded bg-slate-200 dark:bg-slate-700" />
                  <div className="h-3 w-1/2 rounded bg-slate-200 dark:bg-slate-700" />
                </div>
              ))}
            </div>
          ) : userPlaces.length === 0 ? (
            <EmptyState
              icon="food"
              title="Chưa có quán ăn đóng góp"
              description={
                isOwnProfile
                  ? 'Bạn chưa đóng góp địa điểm ẩm thực nào lên bản đồ HUST-Food.'
                  : `${profileUser.fullName} chưa đóng góp địa điểm nào lên bản đồ.`
              }
              actionLabel={isOwnProfile ? 'Khám phá quán ăn ngay' : undefined}
              onAction={isOwnProfile ? onExploreMore : undefined}
            />
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {userPlaces.map((place) => (
                  <div
                    key={place._id}
                    onClick={() => onSelectPlace?.(place._id)}
                    className="group bg-white dark:bg-[#151D2C] rounded-3xl overflow-hidden border border-slate-100 dark:border-slate-800 shadow-sm hover:shadow-md transition-all cursor-pointer flex flex-col justify-between"
                  >
                    <div className="relative h-44 overflow-hidden bg-slate-100 dark:bg-slate-800">
                      <img
                        src={
                          place.coverImage ||
                          'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=500&auto=format&fit=crop&q=80'
                        }
                        alt={place.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        loading="lazy"
                      />
                      <div className="absolute top-3 left-3 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md px-2.5 py-1 rounded-lg text-[11px] font-bold text-slate-800 dark:text-slate-200 shadow-sm">
                        {CATEGORY_LABELS[place.category] || 'Quán ăn'}
                      </div>
                    </div>

                    <div className="p-5 flex-1 flex flex-col justify-between">
                      <div>
                        <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100 group-hover:text-brand-600 dark:group-hover:text-rose-400 transition line-clamp-1 mb-1.5">
                          {place.name}
                        </h4>
                        <div className="flex items-start gap-1.5 text-xs text-slate-500 dark:text-slate-400 line-clamp-1 mb-2">
                          <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                          <span>{place.address}</span>
                        </div>
                      </div>

                      <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
                        <div className="flex items-center gap-1 font-bold text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/40 px-2.5 py-1 rounded-lg border border-amber-200 dark:border-amber-900/60">
                          <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                          <span>{place.averageRatings?.overall?.toFixed(1) || '4.5'}</span>
                          <span className="text-[10px] text-amber-800 dark:text-amber-300 font-normal">
                            ({place.totalReviews || 0})
                          </span>
                        </div>

                        <div className="font-semibold text-slate-600 dark:text-slate-300">
                          {place.priceRange
                            ? `${formatCurrency(place.priceRange.min)} - ${formatCurrency(place.priceRange.max)}`
                            : 'Đang cập nhật'}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {hasMorePlaces && (
                <div className="text-center mt-6">
                  <Button
                    variant="outline"
                    size="md"
                    onClick={handleLoadMorePlaces}
                    isLoading={isLoadingMorePlaces}
                    className="rounded-2xl"
                  >
                    Tải thêm quán đóng góp
                  </Button>
                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* TAB 3: BOOKMARKS (SCR-07 / F05) */}
      {activeTab === 'bookmarks' && (
        <BookmarksList
          onSelectPlace={onSelectPlace}
          onSelectPost={onSelectPost}
          onExploreMore={onExploreMore}
        />
      )}

      {/* Edit Profile Modal */}
      {isOwnProfile && (
        <EditProfileModal
          isOpen={isEditModalOpen}
          onClose={() => setIsEditModalOpen(false)}
          user={profileUser}
          onProfileUpdated={(updated) => setFetchedProfile(updated)}
        />
      )}

      {/* Followers / Following Modal */}
      {followersModalTitle && (
        <FollowersModal
          isOpen={!!followersModalTitle}
          onClose={() => setFollowersModalTitle(null)}
          title={followersModalTitle}
          userId={profileUser._id}
          type={followersModalTitle === 'Người theo dõi' ? 'followers' : 'following'}
          onSelectUser={onSelectUser}
          onFollowChanged={() => setReloadTick((prev) => prev + 1)}
        />
      )}
    </div>
  );
};
