import mongoose, { Types } from 'mongoose';
import Message, { buildConversationKey } from '../models/Message';
import User from '../models/User';
import AppError from '../utils/appError';
import { sendMessagesReadToUser, sendMessageToUser } from '../config/socket';
import { HTTP_STATUS } from '../constants/httpStatus';
import { ERROR_CODES } from '../constants/errorCodes';

const PEER_FIELDS = '_id username fullName avatarUrl bio';

const ensureActivePeer = async (currentUserId: string, peerId: string, allowSelf = false) => {
  if (!Types.ObjectId.isValid(peerId)) {
    throw new AppError(HTTP_STATUS.BAD_REQUEST, ERROR_CODES.BAD_REQUEST, 'ID người nhận không hợp lệ');
  }
  if (!allowSelf && String(currentUserId) === String(peerId)) {
    throw new AppError(HTTP_STATUS.BAD_REQUEST, ERROR_CODES.BAD_REQUEST, 'Không thể tự nhắn tin cho chính mình');
  }
  const peer = await User.findById(peerId).select(`${PEER_FIELDS} status`).lean();
  if (!peer || peer.status !== 'ACTIVE') {
    throw new AppError(HTTP_STATUS.NOT_FOUND, ERROR_CODES.NOT_FOUND, 'Không tìm thấy người dùng');
  }
  return peer;
};

export const getUnreadMessagesCount = async (userId: string) => {
  const unreadCount = await Message.countDocuments({
    recipientId: userId,
    isRead: false,
  });
  return { unreadCount };
};

export const getConversations = async (userId: string) => {
  const myObjId = new Types.ObjectId(userId);

  const grouped = await Message.aggregate([
    {
      $match: {
        $or: [{ senderId: myObjId }, { recipientId: myObjId }],
      },
    },
    { $sort: { _id: -1 } },
    {
      $group: {
        _id: '$conversationKey',
        lastMessage: { $first: '$$ROOT' },
        unreadCount: {
          $sum: {
            $cond: [
              {
                $and: [
                  { $eq: ['$recipientId', myObjId] },
                  { $eq: ['$isRead', false] },
                ],
              },
              1,
              0,
            ],
          },
        },
      },
    },
    { $sort: { 'lastMessage._id': -1 } },
    { $limit: 50 },
  ]);

  const peerIds = grouped.map((g) => {
    const m = g.lastMessage;
    return String(m.senderId) === String(userId) ? m.recipientId : m.senderId;
  });

  const peers = await User.find({ _id: { $in: peerIds }, status: 'ACTIVE' })
    .select(PEER_FIELDS)
    .lean();
  const peerMap = new Map(peers.map((p) => [String(p._id), p]));

  const conversations = grouped
    .map((g) => {
      const m = g.lastMessage;
      const peerId = String(m.senderId) === String(userId) ? String(m.recipientId) : String(m.senderId);
      const peer = peerMap.get(peerId);
      if (!peer) return null;
      return {
        conversationKey: g._id,
        peer,
        lastMessage: {
          _id: String(m._id),
          senderId: String(m.senderId),
          recipientId: String(m.recipientId),
          content: m.content,
          isRead: Boolean(m.isRead),
          createdAt: m.createdAt,
        },
        unreadCount: g.unreadCount,
      };
    })
    .filter((c): c is NonNullable<typeof c> => Boolean(c));

  const totalUnread = conversations.reduce((sum, c) => sum + c.unreadCount, 0);

  return { conversations, totalUnread };
};

export const getMessagesWithPeer = async (
  userId: string,
  peerId: string,
  query: { cursor?: string; limit?: number }
) => {
  const peer = await ensureActivePeer(userId, peerId);
  const conversationKey = buildConversationKey(userId, peerId);
  const limitNum = Math.min(Math.max(query.limit || 30, 1), 60);

  // Đánh dấu đã đọc các tin nhắn chiều peer -> tôi
  const readRes = await Message.updateMany(
    { conversationKey, senderId: peerId, recipientId: userId, isRead: false },
    { $set: { isRead: true } }
  );
  if (readRes.modifiedCount > 0) {
    sendMessagesReadToUser(peerId, { byUserId: userId, conversationKey });
  }

  const filter: Record<string, unknown> = { conversationKey };
  if (query.cursor && mongoose.Types.ObjectId.isValid(query.cursor)) {
    filter._id = { $lt: new mongoose.Types.ObjectId(query.cursor) };
  }

  const docs = await Message.find(filter)
    .sort({ _id: -1 })
    .limit(limitNum + 1)
    .lean();

  const hasMore = docs.length > limitNum;
  const page = docs.slice(0, limitNum);
  const nextCursor = hasMore && page.length > 0 ? String(page[page.length - 1]._id) : null;

  // Đảo lại theo thứ tự thời gian tăng dần để khung chat render từ trên xuống dưới
  const messages = page.reverse().map((m) => ({
    _id: String(m._id),
    conversationKey: m.conversationKey,
    senderId: String(m.senderId),
    recipientId: String(m.recipientId),
    content: m.content,
    isRead: Boolean(m.isRead),
    createdAt: m.createdAt,
  }));

  return {
    peer: {
      _id: String(peer._id),
      username: peer.username,
      fullName: peer.fullName,
      avatarUrl: peer.avatarUrl,
      bio: peer.bio,
    },
    messages,
    meta: { nextCursor, hasMore },
  };
};

export const sendMessageToPeer = async (
  senderId: string,
  peerId: string,
  content: string
) => {
  await ensureActivePeer(senderId, peerId);
  const sender = await User.findById(senderId).select(PEER_FIELDS).lean();
  const conversationKey = buildConversationKey(senderId, peerId);

  const created = await Message.create({
    conversationKey,
    senderId,
    recipientId: peerId,
    content: content.trim(),
    isRead: false,
  });

  const payload = {
    _id: String(created._id),
    conversationKey: created.conversationKey,
    senderId: String(created.senderId),
    recipientId: String(created.recipientId),
    content: created.content,
    isRead: created.isRead,
    createdAt: created.createdAt,
    sender: sender
      ? {
          _id: String(sender._id),
          username: sender.username,
          fullName: sender.fullName,
          avatarUrl: sender.avatarUrl,
        }
      : null,
  };

  sendMessageToUser(peerId, payload);
  sendMessageToUser(senderId, payload);

  return { message: payload };
};
