import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCheck,
  Loader2,
  MessageSquare,
  Search,
  Send,
  UserPlus,
  X,
} from 'lucide-react';
import { Avatar } from '@/components/common/Avatar';
import { Button } from '@/components/common/Button';
import { EmptyState } from '@/components/feedback/EmptyState';
import { ErrorState } from '@/components/feedback/ErrorState';
import { Skeleton } from '@/components/feedback/Skeleton';
import { toast } from '@/components/feedback/Toast';
import { useAuthStore } from '@/stores/useAuthStore';
import { useFriendStore } from '@/features/friends/useFriendStore';
import { formatTimeAgo } from '@/utils/formatDate';
import { cn } from '@/utils/cn';
import { useMessageStore } from '../useMessageStore';

interface MessagesPageProps {
  onSelectUser: (username: string) => void;
  onOpenFriends: () => void;
}

export const MessagesPage: React.FC<MessagesPageProps> = ({
  onSelectUser,
  onOpenFriends,
}) => {
  const [searchParams, setSearchParams] = useSearchParams();
  const targetUserId = searchParams.get('userId');

  const { user } = useAuthStore();
  const { friends, suggestions, loadAll: loadFriends } = useFriendStore();
  const {
    conversations,
    activePeerId,
    activePeer,
    messages,
    hasMore,
    isLoadingConversations,
    isLoadingMessages,
    isLoadingOlder,
    isSending,
    error,
    loadConversations,
    openConversation,
    loadOlderMessages,
    sendMessage,
    clearActiveConversation,
  } = useMessageStore();

  const [searchText, setSearchText] = useState('');
  const [draft, setDraft] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    loadConversations();
    loadFriends();
  }, [loadConversations, loadFriends]);

  useEffect(() => {
    if (targetUserId) {
      openConversation(targetUserId);
      setSearchParams({}, { replace: true });
    }
  }, [targetUserId, openConversation, setSearchParams]);

  // Chọn cuộc trò chuyện đầu tiên trên desktop nếu chưa chọn ai
  useEffect(() => {
    if (
      !targetUserId &&
      !activePeerId &&
      conversations.length > 0 &&
      typeof window !== 'undefined' &&
      window.innerWidth >= 768
    ) {
      openConversation(conversations[0].peer._id);
    }
  }, [targetUserId, activePeerId, conversations, openConversation]);

  // Tự cuộn xuống tin nhắn mới nhất
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length, activePeerId]);

  const filteredConversations = useMemo(() => {
    if (!searchText.trim()) return conversations;
    const q = searchText.toLowerCase();
    return conversations.filter(
      (c) =>
        c.peer.fullName.toLowerCase().includes(q) ||
        c.peer.username.toLowerCase().includes(q)
    );
  }, [conversations, searchText]);

  // Bạn bè & thành viên chưa có đoạn chat để bắt đầu nhanh cuộc trò chuyện mới
  const startableContacts = useMemo(() => {
    const existingIds = new Set(conversations.map((c) => c.peer._id));
    const merged = [...friends, ...suggestions];
    const seen = new Set<string>();
    const q = searchText.trim().toLowerCase();
    return merged.filter((u) => {
      if (existingIds.has(u._id) || seen.has(u._id) || u._id === user?._id) return false;
      seen.add(u._id);
      if (!q) return true;
      return (
        u.fullName.toLowerCase().includes(q) || u.username.toLowerCase().includes(q)
      );
    });
  }, [conversations, friends, suggestions, searchText, user?._id]);

  const handleSend = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!draft.trim() || isSending) return;
    const content = draft;
    setDraft('');
    const ok = await sendMessage(content);
    if (!ok) {
      setDraft(content);
      toast.error('Không thể gửi tin nhắn, vui lòng thử lại');
    }
  };

  return (
    <div className="max-w-5xl mx-auto h-[calc(100vh-140px)] min-h-[520px] bg-white dark:bg-[#151D2C] rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-sm overflow-hidden flex">
      {/* Left Pane: Conversations + Contacts */}
      <aside
        aria-label="Danh sách trò chuyện"
        className={cn(
          'w-full md:w-80 lg:w-[340px] border-r border-slate-200/80 dark:border-slate-800 flex flex-col shrink-0',
          activePeerId ? 'hidden md:flex' : 'flex'
        )}
      >
        <div className="p-4 border-b border-slate-100 dark:border-slate-800 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h1 className="text-lg font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <MessageSquare className="w-5 h-5 text-brand-600" />
              <span>Tin nhắn</span>
            </h1>
            <button
              type="button"
              onClick={onOpenFriends}
              className="min-h-[36px] px-2.5 rounded-xl text-xs font-semibold text-brand-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 flex items-center gap-1 transition"
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>Bạn bè</span>
            </button>
          </div>

          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              placeholder="Tìm cuộc trò chuyện hoặc bạn bè..."
              className="w-full h-10 pl-9 pr-8 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-brand-600"
            />
            {searchText && (
              <button
                type="button"
                onClick={() => setSearchText('')}
                aria-label="Xóa tìm kiếm"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800/80">
          {isLoadingConversations ? (
            <div className="p-4 space-y-3">
              {[1, 2, 3].map((n) => (
                <div key={n} className="flex items-center gap-3">
                  <Skeleton className="w-11 h-11 rounded-full shrink-0" />
                  <div className="flex-1 space-y-1.5">
                    <Skeleton className="h-3.5 w-28 rounded" />
                    <Skeleton className="h-3 w-40 rounded" />
                  </div>
                </div>
              ))}
            </div>
          ) : error && conversations.length === 0 ? (
            <div className="p-4">
              <ErrorState title="Lỗi tải hộp thư" message={error} onRetry={loadConversations} />
            </div>
          ) : (
            <>
              {filteredConversations.map((c) => {
                const isSelected = activePeerId === c.peer._id;
                const isMineLast = c.lastMessage.senderId === user?._id;
                return (
                  <button
                    key={c.conversationKey}
                    type="button"
                    onClick={() => openConversation(c.peer._id)}
                    className={cn(
                      'w-full text-left px-4 py-3 flex items-center gap-3 transition',
                      isSelected
                        ? 'bg-rose-50/80 dark:bg-rose-950/30'
                        : 'hover:bg-slate-50 dark:hover:bg-slate-800/60'
                    )}
                  >
                    <Avatar src={c.peer.avatarUrl} name={c.peer.fullName} size="md" />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-bold text-slate-900 dark:text-white truncate">
                          {c.peer.fullName}
                        </span>
                        <span className="text-[11px] text-slate-400 shrink-0">
                          {formatTimeAgo(c.lastMessage.createdAt)}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-2 mt-0.5">
                        <span
                          className={cn(
                            'text-xs truncate',
                            c.unreadCount > 0
                              ? 'font-bold text-slate-900 dark:text-white'
                              : 'text-slate-500 dark:text-slate-400'
                          )}
                        >
                          {isMineLast ? `Bạn: ${c.lastMessage.content}` : c.lastMessage.content}
                        </span>
                        {c.unreadCount > 0 && (
                          <span className="min-w-[20px] h-5 px-1.5 rounded-full bg-brand-600 text-white text-[10px] font-bold flex items-center justify-center shrink-0 tabular-nums">
                            {c.unreadCount}
                          </span>
                        )}
                      </div>
                    </div>
                  </button>
                );
              })}

              {/* Bạn bè / Gợi ý bắt đầu chat mới */}
              {startableContacts.length > 0 && (
                <div className="pt-2">
                  <div className="px-4 py-2 text-[11px] font-bold uppercase tracking-wide text-slate-400 dark:text-slate-500 bg-slate-50/80 dark:bg-slate-900/40">
                    Bắt đầu trò chuyện mới
                  </div>
                  {startableContacts.slice(0, 8).map((u) => (
                    <button
                      key={u._id}
                      type="button"
                      onClick={() => openConversation(u._id)}
                      className={cn(
                        'w-full text-left px-4 py-2.5 flex items-center gap-3 hover:bg-slate-50 dark:hover:bg-slate-800/60 transition',
                        activePeerId === u._id && 'bg-rose-50/80 dark:bg-rose-950/30'
                      )}
                    >
                      <Avatar src={u.avatarUrl} name={u.fullName} size="sm" />
                      <div className="min-w-0 flex-1">
                        <div className="text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-100 truncate">
                          {u.fullName}
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                          @{u.username}
                        </div>
                      </div>
                      <span className="text-[11px] font-semibold text-brand-600 dark:text-rose-400">
                        Nhắn tin
                      </span>
                    </button>
                  ))}
                </div>
              )}

              {filteredConversations.length === 0 && startableContacts.length === 0 && (
                <div className="p-6 text-center text-xs text-slate-500 dark:text-slate-400">
                  Chưa có cuộc trò chuyện nào.
                </div>
              )}
            </>
          )}
        </div>
      </aside>

      {/* Right Pane: Active Chat Thread */}
      <section
        aria-label="Khung trò chuyện"
        className={cn(
          'flex-1 flex flex-col min-w-0',
          !activePeerId ? 'hidden md:flex' : 'flex'
        )}
      >
        {!activePeerId ? (
          <div className="flex-1 flex items-center justify-center p-6">
            <EmptyState
              icon="user"
              title="Chọn một cuộc trò chuyện"
              description="Chọn người bạn ở danh sách bên trái hoặc sang mục Bạn bè để nhắn tin rủ nhau đi ăn."
              actionLabel="Xem danh sách bạn bè"
              onAction={onOpenFriends}
            />
          </div>
        ) : (
          <>
            {/* Chat Header */}
            <header className="px-4 py-3 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3 bg-white dark:bg-[#151D2C]">
              <div className="flex items-center gap-3 min-w-0">
                <button
                  type="button"
                  onClick={clearActiveConversation}
                  aria-label="Quay lại danh sách trò chuyện"
                  className="md:hidden min-w-[40px] min-h-[40px] rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center"
                >
                  <ArrowLeft className="w-5 h-5" />
                </button>
                {activePeer ? (
                  <div
                    onClick={() => onSelectUser(activePeer.username)}
                    className="flex items-center gap-3 min-w-0 cursor-pointer group"
                  >
                    <Avatar
                      src={activePeer.avatarUrl}
                      name={activePeer.fullName}
                      size="md"
                    />
                    <div className="min-w-0">
                      <div className="text-sm font-bold text-slate-900 dark:text-white truncate group-hover:text-brand-600 transition">
                        {activePeer.fullName}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                        @{activePeer.username}
                      </div>
                    </div>
                  </div>
                ) : (
                  <Skeleton className="h-9 w-40 rounded-xl" />
                )}
              </div>

              {activePeer && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onSelectUser(activePeer.username)}
                >
                  Trang cá nhân
                </Button>
              )}
            </header>

            {/* Message History */}
            <div className="flex-1 overflow-y-auto px-4 py-4 space-y-2.5 bg-slate-50/50 dark:bg-[#0B0F19]/40">
              {hasMore && (
                <div className="text-center pb-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    isLoading={isLoadingOlder}
                    onClick={loadOlderMessages}
                  >
                    Tải tin nhắn cũ hơn
                  </Button>
                </div>
              )}

              {isLoadingMessages ? (
                <div className="h-full flex items-center justify-center text-xs text-slate-400 gap-2">
                  <Loader2 className="w-4 h-4 animate-spin text-brand-600" />
                  <span>Đang tải tin nhắn...</span>
                </div>
              ) : messages.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center text-xs text-slate-500 dark:text-slate-400 px-6">
                  <MessageSquare className="w-8 h-8 text-slate-300 dark:text-slate-600 mb-2" />
                  <p>
                    Hãy gửi lời chào đầu tiên tới{' '}
                    <b className="text-slate-700 dark:text-slate-200">
                      {activePeer?.fullName || 'bạn mới'}
                    </b>
                    !
                  </p>
                </div>
              ) : (
                messages.map((msg, idx) => {
                  const isMine = msg.senderId === user?._id;
                  const isLast = idx === messages.length - 1;
                  return (
                    <div
                      key={msg._id}
                      className={cn(
                        'flex flex-col max-w-[78%]',
                        isMine ? 'ml-auto items-end' : 'mr-auto items-start'
                      )}
                    >
                      <div
                        className={cn(
                          'px-3.5 py-2.5 rounded-2xl text-xs sm:text-sm leading-relaxed whitespace-pre-wrap break-words',
                          isMine
                            ? 'bg-brand-600 text-white rounded-br-md shadow-sm'
                            : 'bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 border border-slate-200/80 dark:border-slate-700 rounded-bl-md'
                        )}
                      >
                        {msg.content}
                      </div>
                      <div className="flex items-center gap-1 mt-1 px-1 text-[10px] text-slate-400 dark:text-slate-500">
                        <span>{formatTimeAgo(msg.createdAt)}</span>
                        {isMine && isLast && msg.isRead && (
                          <span className="inline-flex items-center gap-0.5 text-emerald-600 dark:text-emerald-400 font-semibold">
                            • <CheckCheck className="w-3 h-3" /> Đã xem
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Composer */}
            <form
              onSubmit={handleSend}
              className="p-3 sm:p-4 border-t border-slate-100 dark:border-slate-800 bg-white dark:bg-[#151D2C] flex items-end gap-2.5"
            >
              <textarea
                rows={1}
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSend();
                  }
                }}
                placeholder="Nhập tin nhắn... (Enter để gửi)"
                className="flex-1 min-h-[44px] max-h-28 resize-none px-4 py-2.5 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs sm:text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-brand-600"
              />
              <Button
                type="submit"
                variant="primary"
                isLoading={isSending}
                disabled={!draft.trim()}
                aria-label="Gửi tin nhắn"
                leftIcon={<Send className="w-4 h-4" />}
                className="min-h-[44px] shrink-0"
              >
                <span className="hidden sm:inline">Gửi</span>
              </Button>
            </form>
          </>
        )}
      </section>
    </div>
  );
};
