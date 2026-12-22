import axiosClient from './axiosClient';
import { ApiResponse } from '@/types/api.types';

export type GroupCategory =
  | 'STREET_FOOD'
  | 'CAFE_STUDY'
  | 'BUDGET_MEAL'
  | 'COOKING'
  | 'LATE_NIGHT'
  | 'OTHER';

export interface GroupOwner {
  _id: string;
  username: string;
  fullName: string;
  avatarUrl?: string;
}

export interface GroupItem {
  _id: string;
  name: string;
  description: string;
  category: GroupCategory;
  area: string;
  coverImage: string;
  ownerId: string;
  owner?: GroupOwner;
  membersCount: number;
  postsCount: number;
  isPrivate: boolean;
  isMember: boolean;
  isOwner: boolean;
  createdAt: string;
  updatedAt: string;
}

export const groupService = {
  async listGroups(params?: {
    q?: string;
    category?: 'ALL' | GroupCategory;
    scope?: 'all' | 'mine';
  }): Promise<ApiResponse<GroupItem[]>> {
    const response = await axiosClient.get<ApiResponse<GroupItem[]>>('/groups', {
      params,
    });
    return response.data;
  },

  async getGroupById(groupId: string): Promise<ApiResponse<GroupItem>> {
    const response = await axiosClient.get<ApiResponse<GroupItem>>(`/groups/${groupId}`);
    return response.data;
  },

  async createGroup(payload: {
    name: string;
    description?: string;
    category?: GroupCategory;
    area?: string;
    coverImage?: string;
    isPrivate?: boolean;
  }): Promise<ApiResponse<GroupItem>> {
    const response = await axiosClient.post<ApiResponse<GroupItem>>('/groups', payload);
    return response.data;
  },

  async joinGroup(groupId: string): Promise<ApiResponse<GroupItem>> {
    const response = await axiosClient.post<ApiResponse<GroupItem>>(
      `/groups/${groupId}/join`
    );
    return response.data;
  },

  async leaveGroup(groupId: string): Promise<ApiResponse<GroupItem>> {
    const response = await axiosClient.post<ApiResponse<GroupItem>>(
      `/groups/${groupId}/leave`
    );
    return response.data;
  },
};
