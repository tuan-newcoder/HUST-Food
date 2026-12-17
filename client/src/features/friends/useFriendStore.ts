import { create } from 'zustand';
import {
  FriendRequestItem,
  FriendUserItem,
  friendService,
} from '@/services/friendService';
import { getApiErrorMessage } from '@/services/axiosClient';

interface FriendState {
  friends: FriendUserItem[];
  incoming: FriendRequestItem[];
  outgoing: FriendRequestItem[];
  suggestions: FriendUserItem[];
  isLoading: boolean;
  error: string;
  loadAll: () => Promise<void>;
  refreshRequestsCount: () => Promise<void>;
  searchSuggestions: (q: string) => Promise<void>;
  reset: () => void;
}

export const useFriendStore = create<FriendState>((set) => ({
  friends: [],
  incoming: [],
  outgoing: [],
  suggestions: [],
  isLoading: false,
  error: '',

  loadAll: async () => {
    set({ isLoading: true, error: '' });
    try {
      const [friendsRes, reqRes, sugRes] = await Promise.all([
        friendService.getFriends(),
        friendService.getRequests(),
        friendService.getSuggestions(),
      ]);
      set({
        friends: friendsRes.data?.friends || [],
        incoming: reqRes.data?.incoming || [],
        outgoing: reqRes.data?.outgoing || [],
        suggestions: sugRes.data?.users || [],
        isLoading: false,
      });
    } catch (err) {
      set({
        isLoading: false,
        error: getApiErrorMessage(err, 'Không thể tải danh sách bạn bè'),
      });
    }
  },

  refreshRequestsCount: async () => {
    try {
      const reqRes = await friendService.getRequests();
      set({
        incoming: reqRes.data?.incoming || [],
        outgoing: reqRes.data?.outgoing || [],
      });
    } catch {
      // Bỏ qua lỗi nền
    }
  },

  searchSuggestions: async (q: string) => {
    try {
      const res = await friendService.getSuggestions(q, 30);
      set({ suggestions: res.data?.users || [] });
    } catch {
      // Bỏ qua
    }
  },

  reset: () =>
    set({
      friends: [],
      incoming: [],
      outgoing: [],
      suggestions: [],
      isLoading: false,
      error: '',
    }),
}));
