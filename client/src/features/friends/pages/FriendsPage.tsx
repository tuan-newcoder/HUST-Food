import React, { useEffect, useMemo, useState } from 'react';
import {
  Check,
  Clock,
  MessageSquare,
  Search,
  UserCheck,
  UserMinus,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { Avatar } from '@/components/common/Avatar';
import { Button } from '@/components/common/Button';
import { EmptyState } from '@/components/feedback/EmptyState';
import { ErrorState } from '@/components/feedback/ErrorState';
import { Skeleton } from '@/components/feedback/Skeleton';
import { toast } from '@/components/feedback/Toast';
import { useDebounce } from '@/hooks/useDebounce';
import { friendService, FriendUserItem } from '@/services/friendService';
import { getApiErrorMessage } from '@/services/axiosClient';
import { cn } from '@/utils/cn';
import { useFriendStore } from '../useFriendStore';

interface FriendsPageProps {
  onSelectUser: (username: string) => void;
  onStartChat: (userId: string) => void;
}

type FriendsTab = 'friends' | 'requests' | 'discover';

export const FriendsPage: React.FC<FriendsPageProps> = ({
  onSelectUser,
  onStartChat,
}) => {
  const {
    friends,
    incoming,
    outgoing,
    suggestions,
    isLoading,
    error,
    loadAll,
    searchSuggestions,
  } = useFriendStore();

  const [tab, setTab] = useState<FriendsTab>('friends');
  const [searchText, setSearchText] = useState('');
  const [busyIds, setBusyIds] = useState<Record<string, boolean>>({});
  const debouncedSearch = useDebounce(searchText.trim(), 300);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  useEffect(() => {
    if (tab === 'discover') {
      searchSuggestions(debouncedSearch);
    }
  }, [tab, debouncedSearch, searchSuggestions]);

  const setBusy = (id: string, val: boolean) =>
    setBusyIds((prev) => ({ ...prev, [id]: val }));

  const filteredFriends = useMemo(() => {
    if (!debouncedSearch) return friends;
    const q = debouncedSearch.toLowerCase();
    return friends.filter(
      (f) =>
        f.fullName.toLowerCase().includes(q) || f.username.toLowerCase().includes(q)
    );
  }, [friends, debouncedSearch]);

  const handleSendRequest = async (u: FriendUserItem) => {
    setBusy(u._id, true);
    try {
      const res = await friendService.sendRequest(u._id);
      const nextStatus = res.data?.friendshipStatus;
      toast.success(
        nextStatus === 'ACCEPTED'
          ? `Bạn và ${u.fullName} đã trở thành bạn bè!`
          : `Đã gửi lời mời kết bạn tới ${u.fullName}`
      );
      await loadAll();
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Không thể gửi lời mời kết bạn'));
    } finally {
      setBusy(u._id, false);
    }
  };

  const handleAccept = async (u: FriendUserItem) => {
    setBusy(u._id, true);
    try {
      await friendService.acceptRequest(u._id);
      toast.success(`Bạn và ${u.fullName} đã trở thành bạn bè!`);
      await loadAll();
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Không thể chấp nhận lời mời'));
    } finally {
      setBusy(u._id, false);
    }
  };

  const handleRemove = async (u: FriendUserItem, label: string) => {
    setBusy(u._id, true);
    try {
      await friendService.removeFriendship(u._id);
      toast.info(label);
      await loadAll();
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Thao tác thất bại'));
    } finally {
      setBusy(u._id, false);
    }
  };

  const tabs: { id: FriendsTab; label: string; badge?: number }[] = [
    { id: 'friends', label: 'Bạn bè', badge: friends.length },
    { id: 'requests', label: 'Lời mời kết bạn', badge: incoming.length },
    { id: 'discover', label: 'Tìm bạn bè' },
  ];

  return (
    <div className="max-w-4xl mx-auto flex flex-col gap-5 pb-12">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight flex items-center gap-2.5">
            <Users className="w-7 h-7 text-brand-600" />
            <span>Bạn bè &amp; Kết nối</span>
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Kết bạn với cộng đồng HUST-Food để rủ nhau đi ăn và trò chuyện trực tiếp
          </p>
        </div>
      </div>

      {/* Tabs + Search */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div role="tablist" className="flex flex-wrap gap-2">
          {tabs.map((item) => {
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setTab(item.id)}
                className={cn(
                  'min-h-[42px] px-4 rounded-xl text-xs sm:text-sm font-bold border flex items-center gap-2 transition',
                  active
                    ? 'bg-brand-600 text-white border-brand-600 shadow-sm'
                    : 'bg-white dark:bg-[#151D2C] text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                )}
              >
                <span>{item.label}</span>
                {typeof item.badge === 'number' && item.badge > 0 && (
                  <span
                    className={cn(
                      'px-1.5 py-0.5 rounded-full text-[11px] font-extrabold tabular-nums',
                      active
                        ? 'bg-white/20 text-white'
                        : 'bg-rose-50 dark:bg-rose-950/50 text-brand-600 dark:text-rose-300'
                    )}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {(tab === 'friends' || tab === 'discover') && (
          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              placeholder={tab === 'friends' ? 'Tìm trong bạn bè...' : 'Tìm theo tên, @username...'}
              className="w-full h-11 pl-9 pr-8 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#151D2C] text-xs sm:text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-brand-600"
            />
            {searchText && (
              <button
                type="button"
                onClick={() => setSearchText('')}
                aria-label="Xóa tìm kiếm"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        )}
      </div>

      {/* Content */}
      {isLoading ? (
        <div className="grid sm:grid-cols-2 gap-4">
          {[1, 2, 3, 4].map((n) => (
            <div
              key={n}
              className="p-4 rounded-2xl bg-white dark:bg-[#151D2C] border border-slate-200/80 dark:border-slate-800 flex items-center gap-3"
            >
              <Skeleton className="w-12 h-12 rounded-full shrink-0" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-4 w-32 rounded" />
                <Skeleton className="h-3 w-44 rounded" />
              </div>
            </div>
          ))}
        </div>
      ) : error ? (
        <ErrorState
          title="Không thể tải dữ liệu bạn bè"
          message={error}
          onRetry={loadAll}
        />
      ) : tab === 'friends' ? (
        filteredFriends.length === 0 ? (
          <EmptyState
            icon="user"
            title={searchText ? 'Không tìm thấy bạn bè khớp từ khóa' : 'Bạn chưa có người bạn nào'}
            description={
              searchText
                ? 'Thử tìm kiếm với tên hoặc username khác.'
                : 'Chuyển sang tab Tìm bạn bè để kết nối và trò chuyện cùng cộng đồng HUST-Food!'
            }
            actionLabel={searchText ? 'Xóa tìm kiếm' : 'Tìm bạn bè ngay'}
            onAction={() => (searchText ? setSearchText('') : setTab('discover'))}
          />
        ) : (
          <div className="grid sm:grid-cols-2 gap-4">
            {filteredFriends.map((u) => (
              <div
                key={u._id}
                className="p-4 rounded-2xl bg-white dark:bg-[#151D2C] border border-slate-200/80 dark:border-slate-800 flex items-center justify-between gap-3"
              >
                <div
                  onClick={() => onSelectUser(u.username)}
                  className="flex items-center gap-3 min-w-0 cursor-pointer group"
                >
                  <Avatar src={u.avatarUrl} name={u.fullName} size="lg" />
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-slate-900 dark:text-white truncate group-hover:text-brand-600 transition">
                      {u.fullName}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                      @{u.username}
                    </div>
                    {u.bio && (
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                        {u.bio}
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => onStartChat(u._id)}
                    leftIcon={<MessageSquare className="w-3.5 h-3.5" />}
                    className="min-h-[40px]"
                  >
                    Nhắn tin
                  </Button>
                  <button
                    type="button"
                    title="Hủy kết bạn"
                    aria-label={`Hủy kết bạn với ${u.fullName}`}
                    disabled={busyIds[u._id]}
                    onClick={() =>
                      handleRemove(u, `Đã hủy kết bạn với ${u.fullName}`)
                    }
                    className="min-w-[40px] min-h-[40px] rounded-xl border border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 flex items-center justify-center transition"
                  >
                    <UserMinus className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )
      ) : tab === 'requests' ? (
        <div className="space-y-6">
          {/* Incoming requests */}
          <section className="space-y-3">
            <h2 className="text-sm font-bold text-slate-700 dark:text-slate-200 uppercase tracking-wide">
              Lời mời nhận được ({incoming.length})
            </h2>
            {incoming.length === 0 ? (
              <div className="p-6 rounded-2xl bg-white dark:bg-[#151D2C] border border-slate-200/80 dark:border-slate-800 text-center text-sm text-slate-500 dark:text-slate-400">
                Hiện chưa có lời mời kết bạn nào gửi tới bạn.
              </div>
            ) : (
              <div className="grid sm:grid-cols-2 gap-4">
                {incoming.map((req) => (
                  <div
                    key={req._id}
                    className="p-4 rounded-2xl bg-white dark:bg-[#151D2C] border border-slate-200/80 dark:border-slate-800 flex items-center justify-between gap-3"
                  >
                    <div
                      onClick={() => onSelectUser(req.user.username)}
                      className="flex items-center gap-3 min-w-0 cursor-pointer group"
                    >
                      <Avatar src={req.user.avatarUrl} name={req.user.fullName} size="lg" />
                      <div className="min-w-0">
                        <div className="text-sm font-bold text-slate-900 dark:text-white truncate group-hover:text-brand-600 transition">
                          {req.user.fullName}
                        </div>
                        <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                          @{req.user.username}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <Button
                        variant="primary"
                        size="sm"
                        isLoading={busyIds[req.user._id]}
                        onClick={() => handleAccept(req.user)}
                        leftIcon={<Check className="w-3.5 h-3.5" />}
                        className="min-h-[40px]"
                      >
                        Chấp nhận
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        disabled={busyIds[req.user._id]}
                        onClick={() =>
                          handleRemove(
                            req.user,
                            `Đã từ chối lời mời của ${req.user.fullName}`
                          )
                        }
                        className="min-h-[40px]"
                      >
                        Từ chối
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Outgoing requests */}
          {outgoing.length > 0 && (
            <section className="space-y-3">
              <h2 className="text-sm font-bold text-slate-700 dark:text-slate-200 uppercase tracking-wide">
                Đã gửi lời mời ({outgoing.length})
              </h2>
              <div className="grid sm:grid-cols-2 gap-4">
                {outgoing.map((req) => (
                  <div
                    key={req._id}
                    className="p-4 rounded-2xl bg-white dark:bg-[#151D2C] border border-slate-200/80 dark:border-slate-800 flex items-center justify-between gap-3"
                  >
                    <div
                      onClick={() => onSelectUser(req.user.username)}
                      className="flex items-center gap-3 min-w-0 cursor-pointer"
                    >
                      <Avatar src={req.user.avatarUrl} name={req.user.fullName} size="md" />
                      <div className="min-w-0">
                        <div className="text-sm font-bold text-slate-900 dark:text-white truncate">
                          {req.user.fullName}
                        </div>
                        <div className="text-xs text-slate-500 dark:text-slate-400 truncate flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          <span>Đang chờ phản hồi</span>
                        </div>
                      </div>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={busyIds[req.user._id]}
                      onClick={() => handleRemove(req.user, 'Đã hủy lời mời kết bạn')}
                      className="min-h-[40px]"
                    >
                      Hủy lời mời
                    </Button>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      ) : suggestions.length === 0 ? (
        <EmptyState
          icon="search"
          title="Không có gợi ý kết bạn phù hợp"
          description={
            searchText
              ? 'Thử nhập tên hoặc username khác.'
              : 'Bạn đã gửi lời mời hoặc kết bạn với tất cả thành viên gợi ý.'
          }
        />
      ) : (
        <div className="grid sm:grid-cols-2 gap-4">
          {suggestions.map((u) => (
            <div
              key={u._id}
              className="p-4 rounded-2xl bg-white dark:bg-[#151D2C] border border-slate-200/80 dark:border-slate-800 flex items-center justify-between gap-3"
            >
              <div
                onClick={() => onSelectUser(u.username)}
                className="flex items-center gap-3 min-w-0 cursor-pointer group"
              >
                <Avatar src={u.avatarUrl} name={u.fullName} size="lg" />
                <div className="min-w-0">
                  <div className="text-sm font-bold text-slate-900 dark:text-white truncate group-hover:text-brand-600 transition">
                    {u.fullName}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                    @{u.username} • {u.postsCount ?? 0} bài viết
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <Button
                  variant="primary"
                  size="sm"
                  isLoading={busyIds[u._id]}
                  onClick={() => handleSendRequest(u)}
                  leftIcon={<UserPlus className="w-3.5 h-3.5" />}
                  className="min-h-[40px]"
                >
                  Kết bạn
                </Button>
                <button
                  type="button"
                  title="Nhắn tin"
                  aria-label={`Nhắn tin cho ${u.fullName}`}
                  onClick={() => onStartChat(u._id)}
                  className="min-w-[40px] min-h-[40px] rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:text-brand-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 flex items-center justify-center transition"
                >
                  <MessageSquare className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Keep unused UserCheck reference clean if not needed */}
      <span className="hidden" aria-hidden="true">
        <UserCheck className="w-0 h-0" />
      </span>
    </div>
  );
};
