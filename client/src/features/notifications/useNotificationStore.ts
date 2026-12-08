import { create } from 'zustand';
import { AppNotification } from '@/types/notification.types';
import { notificationService } from '@/services/notificationService';
import { getApiErrorMessage, isNetworkError } from '@/services/axiosClient';
import { isObjectId } from '@/utils/isObjectId';

interface NotificationState {
  items: AppNotification[];
  unreadCount: number;
  nextCursor: string | null;
  hasMore: boolean;
  isLoading: boolean;
  isLoadingMore: boolean;
  error: string;
  usingMockData: boolean;
  load: (isDemoMode: boolean) => Promise<void>;
  loadMore: () => Promise<void>;
  push: (n: AppNotification) => void;
  markRead: (id: string) => Promise<void>;
  markAllRead: () => Promise<void>;
  reset: () => void;
}

const ago = (minutes: number) => new Date(Date.now() - minutes * 60000).toISOString();

const sender = (id: string, fullName: string, username: string) => ({
  _id: id,
  fullName,
  username,
  avatarUrl: '',
});

const POST_1 = {
  _id: 'post-1',
  title: 'Bún cá cay ngõ Tự Do - Cứu cánh những ngày cuối tháng của sinh viên Bách Khoa!',
};
const POST_2 = {
  _id: 'post-2',
  title: 'Công thức làm Cơm chiên kim chi bò bằng nồi cơm điện trong KTX',
};
const POST_3 = {
  _id: 'post-3',
  title: 'Phát hiện quán Cà phê học bài có điều hoà 24/7 view nhìn thẳng thư viện Tạ Quang Bửu',
};

const INITIAL_DEMO_NOTIFICATIONS: AppNotification[] = [
  { _id: 'n1', type: 'COMMENT', sender: sender('u2', 'Nguyễn Minh Anh', 'minhanh'), post: POST_1, isRead: false, createdAt: ago(2) },
  { _id: 'n2', type: 'YUMMY', sender: sender('u3', 'Trần Hoàng Long', 'longtran.bk'), post: POST_1, isRead: false, createdAt: ago(15) },
  { _id: 'n3', type: 'FOLLOW', sender: sender('u4', 'Phạm Thuỳ Dung', 'dungpham_food'), post: null, isRead: false, createdAt: ago(60) },
  { _id: 'n4', type: 'REPLY', sender: sender('u5', 'Đỗ Đức Huy', 'duchuy'), post: POST_3, isRead: true, createdAt: ago(180) },
  { _id: 'n5', type: 'YUMMY', sender: sender('u6', 'Vũ Ngọc Mai', 'ngocmai'), post: POST_2, isRead: true, createdAt: ago(60 * 26) },
  { _id: 'n6', type: 'FOLLOW', sender: sender('u7', 'Đỗ Quang Vinh', 'quangvinh'), post: null, isRead: true, createdAt: ago(60 * 30) },
  { _id: 'n7', type: 'COMMENT', sender: sender('u8', 'Lê Bảo Ngọc', 'baongoc'), post: POST_3, isRead: true, createdAt: ago(60 * 24 * 3) },
];

const countUnread = (items: AppNotification[]) => items.filter((n) => !n.isRead).length;

export const useNotificationStore = create<NotificationState>((set, get) => ({
  items: [],
  unreadCount: 0,
  nextCursor: null,
  hasMore: false,
  isLoading: false,
  isLoadingMore: false,
  error: '',
  usingMockData: false,

  load: async (isDemoMode: boolean) => {
    if (isDemoMode) {
      set({
        items: INITIAL_DEMO_NOTIFICATIONS,
        unreadCount: countUnread(INITIAL_DEMO_NOTIFICATIONS),
        nextCursor: null,
        hasMore: false,
        isLoading: false,
        error: '',
        usingMockData: true,
      });
      return;
    }

    set({ isLoading: true, error: '' });
    try {
      const res = await notificationService.getNotifications({ limit: 15 });
      const items = res.data || [];
      const metaUnread = (res.meta as { unreadCount?: number } | undefined)?.unreadCount;
      set({
        items,
        unreadCount: typeof metaUnread === 'number' ? metaUnread : countUnread(items),
        nextCursor: res.meta?.nextCursor || null,
        hasMore: Boolean(res.meta?.hasMore),
        isLoading: false,
        error: '',
        usingMockData: false,
      });
    } catch (error) {
      if (isNetworkError(error)) {
        set({
          items: INITIAL_DEMO_NOTIFICATIONS,
          unreadCount: countUnread(INITIAL_DEMO_NOTIFICATIONS),
          nextCursor: null,
          hasMore: false,
          isLoading: false,
          error: '',
          usingMockData: true,
        });
      } else {
        set({
          isLoading: false,
          error: getApiErrorMessage(error, 'Không thể tải danh sách thông báo'),
          usingMockData: false,
        });
      }
    }
  },

  loadMore: async () => {
    const { nextCursor, hasMore, isLoadingMore, usingMockData } = get();
    if (!nextCursor || !hasMore || isLoadingMore || usingMockData) return;

    set({ isLoadingMore: true });
    try {
      const res = await notificationService.getNotifications({
        cursor: nextCursor,
        limit: 15,
      });
      const incoming = res.data || [];
      set((state) => {
        const existingIds = new Set(state.items.map((n) => n._id));
        const merged = [...state.items, ...incoming.filter((n) => !existingIds.has(n._id))];
        const metaUnread = (res.meta as { unreadCount?: number } | undefined)?.unreadCount;
        return {
          items: merged,
          unreadCount: typeof metaUnread === 'number' ? metaUnread : state.unreadCount,
          nextCursor: res.meta?.nextCursor || null,
          hasMore: Boolean(res.meta?.hasMore),
          isLoadingMore: false,
        };
      });
    } catch {
      set({ isLoadingMore: false });
    }
  },

  push: (n) =>
    set((s) => {
      if (s.items.some((item) => item._id === n._id)) return s;
      const items = [n, ...s.items];
      return {
        items,
        unreadCount: n.isRead ? s.unreadCount : s.unreadCount + 1,
      };
    }),

  markRead: async (id) => {
    const { items, unreadCount, usingMockData } = get();
    const target = items.find((n) => n._id === id);
    if (!target || target.isRead) return;

    const nextUnread = Math.max(unreadCount - 1, 0);
    set({
      items: items.map((n) => (n._id === id ? { ...n, isRead: true } : n)),
      unreadCount: nextUnread,
    });

    if (usingMockData || !isObjectId(id)) return;

    try {
      const res = await notificationService.markAsRead(id);
      if (typeof res.data?.unreadCount === 'number') {
        set({ unreadCount: res.data.unreadCount });
      }
    } catch {
      // Revert if request fails
      set((s) => ({
        items: s.items.map((n) => (n._id === id ? { ...n, isRead: false } : n)),
        unreadCount: s.unreadCount + 1,
      }));
    }
  },

  markAllRead: async () => {
    const { items, unreadCount, usingMockData } = get();
    if (unreadCount === 0) return;

    const prevItems = items;
    const prevUnread = unreadCount;

    set({
      items: items.map((n) => ({ ...n, isRead: true })),
      unreadCount: 0,
    });

    if (usingMockData) return;

    try {
      await notificationService.markAllAsRead();
    } catch {
      set({ items: prevItems, unreadCount: prevUnread });
    }
  },

  reset: () =>
    set({
      items: [],
      unreadCount: 0,
      nextCursor: null,
      hasMore: false,
      isLoading: false,
      isLoadingMore: false,
      error: '',
      usingMockData: false,
    }),
}));

export const selectUnreadCount = (s: NotificationState) => s.unreadCount;
