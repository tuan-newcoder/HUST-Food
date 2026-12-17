import axiosClient from './axiosClient';
import { ApiResponse } from '@/types/api.types';
import { FriendshipRelationStatus, User } from '@/types/user.types';

export interface FriendUserItem {
  _id: string;
  username: string;
  fullName: string;
  avatarUrl: string;
  bio?: string;
  followersCount?: number;
  postsCount?: number;
}

export interface FriendRequestItem {
  _id: string;
  user: FriendUserItem;
  createdAt: string;
}

export const friendService = {
  async getFriends(q?: string): Promise<ApiResponse<{ friends: FriendUserItem[] }>> {
    const response = await axiosClient.get<ApiResponse<{ friends: FriendUserItem[] }>>('/friends', {
      params: q ? { q } : undefined,
    });
    return response.data;
  },

  async getRequests(): Promise<
    ApiResponse<{ incoming: FriendRequestItem[]; outgoing: FriendRequestItem[] }>
  > {
    const response = await axiosClient.get<
      ApiResponse<{ incoming: FriendRequestItem[]; outgoing: FriendRequestItem[] }>
    >('/friends/requests');
    return response.data;
  },

  async getSuggestions(
    q?: string,
    limit = 20
  ): Promise<ApiResponse<{ users: FriendUserItem[] }>> {
    const response = await axiosClient.get<ApiResponse<{ users: FriendUserItem[] }>>(
      '/friends/suggestions',
      { params: { q: q || undefined, limit } }
    );
    return response.data;
  },

  async getStatus(
    userId: string
  ): Promise<ApiResponse<{ friendshipStatus: FriendshipRelationStatus }>> {
    const response = await axiosClient.get<
      ApiResponse<{ friendshipStatus: FriendshipRelationStatus }>
    >(`/friends/status/${userId}`);
    return response.data;
  },

  async sendRequest(
    targetUserId: string
  ): Promise<ApiResponse<{ targetUserId: string; friendshipStatus: FriendshipRelationStatus }>> {
    const response = await axiosClient.post<
      ApiResponse<{ targetUserId: string; friendshipStatus: FriendshipRelationStatus }>
    >(`/friends/request/${targetUserId}`);
    return response.data;
  },

  async acceptRequest(
    requesterUserId: string
  ): Promise<ApiResponse<{ targetUserId: string; friendshipStatus: FriendshipRelationStatus }>> {
    const response = await axiosClient.post<
      ApiResponse<{ targetUserId: string; friendshipStatus: FriendshipRelationStatus }>
    >(`/friends/accept/${requesterUserId}`);
    return response.data;
  },

  async removeFriendship(
    targetUserId: string
  ): Promise<ApiResponse<{ targetUserId: string; friendshipStatus: FriendshipRelationStatus }>> {
    const response = await axiosClient.delete<
      ApiResponse<{ targetUserId: string; friendshipStatus: FriendshipRelationStatus }>
    >(`/friends/${targetUserId}`);
    return response.data;
  },
};

export type { User };
