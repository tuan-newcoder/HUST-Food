import mongoose from 'mongoose';
import Friendship, { buildFriendshipPairKey } from '../models/Friendship';
import User from '../models/User';
import Notification from '../models/Notification';
import AppError from '../utils/appError';
import { sendFriendEventToUser, sendNotificationToUser } from '../config/socket';
import { hasUnreadNotification } from './notification.service';
import { HTTP_STATUS } from '../constants/httpStatus';
import { ERROR_CODES } from '../constants/errorCodes';

export type FriendshipRelationStatus =
  | 'NONE'
  | 'PENDING_SENT'
  | 'PENDING_RECEIVED'
  | 'ACCEPTED';

const USER_PUBLIC_FIELDS = '_id username fullName avatarUrl bio followersCount postsCount';

const assertValidTargetUser = async (currentUserId: string, targetUserId: string) => {
  if (!mongoose.Types.ObjectId.isValid(targetUserId)) {
    throw new AppError(HTTP_STATUS.BAD_REQUEST, ERROR_CODES.BAD_REQUEST, 'ID người dùng không hợp lệ');
  }
  if (String(currentUserId) === String(targetUserId)) {
    throw new AppError(HTTP_STATUS.BAD_REQUEST, ERROR_CODES.BAD_REQUEST, 'Bạn không thể tự kết bạn với chính mình');
  }
  const targetUser = await User.findById(targetUserId).select('_id username fullName avatarUrl status');
  if (!targetUser || targetUser.status !== 'ACTIVE') {
    throw new AppError(HTTP_STATUS.NOT_FOUND, ERROR_CODES.NOT_FOUND, 'Không tìm thấy người dùng mục tiêu');
  }
  return targetUser;
};

const emitFriendNotification = async (
  type: 'FRIEND_REQUEST' | 'FRIEND_ACCEPT',
  senderId: string,
  recipientId: string
) => {
  const isDup = await hasUnreadNotification({
    recipientId,
    senderId,
    type,
  });
  if (isDup) return;

  const sender = await User.findById(senderId).select('_id username fullName avatarUrl');
  const notification = await Notification.create({
    recipientId,
    senderId,
    type,
    postId: null,
  });

  sendNotificationToUser(String(recipientId), {
    _id: notification._id,
    type,
    sender: sender
      ? {
          _id: sender._id,
          username: sender.username,
          fullName: sender.fullName,
          avatarUrl: sender.avatarUrl,
        }
      : null,
    post: null,
    isRead: false,
    createdAt: notification.createdAt,
  });
};

export const getFriendshipStatus = async (
  currentUserId: string,
  targetUserId: string
): Promise<FriendshipRelationStatus> => {
  if (
    !currentUserId ||
    !targetUserId ||
    String(currentUserId) === String(targetUserId) ||
    !mongoose.Types.ObjectId.isValid(currentUserId) ||
    !mongoose.Types.ObjectId.isValid(targetUserId)
  ) {
    return 'NONE';
  }
  const pairKey = buildFriendshipPairKey(currentUserId, targetUserId);
  const doc = await Friendship.findOne({ pairKey }).lean();
  if (!doc) return 'NONE';
  if (doc.status === 'ACCEPTED') return 'ACCEPTED';
  return String(doc.requesterId) === String(currentUserId)
    ? 'PENDING_SENT'
    : 'PENDING_RECEIVED';
};

export const getFriendsList = async (userId: string, searchQuery?: string) => {
  const docs = await Friendship.find({
    status: 'ACCEPTED',
    $or: [{ requesterId: userId }, { recipientId: userId }],
  })
    .sort({ updatedAt: -1 })
    .populate('requesterId', USER_PUBLIC_FIELDS)
    .populate('recipientId', USER_PUBLIC_FIELDS)
    .lean();

  const q = (searchQuery || '').trim().toLowerCase();
  const friends = docs
    .map((d) => {
      const reqUser = d.requesterId as unknown as { _id: unknown; username: string; fullName: string } | null;
      const recUser = d.recipientId as unknown as { _id: unknown; username: string; fullName: string } | null;
      if (!reqUser || !recUser) return null;
      return String(reqUser._id) === String(userId) ? recUser : reqUser;
    })
    .filter((u): u is NonNullable<typeof u> => Boolean(u))
    .filter((u) => {
      if (!q) return true;
      return (
        u.fullName.toLowerCase().includes(q) ||
        u.username.toLowerCase().includes(q)
      );
    });

  return { friends };
};

export const getFriendRequests = async (userId: string) => {
  const [incomingDocs, outgoingDocs] = await Promise.all([
    Friendship.find({ recipientId: userId, status: 'PENDING' })
      .sort({ createdAt: -1 })
      .populate('requesterId', USER_PUBLIC_FIELDS)
      .lean(),
    Friendship.find({ requesterId: userId, status: 'PENDING' })
      .sort({ createdAt: -1 })
      .populate('recipientId', USER_PUBLIC_FIELDS)
      .lean(),
  ]);

  const incoming = incomingDocs
    .filter((d) => Boolean(d.requesterId))
    .map((d) => ({
      _id: String(d._id),
      user: d.requesterId,
      createdAt: d.createdAt,
    }));

  const outgoing = outgoingDocs
    .filter((d) => Boolean(d.recipientId))
    .map((d) => ({
      _id: String(d._id),
      user: d.recipientId,
      createdAt: d.createdAt,
    }));

  return { incoming, outgoing };
};

export const getFriendSuggestions = async (
  userId: string,
  searchQuery?: string,
  limit = 20
) => {
  const related = await Friendship.find({
    $or: [{ requesterId: userId }, { recipientId: userId }],
  })
    .select('requesterId recipientId')
    .lean();

  const excludedIds = new Set<string>([String(userId)]);
  for (const r of related) {
    excludedIds.add(String(r.requesterId));
    excludedIds.add(String(r.recipientId));
  }

  const filter: Record<string, unknown> = {
    _id: { $nin: Array.from(excludedIds).map((id) => new mongoose.Types.ObjectId(id)) },
    status: 'ACTIVE',
  };

  if (searchQuery && searchQuery.trim()) {
    const escaped = searchQuery.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(escaped, 'i');
    filter.$or = [{ fullName: regex }, { username: regex }];
  }

  const users = await User.find(filter)
    .sort({ postsCount: -1, followersCount: -1, _id: -1 })
    .limit(Math.min(Math.max(limit, 1), 50))
    .select(USER_PUBLIC_FIELDS)
    .lean();

  return { users };
};

export const sendFriendRequest = async (requesterId: string, targetUserId: string) => {
  await assertValidTargetUser(requesterId, targetUserId);
  const pairKey = buildFriendshipPairKey(requesterId, targetUserId);

  const existing = await Friendship.findOne({ pairKey });
  if (existing) {
    if (existing.status === 'ACCEPTED') {
      return { targetUserId, friendshipStatus: 'ACCEPTED' as const };
    }
    // Nếu đối phương đã gửi lời mời trước đó -> tự động chấp nhận luôn
    if (String(existing.recipientId) === String(requesterId)) {
      existing.status = 'ACCEPTED';
      await existing.save();
      await emitFriendNotification('FRIEND_ACCEPT', requesterId, targetUserId);
      sendFriendEventToUser(targetUserId, { type: 'ACCEPTED', byUserId: requesterId });
      return { targetUserId, friendshipStatus: 'ACCEPTED' as const };
    }
    return { targetUserId, friendshipStatus: 'PENDING_SENT' as const };
  }

  await Friendship.create({
    pairKey,
    requesterId,
    recipientId: targetUserId,
    status: 'PENDING',
  });

  await emitFriendNotification('FRIEND_REQUEST', requesterId, targetUserId);
  sendFriendEventToUser(targetUserId, { type: 'REQUEST', byUserId: requesterId });

  return { targetUserId, friendshipStatus: 'PENDING_SENT' as const };
};

export const acceptFriendRequest = async (recipientId: string, requesterUserId: string) => {
  await assertValidTargetUser(recipientId, requesterUserId);
  const pairKey = buildFriendshipPairKey(recipientId, requesterUserId);

  const doc = await Friendship.findOne({ pairKey });
  if (!doc || doc.status !== 'PENDING' || String(doc.recipientId) !== String(recipientId)) {
    throw new AppError(
      HTTP_STATUS.NOT_FOUND,
      ERROR_CODES.NOT_FOUND,
      'Không tìm thấy lời mời kết bạn đang chờ xác nhận'
    );
  }

  doc.status = 'ACCEPTED';
  await doc.save();

  await emitFriendNotification('FRIEND_ACCEPT', recipientId, requesterUserId);
  sendFriendEventToUser(requesterUserId, { type: 'ACCEPTED', byUserId: recipientId });

  return { targetUserId: requesterUserId, friendshipStatus: 'ACCEPTED' as const };
};

export const removeFriendship = async (currentUserId: string, targetUserId: string) => {
  await assertValidTargetUser(currentUserId, targetUserId);
  const pairKey = buildFriendshipPairKey(currentUserId, targetUserId);

  await Friendship.deleteOne({ pairKey });
  sendFriendEventToUser(targetUserId, { type: 'REMOVED', byUserId: currentUserId });

  return { targetUserId, friendshipStatus: 'NONE' as const };
};
