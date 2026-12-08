import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Ban,
  CheckCircle2,
  ExternalLink,
  EyeOff,
  FileText,
  LockOpen,
  MessageSquareWarning,
  Search,
  ShieldCheck,
  Star,
  Store,
  TrendingUp,
  UserCheck,
  Users,
} from 'lucide-react';
import { Button } from '@/components/common/Button';
import { Modal } from '@/components/common/Modal';
import { EmptyState } from '@/components/feedback/EmptyState';
import { ErrorState } from '@/components/feedback/ErrorState';
import { Skeleton } from '@/components/feedback/Skeleton';
import { toast } from '@/components/feedback/Toast';
import {
  adminService,
  AdminReportItem,
  AdminStats,
  AdminUserItem,
} from '@/services/adminService';
import { getApiErrorMessage, isNetworkError } from '@/services/axiosClient';
import { useAuthStore } from '@/stores/useAuthStore';
import { useDebounce } from '@/hooks/useDebounce';
import { ReportReason, ReportStatus } from '@/types/report.types';
import { UserStatus } from '@/types/user.types';
import { formatDate } from '@/utils/formatDate';
import { cn } from '@/utils/cn';

interface AdminPageProps {
  onNavigatePost?: (postId: string) => void;
  onNavigatePlace?: (placeId: string) => void;
  onNavigateProfile?: (username: string) => void;
  onBackHome?: () => void;
}

type AdminTab = 'overview' | 'reports' | 'users';

const REASON_META: Record<ReportReason, { label: string; className: string }> = {
  SPAM: {
    label: 'SPAM',
    className:
      'bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 border-amber-200 dark:border-amber-900/60',
  },
  INAPPROPRIATE: {
    label: 'PHẢN CẢM',
    className:
      'bg-rose-50 dark:bg-rose-950/40 text-brand-600 dark:text-rose-300 border-rose-200 dark:border-rose-900/60',
  },
  WRONG_INFO: {
    label: 'SAI THÔNG TIN',
    className:
      'bg-sky-50 dark:bg-sky-950/40 text-sky-700 dark:text-sky-300 border-sky-200 dark:border-sky-900/60',
  },
  OTHER: {
    label: 'KHÁC',
    className:
      'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700',
  },
};

const REPORT_STATUS_META: Record<ReportStatus, { label: string; className: string }> = {
  PENDING: {
    label: 'Chờ duyệt',
    className:
      'bg-rose-50 dark:bg-rose-950/40 text-brand-600 dark:text-rose-300 border-rose-200 dark:border-rose-900/60',
  },
  RESOLVED: {
    label: 'Đã ẩn nội dung',
    className:
      'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-900/60',
  },
  REJECTED: {
    label: 'Đã bác bỏ',
    className:
      'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700',
  },
};

const DEMO_STATS: AdminStats = {
  totalUsers: 48,
  newUsersThisWeek: 9,
  totalPlaces: 20,
  totalReviews: 34,
  totalPosts: 27,
  pendingReportsCount: 2,
};

const DEMO_REPORTS: AdminReportItem[] = [
  {
    _id: 'rep_demo_1',
    targetType: 'POST',
    reason: 'SPAM',
    description: 'Bài viết đăng nội dung quảng cáo không liên quan tới ẩm thực.',
    status: 'PENDING',
    createdAt: new Date(Date.now() - 3600000 * 3).toISOString(),
    reporter: { _id: 'u2', username: 'tranglee', email: 'trang.le@hustfood.vn' },
    targetPost: {
      _id: 'post-1',
      title: '[Quảng cáo] Nhận làm hộ bài tập giá rẻ liên hệ ngay',
      status: 'PUBLISHED',
    },
    targetReview: null,
  },
  {
    _id: 'rep_demo_2',
    targetType: 'REVIEW',
    reason: 'WRONG_INFO',
    description: 'Giá món thực tế tại quán đã thay đổi từ 35k lên 40k.',
    status: 'PENDING',
    createdAt: new Date(Date.now() - 3600000 * 12).toISOString(),
    reporter: { _id: 'u3', username: 'namhoang_cook', email: 'nam.hoang@hustfood.vn' },
    targetPost: null,
    targetReview: {
      _id: 'rev_demo_1',
      content: 'Bát bún cá ở đây chỉ 20k thôi nhé mọi người.',
      placeId: 'p1',
      status: 'PUBLISHED',
    },
  },
];

const DEMO_USERS: AdminUserItem[] = [
  {
    _id: 'u_demo_1',
    username: 'tuan_le',
    email: 'tuan.le@hustfood.vn',
    fullName: 'Lê Anh Tuấn',
    role: 'USER',
    status: 'ACTIVE',
    postsCount: 5,
    createdAt: '2026-11-01T08:00:00Z',
  },
  {
    _id: 'u_demo_2',
    username: 'quangcao_spam',
    email: 'spam@example.com',
    fullName: 'Tài khoản Spam Demo',
    role: 'USER',
    status: 'ACTIVE',
    postsCount: 1,
    createdAt: '2026-12-01T10:00:00Z',
  },
];

export const AdminPage: React.FC<AdminPageProps> = ({
  onNavigatePost,
  onNavigatePlace,
  onNavigateProfile,
  onBackHome,
}) => {
  const { user, isDemoMode } = useAuthStore();
  const isAdmin = user?.role === 'ADMIN';

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [usingMockData, setUsingMockData] = useState(isDemoMode);

  // Overview Stats
  const [stats, setStats] = useState<AdminStats | null>(isDemoMode ? DEMO_STATS : null);
  const [isLoadingStats, setIsLoadingStats] = useState(!isDemoMode);
  const [statsError, setStatsError] = useState('');

  // Reports State
  const [reportStatus, setReportStatus] = useState<ReportStatus>('PENDING');
  const [reports, setReports] = useState<AdminReportItem[]>(
    isDemoMode ? DEMO_REPORTS : []
  );
  const [reportCursor, setReportCursor] = useState<string | null>(null);
  const [hasMoreReports, setHasMoreReports] = useState(false);
  const [isLoadingReports, setIsLoadingReports] = useState(!isDemoMode);
  const [isLoadingMoreReports, setIsLoadingMoreReports] = useState(false);
  const [reportsError, setReportsError] = useState('');

  // Users State
  const [userSearch, setUserSearch] = useState('');
  const debouncedUserSearch = useDebounce(userSearch.trim(), 350);
  const [userFilterStatus, setUserFilterStatus] = useState<'ALL' | UserStatus>('ALL');
  const [users, setUsers] = useState<AdminUserItem[]>(isDemoMode ? DEMO_USERS : []);
  const [userCursor, setUserCursor] = useState<string | null>(null);
  const [hasMoreUsers, setHasMoreUsers] = useState(false);
  const [isLoadingUsers, setIsLoadingUsers] = useState(!isDemoMode);
  const [isLoadingMoreUsers, setIsLoadingMoreUsers] = useState(false);
  const [usersError, setUsersError] = useState('');

  // Action Modals
  const [pendingReportAction, setPendingReportAction] = useState<{
    report: AdminReportItem;
    action: 'HIDE_TARGET' | 'REJECT_REPORT';
  } | null>(null);
  const [pendingUserAction, setPendingUserAction] = useState<{
    targetUser: AdminUserItem;
    nextStatus: UserStatus;
  } | null>(null);
  const [isMutating, setIsMutating] = useState(false);
  const [reloadTick, setReloadTick] = useState(0);

  // 1. Nạp thống kê tổng quan
  useEffect(() => {
    if (!isAdmin) return;
    if (isDemoMode) {
      setUsingMockData(true);
      setStats(DEMO_STATS);
      setIsLoadingStats(false);
      setStatsError('');
      return;
    }

    let cancelled = false;
    setIsLoadingStats(true);
    setStatsError('');

    adminService
      .getStats()
      .then((res) => {
        if (cancelled) return;
        setUsingMockData(false);
        setStats(res.data || null);
      })
      .catch((error) => {
        if (cancelled) return;
        if (isNetworkError(error)) {
          setUsingMockData(true);
          setStats(DEMO_STATS);
        } else {
          setStatsError(getApiErrorMessage(error, 'Không thể tải số liệu thống kê'));
        }
      })
      .finally(() => {
        if (!cancelled) setIsLoadingStats(false);
      });

    return () => {
      cancelled = true;
    };
  }, [isAdmin, isDemoMode, reloadTick]);

  // 2. Nạp danh sách báo cáo vi phạm
  useEffect(() => {
    if (!isAdmin) return;
    if (isDemoMode) {
      setReports(DEMO_REPORTS.filter((r) => r.status === reportStatus));
      setHasMoreReports(false);
      setIsLoadingReports(false);
      setReportsError('');
      return;
    }

    let cancelled = false;
    setIsLoadingReports(true);
    setReportsError('');

    adminService
      .getReports({ status: reportStatus, limit: 20 })
      .then((res) => {
        if (cancelled) return;
        setUsingMockData(false);
        setReports(res.data || []);
        setReportCursor(res.meta?.nextCursor || null);
        setHasMoreReports(Boolean(res.meta?.hasMore));
      })
      .catch((error) => {
        if (cancelled) return;
        if (isNetworkError(error)) {
          setUsingMockData(true);
          setReports(DEMO_REPORTS.filter((r) => r.status === reportStatus));
          setHasMoreReports(false);
        } else {
          setReportsError(getApiErrorMessage(error, 'Không thể tải danh sách báo cáo'));
        }
      })
      .finally(() => {
        if (!cancelled) setIsLoadingReports(false);
      });

    return () => {
      cancelled = true;
    };
  }, [isAdmin, isDemoMode, reportStatus, reloadTick]);

  // 3. Nạp danh sách người dùng
  useEffect(() => {
    if (!isAdmin) return;
    if (isDemoMode) {
      const q = debouncedUserSearch.toLowerCase();
      setUsers(
        DEMO_USERS.filter((u) => {
          if (userFilterStatus !== 'ALL' && u.status !== userFilterStatus) return false;
          if (!q) return true;
          return (
            u.username.toLowerCase().includes(q) ||
            u.email.toLowerCase().includes(q) ||
            u.fullName.toLowerCase().includes(q)
          );
        })
      );
      setHasMoreUsers(false);
      setIsLoadingUsers(false);
      setUsersError('');
      return;
    }

    let cancelled = false;
    setIsLoadingUsers(true);
    setUsersError('');

    adminService
      .getUsers({
        q: debouncedUserSearch || undefined,
        status: userFilterStatus,
        limit: 20,
      })
      .then((res) => {
        if (cancelled) return;
        setUsingMockData(false);
        setUsers(res.data || []);
        setUserCursor(res.meta?.nextCursor || null);
        setHasMoreUsers(Boolean(res.meta?.hasMore));
      })
      .catch((error) => {
        if (cancelled) return;
        if (isNetworkError(error)) {
          setUsingMockData(true);
          setUsers(DEMO_USERS);
          setHasMoreUsers(false);
        } else {
          setUsersError(getApiErrorMessage(error, 'Không thể tải danh sách người dùng'));
        }
      })
      .finally(() => {
        if (!cancelled) setIsLoadingUsers(false);
      });

    return () => {
      cancelled = true;
    };
  }, [isAdmin, isDemoMode, debouncedUserSearch, userFilterStatus, reloadTick]);

  if (!isAdmin) {
    return (
      <div className="max-w-3xl mx-auto py-10">
        <EmptyState
          icon="food"
          title="Khu vực chỉ dành cho Quản trị viên"
          description="Tài khoản hiện tại không có quyền truy cập Bảng điều khiển Quản trị HUST-Food."
          actionLabel="Quay lại Bảng tin"
          onAction={onBackHome}
        />
      </div>
    );
  }

  const handleLoadMoreReports = async () => {
    if (!reportCursor || isLoadingMoreReports || usingMockData) return;
    setIsLoadingMoreReports(true);
    try {
      const res = await adminService.getReports({
        status: reportStatus,
        cursor: reportCursor,
        limit: 20,
      });
      const incoming = res.data || [];
      setReports((prev) => {
        const ids = new Set(prev.map((r) => r._id));
        return [...prev, ...incoming.filter((r) => !ids.has(r._id))];
      });
      setReportCursor(res.meta?.nextCursor || null);
      setHasMoreReports(Boolean(res.meta?.hasMore));
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Không thể tải thêm báo cáo'));
    } finally {
      setIsLoadingMoreReports(false);
    }
  };

  const handleLoadMoreUsers = async () => {
    if (!userCursor || isLoadingMoreUsers || usingMockData) return;
    setIsLoadingMoreUsers(true);
    try {
      const res = await adminService.getUsers({
        q: debouncedUserSearch || undefined,
        status: userFilterStatus,
        cursor: userCursor,
        limit: 20,
      });
      const incoming = res.data || [];
      setUsers((prev) => {
        const ids = new Set(prev.map((u) => u._id));
        return [...prev, ...incoming.filter((u) => !ids.has(u._id))];
      });
      setUserCursor(res.meta?.nextCursor || null);
      setHasMoreUsers(Boolean(res.meta?.hasMore));
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Không thể tải thêm người dùng'));
    } finally {
      setIsLoadingMoreUsers(false);
    }
  };

  const confirmReportAction = async () => {
    if (!pendingReportAction) return;
    const { report, action } = pendingReportAction;

    if (usingMockData) {
      setReports((prev) => prev.filter((r) => r._id !== report._id));
      setStats((prev) =>
        prev
          ? {
              ...prev,
              pendingReportsCount: Math.max(0, prev.pendingReportsCount - 1),
            }
          : prev
      );
      toast.success(
        action === 'HIDE_TARGET'
          ? 'Đã ẩn nội dung vi phạm (Demo)'
          : 'Đã bác bỏ báo cáo (Demo)'
      );
      setPendingReportAction(null);
      return;
    }

    setIsMutating(true);
    try {
      await adminService.resolveReport(report._id, action);
      setReports((prev) => prev.filter((r) => r._id !== report._id));
      setStats((prev) =>
        prev
          ? {
              ...prev,
              pendingReportsCount: Math.max(0, prev.pendingReportsCount - 1),
            }
          : prev
      );
      toast.success(
        action === 'HIDE_TARGET'
          ? 'Đã ẩn nội dung vi phạm và hoàn tất báo cáo'
          : 'Đã bác bỏ báo cáo vi phạm'
      );
      setPendingReportAction(null);
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Không thể xử lý báo cáo này'));
    } finally {
      setIsMutating(false);
    }
  };

  const confirmUserAction = async () => {
    if (!pendingUserAction) return;
    const { targetUser, nextStatus } = pendingUserAction;

    if (usingMockData) {
      setUsers((prev) =>
        prev.map((u) => (u._id === targetUser._id ? { ...u, status: nextStatus } : u))
      );
      toast.success(
        nextStatus === 'BANNED'
          ? `Đã khóa tài khoản @${targetUser.username} (Demo)`
          : `Đã mở khóa tài khoản @${targetUser.username} (Demo)`
      );
      setPendingUserAction(null);
      return;
    }

    setIsMutating(true);
    try {
      const res = await adminService.updateUserStatus(targetUser._id, nextStatus);
      const updatedStatus = res.data?.user.status || nextStatus;
      setUsers((prev) =>
        prev.map((u) =>
          u._id === targetUser._id ? { ...u, status: updatedStatus } : u
        )
      );
      toast.success(
        updatedStatus === 'BANNED'
          ? `Đã khóa tài khoản @${targetUser.username}`
          : `Đã mở khóa tài khoản @${targetUser.username}`
      );
      setPendingUserAction(null);
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Không thể cập nhật trạng thái tài khoản'));
    } finally {
      setIsMutating(false);
    }
  };

  const kpiItems = stats
    ? [
        {
          id: 'users',
          label: 'Tổng người dùng',
          value: stats.totalUsers,
          subValue: `+${stats.newUsersThisWeek} tuần này`,
          icon: <Users className="w-4 h-4 text-slate-600 dark:text-slate-300" />,
          urgent: false,
        },
        {
          id: 'places',
          label: 'Quán ăn hoạt động',
          value: stats.totalPlaces,
          subValue: 'Địa điểm trên bản đồ',
          icon: <Store className="w-4 h-4 text-slate-600 dark:text-slate-300" />,
          urgent: false,
        },
        {
          id: 'posts',
          label: 'Bài viết công khai',
          value: stats.totalPosts,
          subValue: 'Trải nghiệm & Công thức',
          icon: <FileText className="w-4 h-4 text-slate-600 dark:text-slate-300" />,
          urgent: false,
        },
        {
          id: 'reviews',
          label: 'Đánh giá 4 tiêu chí',
          value: stats.totalReviews,
          subValue: 'Lượt chấm sao quán',
          icon: <Star className="w-4 h-4 text-amber-600 dark:text-amber-400" />,
          urgent: false,
        },
        {
          id: 'reports',
          label: 'Báo cáo chờ duyệt',
          value: stats.pendingReportsCount,
          subValue:
            stats.pendingReportsCount > 0 ? 'Cần kiểm duyệt ngay' : 'Hàng đợi trống',
          icon: (
            <AlertTriangle
              className={cn(
                'w-4 h-4',
                stats.pendingReportsCount > 0
                  ? 'text-brand-600 dark:text-rose-400'
                  : 'text-emerald-600 dark:text-emerald-400'
              )}
            />
          ),
          urgent: stats.pendingReportsCount > 0,
        },
      ]
    : [];

  return (
    <div className="max-w-6xl mx-auto flex flex-col gap-6 pb-12">
      {/* Header tiêu chuẩn Operate (không kicker/eyebrow) */}
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-5">
        <div className="flex items-start gap-3">
          <div className="w-11 h-11 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/60 flex items-center justify-center text-brand-600 dark:text-rose-400 shrink-0">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              Quản trị hệ thống
            </h1>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Theo dõi chỉ số cộng đồng, kiểm duyệt báo cáo vi phạm và quản lý trạng thái thành viên.
            </p>
          </div>
        </div>

        <Button
          variant="outline"
          size="md"
          onClick={() => setReloadTick((v) => v + 1)}
          leftIcon={<TrendingUp className="w-4 h-4" />}
        >
          Làm mới dữ liệu
        </Button>
      </header>

      {/* Navigation Tabs */}
      <nav
        aria-label="Phân hệ quản trị"
        className="flex items-center gap-1.5 bg-slate-100/90 dark:bg-slate-800/80 p-1 rounded-2xl w-fit overflow-x-auto max-w-full"
      >
        {(
          [
            { id: 'overview', label: 'Thống kê tổng quan', badge: null },
            {
              id: 'reports',
              label: 'Kiểm duyệt báo cáo',
              badge: stats?.pendingReportsCount || null,
            },
            { id: 'users', label: 'Quản lý người dùng', badge: null },
          ] as { id: AdminTab; label: string; badge: number | null }[]
        ).map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                'min-h-[44px] px-4 py-2 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 transition whitespace-nowrap',
                isActive
                  ? 'bg-white dark:bg-[#151D2C] text-brand-600 dark:text-rose-400 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              )}
            >
              <span>{tab.label}</span>
              {tab.badge != null && tab.badge > 0 && (
                <span className="px-1.5 py-0.5 rounded-full bg-brand-600 text-white text-[11px] font-bold tabular-nums leading-none">
                  {tab.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* TAB 1: OVERVIEW STATS */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {isLoadingStats ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
              {[1, 2, 3, 4, 5].map((n) => (
                <Skeleton key={n} className="h-28 rounded-2xl" />
              ))}
            </div>
          ) : statsError ? (
            <ErrorState
              title="Không thể tải thống kê"
              message={statsError}
              onRetry={() => setReloadTick((v) => v + 1)}
            />
          ) : (
            <>
              {/* Metric strip */}
              <section
                aria-label="Số liệu tổng quan"
                className="bg-white dark:bg-[#151D2C] border border-slate-200/80 dark:border-slate-800 rounded-2xl divide-y sm:divide-y-0 sm:divide-x divide-slate-100 dark:divide-slate-800 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5"
              >
                {kpiItems.map((item) => (
                  <div
                    key={item.id}
                    className={cn(
                      'p-5 flex flex-col justify-between gap-2 transition-colors',
                      item.urgent && 'bg-rose-50/40 dark:bg-rose-950/15'
                    )}
                  >
                    <div className="flex items-center justify-between gap-2 text-xs font-semibold text-slate-600 dark:text-slate-400">
                      <span>{item.label}</span>
                      {item.icon}
                    </div>
                    <div
                      className={cn(
                        'text-3xl font-extrabold tracking-tight tabular-nums',
                        item.urgent
                          ? 'text-brand-600 dark:text-rose-400'
                          : 'text-slate-900 dark:text-white'
                      )}
                    >
                      {item.value.toLocaleString('vi-VN')}
                    </div>
                    <div
                      className={cn(
                        'text-xs font-medium',
                        item.urgent
                          ? 'text-brand-700 dark:text-rose-300'
                          : 'text-slate-500 dark:text-slate-400'
                      )}
                    >
                      {item.subValue}
                    </div>
                  </div>
                ))}
              </section>

              {/* Quick Moderation Queue Preview */}
              <section className="bg-white dark:bg-[#151D2C] border border-slate-200/80 dark:border-slate-800 rounded-2xl overflow-hidden">
                <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-base font-bold text-slate-900 dark:text-white">
                      Hàng đợi kiểm duyệt nhanh
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Các báo cáo vi phạm đang chờ xử lý gần nhất
                    </p>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setActiveTab('reports')}
                  >
                    Mở toàn bộ hàng đợi
                  </Button>
                </div>

                {isLoadingReports ? (
                  <div className="p-5 space-y-3">
                    <Skeleton className="h-12 rounded-xl" />
                    <Skeleton className="h-12 rounded-xl" />
                  </div>
                ) : reports.filter((r) => r.status === 'PENDING').length === 0 ? (
                  <div className="p-8 text-center text-sm text-slate-500 dark:text-slate-400">
                    Hiện không có báo cáo nào đang chờ duyệt.
                  </div>
                ) : (
                  <div className="divide-y divide-slate-100 dark:divide-slate-800">
                    {reports
                      .filter((r) => r.status === 'PENDING')
                      .slice(0, 5)
                      .map((report) => {
                        const reason = REASON_META[report.reason];
                        return (
                          <div
                            key={report._id}
                            className="px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                          >
                            <div className="min-w-0 space-y-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <span
                                  className={cn(
                                    'px-2 py-0.5 rounded-md text-[11px] font-bold border',
                                    reason.className
                                  )}
                                >
                                  {reason.label}
                                </span>
                                <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                                  {report.targetType === 'POST' ? 'Bài viết' : 'Đánh giá quán'}
                                </span>
                                <span className="text-xs text-slate-500 dark:text-slate-400">
                                  báo cáo bởi @{report.reporter?.username || 'ẩn danh'}
                                </span>
                              </div>
                              <p className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
                                {report.targetPost?.title ||
                                  report.targetReview?.content ||
                                  report.description ||
                                  'Nội dung vi phạm'}
                              </p>
                            </div>
                            <div className="flex items-center gap-2 shrink-0">
                              <Button
                                size="sm"
                                variant="danger"
                                onClick={() =>
                                  setPendingReportAction({
                                    report,
                                    action: 'HIDE_TARGET',
                                  })
                                }
                                leftIcon={<EyeOff className="w-3.5 h-3.5" />}
                              >
                                Ẩn nội dung
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() =>
                                  setPendingReportAction({
                                    report,
                                    action: 'REJECT_REPORT',
                                  })
                                }
                              >
                                Bác bỏ
                              </Button>
                            </div>
                          </div>
                        );
                      })}
                  </div>
                )}
              </section>
            </>
          )}
        </div>
      )}

      {/* TAB 2: REPORT MODERATION */}
      {activeTab === 'reports' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2">
              {(
                [
                  { id: 'PENDING', label: 'Chờ duyệt' },
                  { id: 'RESOLVED', label: 'Đã xử lý' },
                  { id: 'REJECTED', label: 'Đã bác bỏ' },
                ] as { id: ReportStatus; label: string }[]
              ).map((filter) => (
                <button
                  key={filter.id}
                  type="button"
                  onClick={() => setReportStatus(filter.id)}
                  className={cn(
                    'min-h-[40px] px-4 rounded-full text-xs sm:text-sm font-semibold border transition',
                    reportStatus === filter.id
                      ? 'bg-slate-900 text-white border-slate-900 dark:bg-white dark:text-slate-900 dark:border-white'
                      : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-300 dark:border-slate-700'
                  )}
                >
                  {filter.label}
                </button>
              ))}
            </div>
            <span className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 tabular-nums">
              Hiển thị <b className="text-slate-900 dark:text-white">{reports.length}</b> báo cáo
            </span>
          </div>

          {isLoadingReports ? (
            <div className="bg-white dark:bg-[#151D2C] border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5 space-y-3">
              {[1, 2, 3].map((n) => (
                <Skeleton key={n} className="h-16 rounded-xl" />
              ))}
            </div>
          ) : reportsError ? (
            <ErrorState
              title="Không thể tải báo cáo vi phạm"
              message={reportsError}
              onRetry={() => setReloadTick((v) => v + 1)}
            />
          ) : reports.length === 0 ? (
            <EmptyState
              icon="inbox"
              title="Không có báo cáo nào trong mục này"
              description="Các khiếu nại hoặc báo cáo vi phạm cộng đồng sẽ xuất hiện tại đây."
            />
          ) : (
            <>
              {/* Desktop Table */}
              <div className="hidden md:block bg-white dark:bg-[#151D2C] border border-slate-200/80 dark:border-slate-800 rounded-2xl overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-800/40 text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider">
                        <th className="py-3.5 px-4">Người báo cáo</th>
                        <th className="py-3.5 px-4">Đối tượng</th>
                        <th className="py-3.5 px-4">Lý do</th>
                        <th className="py-3.5 px-4">Chi tiết nội dung</th>
                        <th className="py-3.5 px-4">Trạng thái</th>
                        <th className="py-3.5 px-4 text-right">Hành động</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
                      {reports.map((report) => {
                        const reason = REASON_META[report.reason];
                        const statusMeta = REPORT_STATUS_META[report.status];
                        return (
                          <tr
                            key={report._id}
                            className="hover:bg-slate-50/70 dark:hover:bg-slate-800/30 transition"
                          >
                            <td className="py-4 px-4 align-top whitespace-nowrap">
                              <div className="font-semibold text-slate-900 dark:text-slate-100">
                                @{report.reporter?.username || 'ẩn danh'}
                              </div>
                              <div className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                                {formatDate(report.createdAt)}
                              </div>
                            </td>
                            <td className="py-4 px-4 align-top whitespace-nowrap font-semibold text-slate-700 dark:text-slate-300">
                              {report.targetType === 'POST' ? 'Bài viết' : 'Đánh giá quán'}
                            </td>
                            <td className="py-4 px-4 align-top whitespace-nowrap">
                              <span
                                className={cn(
                                  'px-2.5 py-1 rounded-md text-[11px] font-bold border inline-block',
                                  reason.className
                                )}
                              >
                                {reason.label}
                              </span>
                            </td>
                            <td className="py-4 px-4 align-top max-w-xs">
                              <div className="font-medium text-slate-900 dark:text-slate-100 line-clamp-2">
                                {report.targetPost?.title ||
                                  report.targetReview?.content ||
                                  'Nội dung không còn khả dụng'}
                              </div>
                              {report.description && (
                                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 line-clamp-2">
                                  Ghi chú: {report.description}
                                </p>
                              )}
                              <div className="mt-1.5">
                                {report.targetPost && onNavigatePost && (
                                  <button
                                    type="button"
                                    onClick={() => onNavigatePost(report.targetPost!._id)}
                                    className="text-xs font-semibold text-brand-600 dark:text-rose-400 hover:underline inline-flex items-center gap-1"
                                  >
                                    Xem bài viết <ExternalLink className="w-3 h-3" />
                                  </button>
                                )}
                                {report.targetReview?.placeId && onNavigatePlace && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      onNavigatePlace(report.targetReview!.placeId)
                                    }
                                    className="text-xs font-semibold text-brand-600 dark:text-rose-400 hover:underline inline-flex items-center gap-1"
                                  >
                                    Xem quán ăn <ExternalLink className="w-3 h-3" />
                                  </button>
                                )}
                              </div>
                            </td>
                            <td className="py-4 px-4 align-top whitespace-nowrap">
                              <span
                                className={cn(
                                  'px-2.5 py-1 rounded-full text-xs font-bold border inline-block',
                                  statusMeta.className
                                )}
                              >
                                {statusMeta.label}
                              </span>
                            </td>
                            <td className="py-4 px-4 align-top text-right whitespace-nowrap">
                              {report.status === 'PENDING' ? (
                                <div className="inline-flex items-center gap-2">
                                  <Button
                                    size="sm"
                                    variant="danger"
                                    onClick={() =>
                                      setPendingReportAction({
                                        report,
                                        action: 'HIDE_TARGET',
                                      })
                                    }
                                    leftIcon={<EyeOff className="w-3.5 h-3.5" />}
                                  >
                                    Ẩn
                                  </Button>
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() =>
                                      setPendingReportAction({
                                        report,
                                        action: 'REJECT_REPORT',
                                      })
                                    }
                                  >
                                    Bác bỏ
                                  </Button>
                                </div>
                              ) : (
                                <span className="text-xs text-slate-400 dark:text-slate-500">
                                  Đã hoàn tất
                                </span>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Mobile Cards */}
              <div className="md:hidden space-y-3">
                {reports.map((report) => {
                  const reason = REASON_META[report.reason];
                  const statusMeta = REPORT_STATUS_META[report.status];
                  return (
                    <article
                      key={report._id}
                      className="bg-white dark:bg-[#151D2C] border border-slate-200/80 dark:border-slate-800 rounded-2xl p-4 space-y-3"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={cn(
                            'px-2.5 py-0.5 rounded-md text-[11px] font-bold border',
                            reason.className
                          )}
                        >
                          {reason.label}
                        </span>
                        <span
                          className={cn(
                            'px-2.5 py-0.5 rounded-full text-[11px] font-bold border',
                            statusMeta.className
                          )}
                        >
                          {statusMeta.label}
                        </span>
                      </div>

                      <div>
                        <div className="text-xs text-slate-500 dark:text-slate-400 mb-1">
                          {report.targetType === 'POST' ? 'Bài viết' : 'Đánh giá'} · bởi @
                          {report.reporter?.username || 'ẩn danh'}
                        </div>
                        <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                          {report.targetPost?.title ||
                            report.targetReview?.content ||
                            'Nội dung không khả dụng'}
                        </div>
                        {report.description && (
                          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                            {report.description}
                          </p>
                        )}
                      </div>

                      {report.status === 'PENDING' && (
                        <div className="flex gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                          <Button
                            size="sm"
                            variant="danger"
                            className="flex-1"
                            onClick={() =>
                              setPendingReportAction({
                                report,
                                action: 'HIDE_TARGET',
                              })
                            }
                            leftIcon={<EyeOff className="w-3.5 h-3.5" />}
                          >
                            Ẩn nội dung
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            className="flex-1"
                            onClick={() =>
                              setPendingReportAction({
                                report,
                                action: 'REJECT_REPORT',
                              })
                            }
                          >
                            Bác bỏ
                          </Button>
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>

              {hasMoreReports && (
                <div className="flex justify-center pt-2">
                  <Button
                    variant="outline"
                    onClick={handleLoadMoreReports}
                    isLoading={isLoadingMoreReports}
                  >
                    Tải thêm báo cáo
                  </Button>
                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* TAB 3: USER MANAGEMENT */}
      {activeTab === 'users' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="relative flex-1 min-w-[240px] max-w-md">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={userSearch}
                onChange={(e) => setUserSearch(e.target.value)}
                placeholder="Tìm theo Họ tên, @username hoặc Email..."
                className="w-full h-11 pl-10 pr-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-brand-600"
              />
            </div>

            <div className="flex items-center gap-2">
              {(
                [
                  { id: 'ALL', label: 'Tất cả' },
                  { id: 'ACTIVE', label: 'Hoạt động' },
                  { id: 'BANNED', label: 'Đã khóa' },
                ] as { id: 'ALL' | UserStatus; label: string }[]
              ).map((filter) => (
                <button
                  key={filter.id}
                  type="button"
                  onClick={() => setUserFilterStatus(filter.id)}
                  className={cn(
                    'min-h-[40px] px-3.5 rounded-full text-xs sm:text-sm font-semibold border transition',
                    userFilterStatus === filter.id
                      ? 'bg-slate-900 text-white border-slate-900 dark:bg-white dark:text-slate-900 dark:border-white'
                      : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-300 dark:border-slate-700'
                  )}
                >
                  {filter.label}
                </button>
              ))}
            </div>
          </div>

          {isLoadingUsers ? (
            <div className="bg-white dark:bg-[#151D2C] border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5 space-y-3">
              {[1, 2, 3].map((n) => (
                <Skeleton key={n} className="h-14 rounded-xl" />
              ))}
            </div>
          ) : usersError ? (
            <ErrorState
              title="Không thể tải danh sách người dùng"
              message={usersError}
              onRetry={() => setReloadTick((v) => v + 1)}
            />
          ) : users.length === 0 ? (
            <EmptyState
              icon="search"
              title="Không tìm thấy người dùng nào"
              description="Thử tìm với từ khóa khác hoặc đặt lại bộ lọc trạng thái."
            />
          ) : (
            <>
              <div className="hidden md:block bg-white dark:bg-[#151D2C] border border-slate-200/80 dark:border-slate-800 rounded-2xl overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-800/40 text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider">
                        <th className="py-3.5 px-4">Thành viên</th>
                        <th className="py-3.5 px-4">Email</th>
                        <th className="py-3.5 px-4">Vai trò</th>
                        <th className="py-3.5 px-4">Bài viết</th>
                        <th className="py-3.5 px-4">Ngày tham gia</th>
                        <th className="py-3.5 px-4">Trạng thái</th>
                        <th className="py-3.5 px-4 text-right">Hành động</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
                      {users.map((item) => {
                        const isSelf = item._id === user?._id;
                        const isOtherAdmin = item.role === 'ADMIN';
                        const isBanned = item.status === 'BANNED';
                        return (
                          <tr
                            key={item._id}
                            className="hover:bg-slate-50/70 dark:hover:bg-slate-800/30 transition"
                          >
                            <td className="py-3.5 px-4">
                              <button
                                type="button"
                                onClick={() => onNavigateProfile?.(item.username)}
                                className="text-left group"
                              >
                                <div className="font-bold text-slate-900 dark:text-white group-hover:text-brand-600 dark:group-hover:text-rose-400 transition">
                                  {item.fullName}
                                </div>
                                <div className="text-xs text-slate-500 dark:text-slate-400">
                                  @{item.username}
                                </div>
                              </button>
                            </td>
                            <td className="py-3.5 px-4 text-slate-600 dark:text-slate-300">
                              {item.email}
                            </td>
                            <td className="py-3.5 px-4">
                              <span
                                className={cn(
                                  'px-2.5 py-0.5 rounded-md text-xs font-bold border',
                                  item.role === 'ADMIN'
                                    ? 'bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 border-amber-200 dark:border-amber-900/60'
                                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                                )}
                              >
                                {item.role}
                              </span>
                            </td>
                            <td className="py-3.5 px-4 font-semibold text-slate-800 dark:text-slate-200 tabular-nums">
                              {item.postsCount ?? 0}
                            </td>
                            <td className="py-3.5 px-4 text-xs text-slate-500 dark:text-slate-400 tabular-nums whitespace-nowrap">
                              {formatDate(item.createdAt)}
                            </td>
                            <td className="py-3.5 px-4 whitespace-nowrap">
                              <span
                                className={cn(
                                  'px-2.5 py-1 rounded-full text-xs font-bold border inline-flex items-center gap-1',
                                  isBanned
                                    ? 'bg-rose-50 dark:bg-rose-950/40 text-brand-600 dark:text-rose-300 border-rose-200 dark:border-rose-900/60'
                                    : 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-900/60'
                                )}
                              >
                                {isBanned ? (
                                  <>
                                    <Ban className="w-3 h-3" /> BANNED
                                  </>
                                ) : (
                                  <>
                                    <UserCheck className="w-3 h-3" /> ACTIVE
                                  </>
                                )}
                              </span>
                            </td>
                            <td className="py-3.5 px-4 text-right whitespace-nowrap">
                              {isSelf || isOtherAdmin ? (
                                <span className="text-xs text-slate-400 dark:text-slate-500">
                                  {isSelf ? 'Tài khoản của bạn' : 'Quản trị viên'}
                                </span>
                              ) : isBanned ? (
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() =>
                                    setPendingUserAction({
                                      targetUser: item,
                                      nextStatus: 'ACTIVE',
                                    })
                                  }
                                  leftIcon={<LockOpen className="w-3.5 h-3.5" />}
                                >
                                  Mở khóa
                                </Button>
                              ) : (
                                <Button
                                  size="sm"
                                  variant="danger"
                                  onClick={() =>
                                    setPendingUserAction({
                                      targetUser: item,
                                      nextStatus: 'BANNED',
                                    })
                                  }
                                  leftIcon={<Ban className="w-3.5 h-3.5" />}
                                >
                                  Khóa tài khoản
                                </Button>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Mobile User Cards */}
              <div className="md:hidden space-y-3">
                {users.map((item) => {
                  const isSelf = item._id === user?._id;
                  const isOtherAdmin = item.role === 'ADMIN';
                  const isBanned = item.status === 'BANNED';
                  return (
                    <article
                      key={item._id}
                      className="bg-white dark:bg-[#151D2C] border border-slate-200/80 dark:border-slate-800 rounded-2xl p-4 space-y-3"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="font-bold text-slate-900 dark:text-white">
                            {item.fullName}
                          </div>
                          <div className="text-xs text-slate-500 dark:text-slate-400">
                            @{item.username} · {item.email}
                          </div>
                        </div>
                        <span
                          className={cn(
                            'px-2.5 py-0.5 rounded-full text-[11px] font-bold border',
                            isBanned
                              ? 'bg-rose-50 dark:bg-rose-950/40 text-brand-600 dark:text-rose-300 border-rose-200 dark:border-rose-900/60'
                              : 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-900/60'
                          )}
                        >
                          {item.status}
                        </span>
                      </div>

                      <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                        <span className="tabular-nums">{item.postsCount ?? 0} bài viết</span>
                        <span className="tabular-nums">
                          Gia nhập {formatDate(item.createdAt)}
                        </span>
                      </div>

                      {!isSelf && !isOtherAdmin && (
                        <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
                          {isBanned ? (
                            <Button
                              size="sm"
                              variant="outline"
                              className="w-full"
                              onClick={() =>
                                setPendingUserAction({
                                  targetUser: item,
                                  nextStatus: 'ACTIVE',
                                })
                              }
                              leftIcon={<LockOpen className="w-3.5 h-3.5" />}
                            >
                              Mở khóa tài khoản
                            </Button>
                          ) : (
                            <Button
                              size="sm"
                              variant="danger"
                              className="w-full"
                              onClick={() =>
                                setPendingUserAction({
                                  targetUser: item,
                                  nextStatus: 'BANNED',
                                })
                              }
                              leftIcon={<Ban className="w-3.5 h-3.5" />}
                            >
                              Khóa tài khoản
                            </Button>
                          )}
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>

              {hasMoreUsers && (
                <div className="flex justify-center pt-2">
                  <Button
                    variant="outline"
                    onClick={handleLoadMoreUsers}
                    isLoading={isLoadingMoreUsers}
                  >
                    Tải thêm người dùng
                  </Button>
                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* Confirm Report Moderation Modal */}
      <Modal
        isOpen={!!pendingReportAction}
        onClose={() => !isMutating && setPendingReportAction(null)}
        title={
          pendingReportAction?.action === 'HIDE_TARGET'
            ? 'Xác nhận ẩn nội dung vi phạm'
            : 'Xác nhận bác bỏ báo cáo'
        }
        maxWidth="sm"
        footer={
          <>
            <Button
              variant="outline"
              onClick={() => setPendingReportAction(null)}
              disabled={isMutating}
            >
              Hủy
            </Button>
            <Button
              variant={
                pendingReportAction?.action === 'HIDE_TARGET' ? 'danger' : 'primary'
              }
              onClick={confirmReportAction}
              isLoading={isMutating}
            >
              {pendingReportAction?.action === 'HIDE_TARGET'
                ? 'Ẩn nội dung'
                : 'Bác bỏ báo cáo'}
            </Button>
          </>
        }
      >
        <div className="flex items-start gap-3 text-sm text-slate-600 dark:text-slate-300">
          {pendingReportAction?.action === 'HIDE_TARGET' ? (
            <MessageSquareWarning className="w-5 h-5 text-brand-600 shrink-0 mt-0.5" />
          ) : (
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
          )}
          <p>
            {pendingReportAction?.action === 'HIDE_TARGET'
              ? 'Nội dung bị báo cáo sẽ bị chuyển sang trạng thái HIDDEN. Nếu là đánh giá quán, điểm sao trung bình của quán sẽ được tính lại tự động.'
              : 'Báo cáo sẽ được chuyển sang trạng thái REJECTED và nội dung gốc vẫn hiển thị bình thường.'}
          </p>
        </div>
      </Modal>

      {/* Confirm User Status Modal */}
      <Modal
        isOpen={!!pendingUserAction}
        onClose={() => !isMutating && setPendingUserAction(null)}
        title={
          pendingUserAction?.nextStatus === 'BANNED'
            ? 'Xác nhận khóa tài khoản'
            : 'Xác nhận mở khóa tài khoản'
        }
        maxWidth="sm"
        footer={
          <>
            <Button
              variant="outline"
              onClick={() => setPendingUserAction(null)}
              disabled={isMutating}
            >
              Hủy
            </Button>
            <Button
              variant={
                pendingUserAction?.nextStatus === 'BANNED' ? 'danger' : 'primary'
              }
              onClick={confirmUserAction}
              isLoading={isMutating}
            >
              {pendingUserAction?.nextStatus === 'BANNED'
                ? 'Khóa tài khoản'
                : 'Mở khóa'}
            </Button>
          </>
        }
      >
        <p className="text-sm text-slate-600 dark:text-slate-300">
          {pendingUserAction?.nextStatus === 'BANNED'
            ? `Tài khoản @${pendingUserAction?.targetUser.username} sẽ bị thu hồi toàn bộ phiên đăng nhập, ngắt kết nối Socket.io và không thể đăng nhập hay tương tác trên hệ thống.`
            : `Tài khoản @${pendingUserAction?.targetUser.username} sẽ được khôi phục quyền hoạt động bình thường.`}
        </p>
      </Modal>
    </div>
  );
};
