import { Types } from "mongoose";
import User from "../models/User";
import Place from "../models/Place";
import Post from "../models/Post";
import Review from "../models/Review";
import Report from "../models/Report";
import { AppError } from "../utils/appError";
import { HTTP_STATUS } from "../constants/httpStatus";
import { ERROR_CODES } from "../constants/errorCodes";
import { recalculatePlaceRatings } from "./review.service";
import { getIO } from "../config/socket";
import type {
  ListReportsQuery,
  ListUsersQuery,
} from "../utils/admin.validation";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type MongoFilter = Record<string, any>;

const badRequest = (message: string) =>
  new AppError(HTTP_STATUS.BAD_REQUEST, ERROR_CODES.BAD_REQUEST, message);

// Áp cursor (_id giảm dần) vào filter
const applyCursor = (filter: MongoFilter, cursor?: string) => {
  if (!cursor) return;
  if (!Types.ObjectId.isValid(cursor)) {
    throw new AppError(
      HTTP_STATUS.BAD_REQUEST,
      ERROR_CODES.VALIDATION_ERROR,
      "Cursor không hợp lệ",
    );
  }
  filter._id = { $lt: new Types.ObjectId(cursor) };
};

// Thoát ký tự đặc biệt để dùng chuỗi người dùng nhập trong RegExp an toàn
const escapeRegex = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// ========== F23: Thống kê tổng quan ==========
export const getStats = async () => {
  const oneWeekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

  // 6 truy vấn đếm chạy song song
  const [
    totalUsers,
    newUsersThisWeek,
    totalPlaces,
    totalReviews,
    totalPosts,
    pendingReportsCount,
  ] = await Promise.all([
    User.countDocuments(),
    User.countDocuments({ createdAt: { $gte: oneWeekAgo } }),
    Place.countDocuments({ status: "ACTIVE" }),
    Review.countDocuments({ status: "PUBLISHED" }),
    Post.countDocuments({ status: "PUBLISHED" }),
    Report.countDocuments({ status: "PENDING" }),
  ]);

  return {
    totalUsers,
    newUsersThisWeek,
    totalPlaces,
    totalReviews,
    totalPosts,
    pendingReportsCount,
  };
};

// ========== F24: Danh sách báo cáo ==========
export const getReports = async (query: ListReportsQuery) => {
  const filter: MongoFilter = { status: query.status };
  applyCursor(filter, query.cursor);

  const items = await Report.find(filter)
    .sort({ _id: -1 })
    .limit(query.limit + 1)
    .populate("reporterId", "username email")
    .populate("targetPostId", "title status")
    .populate("targetReviewId", "content placeId status")
    .lean();

  const hasMore = items.length > query.limit;
  const page = items.slice(0, query.limit);
  const nextCursor =
    hasMore && page.length > 0 ? String(page[page.length - 1]._id) : null;

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const data = page.map((r: any) => ({
    _id: r._id,
    targetType: r.targetType,
    reason: r.reason,
    description: r.description,
    status: r.status,
    createdAt: r.createdAt,
    reporter: r.reporterId,
    targetPost: r.targetPostId ?? null,
    targetReview: r.targetReviewId ?? null,
  }));

  return { data, meta: { nextCursor, hasMore } };
};

// ========== F24: Xử lý báo cáo (ẩn nội dung hoặc bác bỏ) ==========
export const resolveReport = async (
  reportId: string,
  adminId: string,
  action: "HIDE_TARGET" | "REJECT_REPORT",
) => {
  if (!Types.ObjectId.isValid(reportId)) {
    throw new AppError(
      HTTP_STATUS.NOT_FOUND,
      ERROR_CODES.NOT_FOUND,
      "Không tìm thấy báo cáo",
    );
  }
  const report = await Report.findById(reportId);
  if (!report)
    throw new AppError(
      HTTP_STATUS.NOT_FOUND,
      ERROR_CODES.NOT_FOUND,
      "Không tìm thấy báo cáo",
    );
  if (report.status !== "PENDING")
    throw badRequest("Báo cáo này đã được xử lý");

  const isPost = report.targetType === "POST";
  const targetFilter = isPost
    ? { targetPostId: report.targetPostId }
    : { targetReviewId: report.targetReviewId };

  if (action === "REJECT_REPORT") {
    report.status = "REJECTED";
    report.resolvedBy = new Types.ObjectId(adminId);
    await report.save();
    return {
      report: {
        _id: report._id,
        status: report.status,
        resolvedBy: report.resolvedBy,
      },
      targetStatus: "PUBLISHED",
    };
  }

  // HIDE_TARGET: ẩn nội dung bị báo cáo
  if (isPost) {
    await Post.updateOne(
      { _id: report.targetPostId },
      { $set: { status: "HIDDEN" } },
    );
  } else {
    const review = await Review.findByIdAndUpdate(
      report.targetReviewId,
      { $set: { status: "HIDDEN" } },
      { new: true },
    );
    // Review bị ẩn không còn được tính điểm -> phải tính lại điểm trung bình của quán
    if (review) await recalculatePlaceRatings(review.placeId);
  }

  // Đóng luôn mọi báo cáo PENDING khác về cùng nội dung
  await Report.updateMany(
    { status: "PENDING", targetType: report.targetType, ...targetFilter },
    { $set: { status: "RESOLVED", resolvedBy: new Types.ObjectId(adminId) } },
  );

  return {
    report: { _id: report._id, status: "RESOLVED", resolvedBy: adminId },
    targetStatus: "HIDDEN",
  };
};

// ========== F25: Tìm kiếm người dùng ==========
export const getUsers = async (query: ListUsersQuery) => {
  const filter: MongoFilter = {};
  if (query.status !== "ALL") filter.status = query.status;
  if (query.q) {
    const regex = new RegExp(escapeRegex(query.q), "i");
    filter.$or = [{ username: regex }, { email: regex }, { fullName: regex }];
  }
  applyCursor(filter, query.cursor);

  const items = await User.find(filter)
    .sort({ _id: -1 })
    .limit(query.limit + 1)
    .select("username email fullName role status postsCount createdAt")
    .lean();

  const hasMore = items.length > query.limit;
  const data = items.slice(0, query.limit);
  const nextCursor =
    hasMore && data.length > 0 ? String(data[data.length - 1]._id) : null;

  return { data, meta: { nextCursor, hasMore } };
};

// ========== F25: Khóa / mở khóa tài khoản ==========
export const updateUserStatus = async (
  adminId: string,
  userId: string,
  status: "ACTIVE" | "BANNED",
) => {
  if (!Types.ObjectId.isValid(userId)) {
    throw new AppError(
      HTTP_STATUS.NOT_FOUND,
      ERROR_CODES.NOT_FOUND,
      "Không tìm thấy người dùng",
    );
  }
  if (userId === adminId)
    throw badRequest("Không thể tự khóa tài khoản của chính mình");

  const user = await User.findById(userId);
  if (!user)
    throw new AppError(
      HTTP_STATUS.NOT_FOUND,
      ERROR_CODES.NOT_FOUND,
      "Không tìm thấy người dùng",
    );
  if (user.role === "ADMIN")
    throw badRequest("Không thể khóa tài khoản Admin khác");

  user.status = status;
  if (status === "BANNED") {
    // Thu hồi refresh token -> không làm mới phiên được nữa
    user.refreshToken = null;
  }
  await user.save();

  // Ngắt ngay các kết nối socket đang mở của người bị khóa
  if (status === "BANNED") {
    getIO()?.in(`user_${userId}`).disconnectSockets(true);
  }

  return {
    user: { _id: user._id, username: user.username, status: user.status },
  };
};
