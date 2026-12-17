import { create } from 'zustand';
import {
  ChatConversationItem,
  ChatMessageItem,
  ChatUserSummary,
  messageService,
} from '@/services/messageService';
import { getApiErrorMessage } from '@/services/axiosClient';

interface MessageState {
  conversations: ChatConversationItem[];
  totalUnread: number;
  activePeerId: string | null;
  activePeer: ChatUserSummary | null;
  messages: ChatMessageItem[];
  nextCursor: string | null;
  hasMore: boolean;
  isLoadingConversations: boolean;
  isLoadingMessages: boolean;
  isLoadingOlder: boolean;
  isSending: boolean;
  error: string;
  loadUnreadCount: () => Promise<void>;
  loadConversations: () => Promise<void>;
  openConversation: (peerId: string) => Promise<void>;
  loadOlderMessages: () => Promise<void>;
  sendMessage: (content: string) => Promise<boolean>;
  clearActiveConversation: () => void;
  handleIncomingMessage: (msg: ChatMessageItem, myUserId: string) => void;
  handleMessagesRead: (byUserId: string) => void;
  reset: () => void;
}

const calcTotalUnread = (convs: ChatConversationItem[]) =>
  convs.reduce((sum, c) => sum + c.unreadCount, 0);

export const useMessageStore = create<MessageState>((set, get) => ({
  conversations: [],
  totalUnread: 0,
  activePeerId: null,
  activePeer: null,
  messages: [],
  nextCursor: null,
  hasMore: false,
  isLoadingConversations: false,
  isLoadingMessages: false,
  isLoadingOlder: false,
  isSending: false,
  error: '',

  loadUnreadCount: async () => {
    try {
      const res = await messageService.getUnreadCount();
      if (typeof res.data?.unreadCount === 'number') {
        set({ totalUnread: res.data.unreadCount });
      }
    } catch {
      // Bỏ qua lỗi nền
    }
  },

  loadConversations: async () => {
    set({ isLoadingConversations: true, error: '' });
    try {
      const res = await messageService.getConversations();
      const conversations = res.data?.conversations || [];
      set({
        conversations,
        totalUnread: res.data?.totalUnread ?? calcTotalUnread(conversations),
        isLoadingConversations: false,
      });
    } catch (err) {
      set({
        isLoadingConversations: false,
        error: getApiErrorMessage(err, 'Không thể tải hộp thư tin nhắn'),
      });
    }
  },

  openConversation: async (peerId: string) => {
    set({
      activePeerId: peerId,
      isLoadingMessages: true,
      error: '',
    });
    try {
      const res = await messageService.getMessages(peerId, { limit: 30 });
      const data = res.data as unknown as {
        peer?: ChatUserSummary;
        messages?: ChatMessageItem[];
      };
      const peer = data?.peer || null;
      const messages = data?.messages || [];
      const meta = res.meta as { nextCursor?: string | null; hasMore?: boolean } | undefined;

      set((state) => {
        const updatedConvs = state.conversations.map((c) =>
          c.peer._id === peerId ? { ...c, unreadCount: 0 } : c
        );
        return {
          activePeer: peer,
          messages,
          nextCursor: meta?.nextCursor || null,
          hasMore: Boolean(meta?.hasMore),
          conversations: updatedConvs,
          totalUnread: calcTotalUnread(updatedConvs),
          isLoadingMessages: false,
        };
      });
    } catch (err) {
      set({
        isLoadingMessages: false,
        error: getApiErrorMessage(err, 'Không thể tải cuộc trò chuyện'),
      });
    }
  },

  loadOlderMessages: async () => {
    const { activePeerId, nextCursor, hasMore, isLoadingOlder } = get();
    if (!activePeerId || !nextCursor || !hasMore || isLoadingOlder) return;
    set({ isLoadingOlder: true });
    try {
      const res = await messageService.getMessages(activePeerId, {
        cursor: nextCursor,
        limit: 30,
      });
      const older =
        (res.data as unknown as { messages?: ChatMessageItem[] })?.messages || [];
      const meta = res.meta as { nextCursor?: string | null; hasMore?: boolean } | undefined;
      set((state) => {
        const seen = new Set(state.messages.map((m) => m._id));
        const merged = [...older.filter((m) => !seen.has(m._id)), ...state.messages];
        return {
          messages: merged,
          nextCursor: meta?.nextCursor || null,
          hasMore: Boolean(meta?.hasMore),
          isLoadingOlder: false,
        };
      });
    } catch {
      set({ isLoadingOlder: false });
    }
  },

  sendMessage: async (content: string) => {
    const { activePeerId } = get();
    const trimmed = content.trim();
    if (!activePeerId || !trimmed) return false;

    set({ isSending: true });
    try {
      const res = await messageService.sendMessage(activePeerId, trimmed);
      const created = res.data?.message;
      if (created) {
        set((state) => {
          const already = state.messages.some((m) => m._id === created._id);
          const nextMessages = already ? state.messages : [...state.messages, created];
          const peerInfo = state.activePeer;

          let nextConvs = [...state.conversations];
          const idx = nextConvs.findIndex((c) => c.peer._id === activePeerId);
          const updatedItem: ChatConversationItem | null =
            idx >= 0
              ? {
                  ...nextConvs[idx],
                  lastMessage: {
                    _id: created._id,
                    senderId: created.senderId,
                    recipientId: created.recipientId,
                    content: created.content,
                    isRead: created.isRead,
                    createdAt: created.createdAt,
                  },
                }
              : peerInfo
                ? {
                    conversationKey: created.conversationKey,
                    peer: peerInfo,
                    lastMessage: {
                      _id: created._id,
                      senderId: created.senderId,
                      recipientId: created.recipientId,
                      content: created.content,
                      isRead: created.isRead,
                      createdAt: created.createdAt,
                    },
                    unreadCount: 0,
                  }
                : null;

          if (updatedItem) {
            if (idx >= 0) nextConvs.splice(idx, 1);
            nextConvs = [updatedItem, ...nextConvs];
          }

          return {
            messages: nextMessages,
            conversations: nextConvs,
            isSending: false,
          };
        });
      } else {
        set({ isSending: false });
      }
      return true;
    } catch {
      set({ isSending: false });
      return false;
    }
  },

  clearActiveConversation: () =>
    set({
      activePeerId: null,
      activePeer: null,
      messages: [],
      nextCursor: null,
      hasMore: false,
    }),

  handleIncomingMessage: (msg, myUserId) => {
    const peerId =
      msg.senderId === myUserId ? msg.recipientId : msg.senderId;
    const { activePeerId } = get();
    const isViewingPeer = activePeerId === peerId;

    set((state) => {
      const nextMessages =
        isViewingPeer && !state.messages.some((m) => m._id === msg._id)
          ? [...state.messages, msg]
          : state.messages;

      let nextConvs = [...state.conversations];
      const idx = nextConvs.findIndex((c) => c.peer._id === peerId);
      const isUnreadIncoming = msg.recipientId === myUserId && !isViewingPeer;

      if (idx >= 0) {
        const existing = nextConvs[idx];
        const updated: ChatConversationItem = {
          ...existing,
          lastMessage: {
            _id: msg._id,
            senderId: msg.senderId,
            recipientId: msg.recipientId,
            content: msg.content,
            isRead: msg.isRead,
            createdAt: msg.createdAt,
          },
          unreadCount: isUnreadIncoming ? existing.unreadCount + 1 : 0,
        };
        nextConvs.splice(idx, 1);
        nextConvs = [updated, ...nextConvs];
      } else if (msg.sender && msg.senderId === peerId) {
        nextConvs = [
          {
            conversationKey: msg.conversationKey,
            peer: msg.sender,
            lastMessage: {
              _id: msg._id,
              senderId: msg.senderId,
              recipientId: msg.recipientId,
              content: msg.content,
              isRead: msg.isRead,
              createdAt: msg.createdAt,
            },
            unreadCount: isUnreadIncoming ? 1 : 0,
          },
          ...nextConvs,
        ];
      }

      const nextUnread =
        nextConvs.length > 0
          ? calcTotalUnread(nextConvs)
          : isUnreadIncoming
            ? state.totalUnread + 1
            : state.totalUnread;

      return {
        messages: nextMessages,
        conversations: nextConvs,
        totalUnread: nextUnread,
      };
    });

    // Nếu đang mở thẳng khung chat đó và nhận tin mới từ đối phương -> đánh dấu đã đọc ở server
    if (isViewingPeer && msg.senderId === peerId) {
      messageService.getMessages(peerId, { limit: 1 }).catch(() => {});
    }
  },

  handleMessagesRead: (byUserId) => {
    set((state) => ({
      messages: state.messages.map((m) =>
        m.recipientId === byUserId ? { ...m, isRead: true } : m
      ),
    }));
  },

  reset: () =>
    set({
      conversations: [],
      totalUnread: 0,
      activePeerId: null,
      activePeer: null,
      messages: [],
      nextCursor: null,
      hasMore: false,
      isLoadingConversations: false,
      isLoadingMessages: false,
      isLoadingOlder: false,
      isSending: false,
      error: '',
    }),
}));
