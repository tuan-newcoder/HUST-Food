import axiosClient from './axiosClient';
import { ApiResponse } from '@/types/api.types';
import { ReportStatus, ReportReason, ReportTargetType } from '@/types/report.types';
import { UserRole, UserStatus } from '@/types/user.types';

export interface AdminStats {
  totalUsers: number;
  newUsersThisWeek: number;
  totalPlaces: number;
  totalReviews: number;
  totalPosts: number;
  pendingReportsCount: number;
}

export interface AdminReportItem {
  _id: string;
  targetType: ReportTargetType;
  reason: ReportReason;
  description?: string;
  status: ReportStatus;
  createdAt: string;
  reporter: {
    _id: string;
    username: string;
    email: string;
  } | null;
  targetPost: {
    _id: string;
    title: string;
    status: string;
  } | null;
  targetReview: {
    _id: string;
    content: string;
    placeId: string;
    status: string;
  } | null;
}

export interface AdminUserItem {
  _id: string;
  username: string;
  email: string;
  fullName: string;
  role: UserRole;
  status: UserStatus;
  postsCount: number;
  createdAt: string;
}

export const adminService = {
  /** Thống kê tổng quan (F23) */
  async getStats(): Promise<ApiResponse<AdminStats>> {
    const response = await axiosClient.get<ApiResponse<AdminStats>>('/admin/stats');
    return response.data;
  },

  /** Danh sách báo cáo vi phạm (F24) */
  async getReports(params?: {
    status?: ReportStatus;
    cursor?: string;
    limit?: number;
  }): Promise<ApiResponse<AdminReportItem[]>> {
    const response = await axiosClient.get<ApiResponse<AdminReportItem[]>>('/admin/reports', {
      params,
    });
    return response.data;
  },

  /** Xử lý báo cáo vi phạm: ẩn nội dung hoặc bác bỏ (F24) */
  async resolveReport(
    reportId: string,
    action: 'HIDE_TARGET' | 'REJECT_REPORT'
  ): Promise<
    ApiResponse<{
      report: { _id: string; status: ReportStatus; resolvedBy: string };
      targetStatus: 'HIDDEN' | 'PUBLISHED';
    }>
  > {
    const response = await axiosClient.patch(`/admin/reports/${reportId}`, { action });
    return response.data;
  },

  /** Danh sách người dùng (F25) */
  async getUsers(params?: {
    q?: string;
    status?: 'ALL' | UserStatus;
    cursor?: string;
    limit?: number;
  }): Promise<ApiResponse<AdminUserItem[]>> {
    const response = await axiosClient.get<ApiResponse<AdminUserItem[]>>('/admin/users', {
      params,
    });
    return response.data;
  },

  /** Khóa / mở khóa tài khoản người dùng (F25) */
  async updateUserStatus(
    userId: string,
    status: UserStatus
  ): Promise<ApiResponse<{ user: { _id: string; username: string; status: UserStatus } }>> {
    const response = await axiosClient.patch(`/admin/users/${userId}/status`, { status });
    return response.data;
  },
};
