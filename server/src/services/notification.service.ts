import { Types } from "mongoose";
import Notification from "../models/Notification";
import { AppError } from "../utils/appError";
import { HTTP_STATUS } from "../constants/httpStatus";
import { ERROR_CODES } from "../constants/errorCodes";
import type { ListNotificationsQuery } from "../utils/notification.validation";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type MongoFilter = Record<string, any>;

// Đếm số thông báo chưa đọc (hiện trên huy hiệu chuông)
const countUnread = (userId: string) =>
  Notification.countDocuments({ recipientId: userId, isRead: false });

// ========== F21, F22: Danh sách thông báo của tôi ==========
export const getMyNotifications = async (
  userId: string,
  query: ListNotificationsQuery,
) => {
  const filter: MongoFilter = { recipientId: new Types.ObjectId(userId) };

  // Cursor pagination theo _id (mới nhất trước)
  if (query.cursor) {
    if (!Types.ObjectId.isValid(query.cursor)) {
      throw new AppError(
        HTTP_STATUS.BAD_REQUEST,
        ERROR_CODES.VALIDATION_ERROR,
        "Cursor không hợp lệ",
      );
    }
    filter._id = { $lt: new Types.ObjectId(query.cursor) };
  }

  // Chạy song song: lấy trang dữ liệu + đếm chưa đọc
  const [items, unreadCount] = await Promise.all([
    Notification.find(filter)
      .sort({ _id: -1 })
      .limit(query.limit + 1)
      .populate("senderId", "username fullName avatarUrl")
      .populate("postId", "title postType")
      .lean(),
    countUnread(userId),
  ]);

  const hasMore = items.length > query.limit;
  const page = items.slice(0, query.limit);
  const nextCursor =
    hasMore && page.length > 0 ? String(page[page.length - 1]._id) : null;

  // Đổi tên senderId -> sender, postId -> post cho đúng đặc tả API
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const data = page.map((n: any) => ({
    _id: n._id,
    type: n.type,
    sender: n.senderId,
    post: n.postId ?? null,
    isRead: n.isRead,
    createdAt: n.createdAt,
  }));

  return { data, meta: { unreadCount, nextCursor, hasMore } };
};

// ========== F22: Đánh dấu 1 thông báo đã đọc ==========
export const markAsRead = async (userId: string, notificationId: string) => {
  const notFound = new AppError(
    HTTP_STATUS.NOT_FOUND,
    ERROR_CODES.NOT_FOUND,
    "Không tìm thấy thông báo",
  );
  if (!Types.ObjectId.isValid(notificationId)) throw notFound;

  // Lọc thêm recipientId: không cho đánh dấu thông báo của người khác
  const notification = await Notification.findOneAndUpdate(
    { _id: notificationId, recipientId: userId },
    { $set: { isRead: true } },
    { new: true },
  );
  if (!notification) throw notFound;

  return {
    notificationId,
    isRead: true,
    unreadCount: await countUnread(userId),
  };
};

// ========== F22: Đánh dấu đọc tất cả ==========
export const markAllAsRead = async (userId: string) => {
  await Notification.updateMany(
    { recipientId: userId, isRead: false },
    { $set: { isRead: true } },
  );
  return { unreadCount: 0, message: "Đã đánh dấu đọc tất cả" };
};

// ========== Chống spam thông báo khi bấm Follow / Yummy nhiều lần ==========
// Trả về true nếu người nhận còn một thông báo CHƯA ĐỌC cùng loại, cùng người gửi (và cùng bài viết)
export const hasUnreadNotification = async (q: {
  recipientId: unknown;
  senderId: unknown;
  type: 'FOLLOW' | 'YUMMY' | 'FRIEND_REQUEST' | 'FRIEND_ACCEPT';
  postId?: unknown;
}): Promise<boolean> => {
  const existed = await Notification.exists({
    recipientId: q.recipientId,
    senderId: q.senderId,
    type: q.type,
    postId: q.postId ?? null,
    isRead: false,
  });
  return Boolean(existed);
};
