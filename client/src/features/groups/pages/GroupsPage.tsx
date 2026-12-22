import React, { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  FileText,
  Lock,
  LogOut,
  MapPin,
  Plus,
  PlusCircle,
  Search,
  UserPlus,
  Users,
} from 'lucide-react';
import { Button } from '@/components/common/Button';
import { Modal } from '@/components/common/Modal';
import { EmptyState } from '@/components/feedback/EmptyState';
import { Skeleton } from '@/components/feedback/Skeleton';
import { toast } from '@/components/feedback/Toast';
import { CreatePostModal } from '@/features/posts/components/CreatePostModal';
import { PostCard } from '@/features/posts/components/PostCard';
import { useDebounce } from '@/hooks/useDebounce';
import { getApiErrorMessage } from '@/services/axiosClient';
import { GroupItem, groupService } from '@/services/groupService';
import { postService } from '@/services/postService';
import { useAuthStore } from '@/stores/useAuthStore';
import { Post } from '@/types/post.types';
import { cn } from '@/utils/cn';
import { assertAuthenticated } from '@/utils/guestGuard';

interface GroupsPageProps {
  onSelectPost?: (postId: string) => void;
  onSelectAuthor?: (username: string) => void;
  onSelectPlace?: (placeId: string) => void;
}

export const GroupsPage: React.FC<GroupsPageProps> = ({
  onSelectPost,
  onSelectAuthor,
  onSelectPlace,
}) => {
  const { isAuthenticated } = useAuthStore();
  const [searchParams, setSearchParams] = useSearchParams();
  const selectedGroupId = searchParams.get('groupId');

  const [scope, setScope] = useState<'all' | 'mine'>('all');
  const [query, setQuery] = useState('');
  const debouncedQuery = useDebounce(query.trim(), 300);

  const [groups, setGroups] = useState<GroupItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [busyGroupId, setBusyGroupId] = useState<string | null>(null);

  // Create Group modal state
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [area, setArea] = useState('Quanh Bách Khoa');
  const [isPrivate, setIsPrivate] = useState(false);
  const [isCreating, setIsCreating] = useState(false);

  // Active Group Detail & Feed state
  const [activeGroup, setActiveGroup] = useState<GroupItem | null>(null);
  const [groupPosts, setGroupPosts] = useState<Post[]>([]);
  const [isLoadingPosts, setIsLoadingPosts] = useState(false);
  const [isCreatePostOpen, setIsCreatePostOpen] = useState(false);

  const loadGroups = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await groupService.listGroups({
        q: debouncedQuery || undefined,
        scope: isAuthenticated ? scope : 'all',
      });
      setGroups(res.data || []);
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Không thể tải danh sách hội nhóm'));
    } finally {
      setIsLoading(false);
    }
  }, [debouncedQuery, scope, isAuthenticated]);

  useEffect(() => {
    if (!selectedGroupId) {
      setActiveGroup(null);
      loadGroups();
    }
  }, [selectedGroupId, loadGroups]);

  // Load selected group + its posts
  useEffect(() => {
    if (!selectedGroupId) return;
    let cancelled = false;
    setIsLoadingPosts(true);

    Promise.all([
      groupService.getGroupById(selectedGroupId),
      postService.getFeed({ groupId: selectedGroupId, limit: 20 }),
    ])
      .then(([gRes, pRes]) => {
        if (cancelled) return;
        setActiveGroup(gRes.data || null);
        setGroupPosts(pRes.data || []);
      })
      .catch((err) => {
        if (!cancelled) {
          toast.error(getApiErrorMessage(err, 'Không thể tải bảng tin của nhóm'));
        }
      })
      .finally(() => {
        if (!cancelled) setIsLoadingPosts(false);
      });

    return () => {
      cancelled = true;
    };
  }, [selectedGroupId]);

  const handleOpenGroup = (group: GroupItem) => {
    setActiveGroup(group);
    setSearchParams({ groupId: group._id });
  };

  const handleBackToList = () => {
    setActiveGroup(null);
    setGroupPosts([]);
    setSearchParams({});
  };

  const handleCreateGroup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!assertAuthenticated()) return;
    if (name.trim().length < 2) {
      toast.warning('Tên nhóm cần ít nhất 2 ký tự');
      return;
    }

    setIsCreating(true);
    try {
      const res = await groupService.createGroup({
        name: name.trim(),
        description: description.trim(),
        area: area.trim() || 'Quanh Bách Khoa',
        isPrivate,
      });
      if (res.data) {
        setGroups((prev) => [res.data!, ...prev]);
        setIsCreateOpen(false);
        setName('');
        setDescription('');
        setIsPrivate(false);
        toast.success(`Đã tạo nhóm "${res.data.name}"!`);
        handleOpenGroup(res.data);
      }
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Không thể tạo nhóm mới'));
    } finally {
      setIsCreating(false);
    }
  };

  const handleJoin = async (group: GroupItem, e?: React.MouseEvent) => {
    e?.stopPropagation();
    if (!assertAuthenticated()) return;
    setBusyGroupId(group._id);
    try {
      const res = await groupService.joinGroup(group._id);
      if (res.data) {
        setGroups((prev) => prev.map((g) => (g._id === group._id ? res.data! : g)));
        if (activeGroup?._id === group._id) setActiveGroup(res.data);
        toast.success(`Đã tham gia nhóm "${group.name}"`);
      }
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Không thể tham gia nhóm'));
    } finally {
      setBusyGroupId(null);
    }
  };

  const handleLeave = async (group: GroupItem, e?: React.MouseEvent) => {
    e?.stopPropagation();
    if (!assertAuthenticated()) return;
    setBusyGroupId(group._id);
    try {
      const res = await groupService.leaveGroup(group._id);
      if (res.data) {
        setGroups((prev) => prev.map((g) => (g._id === group._id ? res.data! : g)));
        if (activeGroup?._id === group._id) setActiveGroup(res.data);
        toast.info(`Đã rời nhóm "${group.name}"`);
      }
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Không thể rời nhóm'));
    } finally {
      setBusyGroupId(null);
    }
  };

  const handlePostCreatedInGroup = (newPost: Post) => {
    setGroupPosts((prev) => [newPost, ...prev]);
    if (activeGroup) {
      setActiveGroup({ ...activeGroup, postsCount: activeGroup.postsCount + 1 });
    }
  };

  // ==================== VIEW 2: GROUP FEED ====================
  if (selectedGroupId && activeGroup) {
    const isBusy = busyGroupId === activeGroup._id;

    return (
      <div className="max-w-3xl mx-auto flex flex-col gap-6 pb-12">
        <button
          type="button"
          onClick={handleBackToList}
          className="self-start min-h-[40px] px-3 rounded-xl text-sm font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 inline-flex items-center gap-2 transition"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Quay lại danh sách nhóm</span>
        </button>

        {/* Group Banner */}
        <section className="bg-white dark:bg-[#151D2C] border border-slate-200/80 dark:border-slate-800 rounded-3xl overflow-hidden shadow-sm">
          <div className="relative h-44 sm:h-52 bg-slate-100 dark:bg-slate-800">
            <img
              src={activeGroup.coverImage}
              alt={activeGroup.name}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-900/70 via-transparent to-transparent" />
          </div>

          <div className="p-5 sm:p-6 flex flex-col gap-4">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                  {activeGroup.name}
                </h1>
                <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-medium text-slate-500 dark:text-slate-400">
                  <span className="inline-flex items-center gap-1">
                    <Users className="w-4 h-4 text-brand-600 dark:text-rose-400" />
                    {activeGroup.membersCount} thành viên
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <FileText className="w-4 h-4 text-amber-500" />
                    {activeGroup.postsCount} bài đăng
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="w-4 h-4" />
                    {activeGroup.area}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {activeGroup.isMember ? (
                  <>
                    <Button
                      onClick={() => {
                        if (assertAuthenticated()) setIsCreatePostOpen(true);
                      }}
                      leftIcon={<PlusCircle className="w-4 h-4" />}
                    >
                      Đăng bài vào nhóm
                    </Button>
                    {!activeGroup.isOwner && (
                      <Button
                        variant="outline"
                        disabled={isBusy}
                        onClick={() => handleLeave(activeGroup)}
                        title="Rời nhóm"
                      >
                        <LogOut className="w-4 h-4" />
                      </Button>
                    )}
                  </>
                ) : (
                  <Button
                    isLoading={isBusy}
                    onClick={() => handleJoin(activeGroup)}
                    leftIcon={<UserPlus className="w-4 h-4" />}
                  >
                    Tham gia nhóm để đăng bài
                  </Button>
                )}
              </div>
            </div>

            {activeGroup.description && (
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {activeGroup.description}
              </p>
            )}
          </div>
        </section>

        {/* Group Posts Feed */}
        {isLoadingPosts ? (
          <div className="space-y-4">
            <Skeleton className="h-56 w-full rounded-3xl" />
            <Skeleton className="h-56 w-full rounded-3xl" />
          </div>
        ) : groupPosts.length === 0 ? (
          <EmptyState
            icon="food"
            title="Nhóm chưa có bài đăng nào"
            description="Hãy là người đầu tiên chia sẻ bài review quán ngon vào hội nhóm này!"
            actionLabel={activeGroup.isMember ? 'Đăng bài ngay' : 'Tham gia nhóm'}
            onAction={() => {
              if (!assertAuthenticated()) return;
              if (activeGroup.isMember) {
                setIsCreatePostOpen(true);
              } else {
                handleJoin(activeGroup);
              }
            }}
          />
        ) : (
          <div className="space-y-5">
            {groupPosts.map((post) => (
              <PostCard
                key={post._id}
                post={post}
                onSelectPost={onSelectPost}
                onSelectAuthor={onSelectAuthor}
                onSelectPlace={onSelectPlace}
                onDeletePost={(deletedId) =>
                  setGroupPosts((prev) => prev.filter((p) => p._id !== deletedId))
                }
                onPostUpdated={(updated) =>
                  setGroupPosts((prev) =>
                    prev.map((p) => (p._id === updated._id ? updated : p))
                  )
                }
              />
            ))}
          </div>
        )}

        <CreatePostModal
          isOpen={isCreatePostOpen}
          onClose={() => setIsCreatePostOpen(false)}
          onPostCreated={handlePostCreatedInGroup}
          initialMode="TAG_PLACE"
          defaultGroupId={activeGroup._id}
          defaultGroupName={activeGroup.name}
        />
      </div>
    );
  }

  // ==================== VIEW 1: GROUP DIRECTORY ====================
  return (
    <div className="flex flex-col gap-6 pb-12">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight flex items-center gap-2.5">
          <Users className="w-7 h-7 text-brand-600" />
          <span>Hội nhóm theo kiểu quán</span>
        </h1>
        <Button
          onClick={() => {
            if (assertAuthenticated()) setIsCreateOpen(true);
          }}
          leftIcon={<Plus className="w-4 h-4" />}
        >
          Tạo nhóm mới
        </Button>
      </div>

      {/* Search & Filters */}
      <section className="bg-white dark:bg-[#151D2C] border border-slate-200/80 dark:border-slate-800 rounded-2xl p-4 flex flex-col gap-3">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Tìm nhóm theo kiểu quán, tên món, khu vực (vd: vỉa hè, cafe, cơm sinh viên...)"
              className="w-full h-11 pl-10 pr-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/80 text-sm text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-brand-600"
            />
          </div>

          {isAuthenticated && (
            <div className="flex items-center gap-1.5 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl shrink-0">
              <button
                type="button"
                onClick={() => setScope('all')}
                className={cn(
                  'px-3.5 py-2 rounded-lg text-xs font-bold transition',
                  scope === 'all'
                    ? 'bg-white dark:bg-slate-700 text-brand-600 dark:text-rose-300 shadow-sm'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900'
                )}
              >
                Khám phá nhóm
              </button>
              <button
                type="button"
                onClick={() => setScope('mine')}
                className={cn(
                  'px-3.5 py-2 rounded-lg text-xs font-bold transition',
                  scope === 'mine'
                    ? 'bg-white dark:bg-slate-700 text-brand-600 dark:text-rose-300 shadow-sm'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900'
                )}
              >
                Nhóm của tôi
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Group Grid */}
      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <Skeleton key={n} className="h-64 w-full rounded-2xl" />
          ))}
        </div>
      ) : groups.length === 0 ? (
        <EmptyState
          icon={<Users className="w-8 h-8" />}
          title="Chưa tìm thấy nhóm phù hợp"
          description="Hãy thử đổi từ khóa tìm kiếm hoặc tự tạo một hội nhóm mới theo kiểu quán bạn thích!"
          actionLabel="Tạo nhóm ngay"
          onAction={() => {
            if (assertAuthenticated()) setIsCreateOpen(true);
          }}
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {groups.map((g) => {
            const isBusy = busyGroupId === g._id;

            return (
              <article
                key={g._id}
                onClick={() => handleOpenGroup(g)}
                className="cursor-pointer bg-white dark:bg-[#151D2C] border border-slate-200/80 dark:border-slate-800 rounded-2xl overflow-hidden flex flex-col justify-between transition shadow-sm hover:shadow-md hover:-translate-y-0.5"
              >
                <div>
                  <div className="relative h-36 bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <img
                      src={g.coverImage}
                      alt={g.name}
                      className="w-full h-full object-cover"
                    />
                    {g.isPrivate && (
                      <span className="absolute top-2.5 right-2.5 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-slate-900/75 text-white inline-flex items-center gap-1">
                        <Lock className="w-3 h-3" /> Riêng tư
                      </span>
                    )}
                  </div>

                  <div className="p-4">
                    <h3 className="text-base font-bold text-slate-900 dark:text-white line-clamp-1">
                      {g.name}
                    </h3>
                    <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                      <span className="inline-flex items-center gap-1">
                        <FileText className="w-3.5 h-3.5 text-amber-500" />
                        {g.postsCount} bài viết
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Users className="w-3.5 h-3.5 text-brand-600 dark:text-rose-400" />
                        {g.membersCount} thành viên
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5" />
                        {g.area}
                      </span>
                    </div>
                    {g.description && (
                      <p className="mt-2 text-xs text-slate-600 dark:text-slate-300 line-clamp-2 leading-relaxed">
                        {g.description}
                      </p>
                    )}
                  </div>
                </div>

                <div className="px-4 pb-4 pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    className="flex-1"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleOpenGroup(g);
                    }}
                  >
                    Xem bài đăng
                  </Button>
                  {!g.isMember && (
                    <Button
                      size="sm"
                      variant="primary"
                      isLoading={isBusy}
                      onClick={(e) => handleJoin(g, e)}
                      leftIcon={<UserPlus className="w-3.5 h-3.5" />}
                    >
                      Tham gia
                    </Button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Create Group Modal */}
      <Modal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        title="Tạo hội nhóm theo kiểu quán"
        maxWidth="md"
      >
        <form onSubmit={handleCreateGroup} className="space-y-4">
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
            Tên nhóm *
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ví dụ: Hội Quán Ăn Vỉa Hè Ngon Hà Nội"
              className="mt-1.5 w-full h-11 px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-brand-600"
            />
          </label>

          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
            Khu vực
            <input
              type="text"
              value={area}
              onChange={(e) => setArea(e.target.value)}
              placeholder="Quanh Bách Khoa, Hoàn Kiếm..."
              className="mt-1.5 w-full h-11 px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-brand-600"
            />
          </label>

          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
            Mô tả nhóm
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Ví dụ: Nơi tổng hợp các bài review quán ăn vỉa hè ngon, bổ, rẻ..."
              className="mt-1.5 w-full p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-brand-600"
            />
          </label>

          <label className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={isPrivate}
              onChange={(e) => setIsPrivate(e.target.checked)}
              className="w-4 h-4 accent-rose-600"
            />
            Nhóm riêng tư (chỉ thành viên mới nhìn thấy)
          </label>

          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsCreateOpen(false)}
            >
              Hủy
            </Button>
            <Button type="submit" isLoading={isCreating}>
              Tạo nhóm
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
