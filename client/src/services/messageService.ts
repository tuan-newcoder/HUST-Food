import axiosClient from './axiosClient';
import { ApiResponse } from '@/types/api.types';

export interface ChatUserSummary {
  _id: string;
  username: string;
  fullName: string;
  avatarUrl: string;
  bio?: string;
}

export interface ChatMessageItem {
  _id: string;
  conversationKey: string;
  senderId: string;
  recipientId: string;
  content: string;
  isRead: boolean;
  createdAt: string;
  sender?: ChatUserSummary | null;
}

export interface ChatConversationItem {
  conversationKey: string;
  peer: ChatUserSummary;
  lastMessage: {
    _id: string;
    senderId: string;
    recipientId: string;
    content: string;
    isRead: boolean;
    createdAt: string;
  };
  unreadCount: number;
}

export const messageService = {
  async getConversations(): Promise<
    ApiResponse<{ conversations: ChatConversationItem[]; totalUnread: number }>
  > {
    const response = await axiosClient.get<
      ApiResponse<{ conversations: ChatConversationItem[]; totalUnread: number }>
    >('/messages/conversations');
    return response.data;
  },

  async getUnreadCount(): Promise<ApiResponse<{ unreadCount: number }>> {
    const response = await axiosClient.get<ApiResponse<{ unreadCount: number }>>(
      '/messages/unread-count'
    );
    return response.data;
  },

  async getMessages(
    peerId: string,
    params?: { cursor?: string; limit?: number }
  ): Promise<ApiResponse<{ peer: ChatUserSummary; messages: ChatMessageItem[] }>> {
    const response = await axiosClient.get<
      ApiResponse<{ peer: ChatUserSummary; messages: ChatMessageItem[] }>
    >(`/messages/${peerId}`, { params });
    return response.data;
  },

  async sendMessage(
    peerId: string,
    content: string
  ): Promise<ApiResponse<{ message: ChatMessageItem }>> {
    const response = await axiosClient.post<ApiResponse<{ message: ChatMessageItem }>>(
      `/messages/${peerId}`,
      { content }
    );
    return response.data;
  },
};
