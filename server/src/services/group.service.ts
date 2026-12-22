import mongoose from 'mongoose';
import Group, { GroupCategory } from '../models/Group';
import Post from '../models/Post';
import AppError from '../utils/appError';
import { HTTP_STATUS } from '../constants/httpStatus';
import { ERROR_CODES } from '../constants/errorCodes';

interface PopulatedUser {
  _id: mongoose.Types.ObjectId;
  username: string;
  fullName: string;
  avatarUrl?: string;
}

const formatGroup = (
  g: {
    _id: mongoose.Types.ObjectId;
    name: string;
    description: string;
    category: GroupCategory;
    area: string;
    coverImage: string;
    ownerId: PopulatedUser | mongoose.Types.ObjectId;
    members: mongoose.Types.ObjectId[];
    membersCount: number;
    postsCount?: number;
    isPrivate: boolean;
    createdAt: Date;
    updatedAt: Date;
  },
  currentUserId?: string | null,
  actualPostsCount?: number
) => {
  const ownerObj =
    g.ownerId && typeof g.ownerId === 'object' && 'username' in g.ownerId
      ? (g.ownerId as PopulatedUser)
      : null;
  const ownerIdStr = ownerObj ? String(ownerObj._id) : String(g.ownerId);
  const memberIds = (g.members || []).map((m) => String(m));
  const isMember = currentUserId ? memberIds.includes(currentUserId) : false;

  return {
    _id: String(g._id),
    name: g.name,
    description: g.description,
    category: g.category,
    area: g.area,
    coverImage: g.coverImage,
    ownerId: ownerIdStr,
    owner: ownerObj
      ? {
          _id: String(ownerObj._id),
          username: ownerObj.username,
          fullName: ownerObj.fullName,
          avatarUrl: ownerObj.avatarUrl || '',
        }
      : undefined,
    membersCount: g.membersCount || memberIds.length,
    postsCount: actualPostsCount ?? g.postsCount ?? 0,
    isPrivate: Boolean(g.isPrivate),
    isMember,
    isOwner: Boolean(currentUserId && ownerIdStr === currentUserId),
    createdAt: g.createdAt,
    updatedAt: g.updatedAt,
  };
};

export const listGroups = async (
  query: { q?: string; category?: string; scope?: string },
  currentUserId?: string | null
) => {
  const filter: Record<string, unknown> = {};

  if (query.scope === 'mine' && currentUserId) {
    filter.members = new mongoose.Types.ObjectId(currentUserId);
  } else {
    filter.$or = [
      { isPrivate: false },
      ...(currentUserId
        ? [{ members: new mongoose.Types.ObjectId(currentUserId) }]
        : []),
    ];
  }

  if (query.category && query.category !== 'ALL') {
    filter.category = query.category;
  }

  if (query.q && query.q.trim()) {
    const escaped = query.q.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(escaped, 'i');
    filter.$and = [
      {
        $or: [{ name: regex }, { description: regex }, { area: regex }],
      },
    ];
  }

  const groups = await Group.find(filter)
    .sort({ postsCount: -1, membersCount: -1, updatedAt: -1 })
    .limit(40)
    .populate('ownerId', '_id username fullName avatarUrl')
    .lean();

  const groupIds = groups.map((g) => g._id);
  const postCountsRaw =
    groupIds.length > 0
      ? await Post.aggregate([
          { $match: { groupId: { $in: groupIds }, status: 'PUBLISHED' } },
          { $group: { _id: '$groupId', count: { $sum: 1 } } },
        ])
      : [];
  const countMap = new Map<string, number>(
    postCountsRaw.map((r: { _id: mongoose.Types.ObjectId; count: number }) => [
      String(r._id),
      r.count,
    ])
  );

  return groups.map((g) =>
    formatGroup(g as never, currentUserId, countMap.get(String(g._id)) ?? 0)
  );
};

export const getGroupById = async (
  groupId: string,
  currentUserId?: string | null
) => {
  if (!mongoose.Types.ObjectId.isValid(groupId)) {
    throw new AppError(HTTP_STATUS.NOT_FOUND, ERROR_CODES.NOT_FOUND, 'Không tìm thấy nhóm');
  }

  const group = await Group.findById(groupId)
    .populate('ownerId', '_id username fullName avatarUrl')
    .lean();
  if (!group) {
    throw new AppError(HTTP_STATUS.NOT_FOUND, ERROR_CODES.NOT_FOUND, 'Không tìm thấy nhóm');
  }

  const actualPostsCount = await Post.countDocuments({
    groupId: group._id,
    status: 'PUBLISHED',
  });

  return formatGroup(group as never, currentUserId, actualPostsCount);
};

export const createGroup = async (
  userId: string,
  payload: {
    name: string;
    description?: string;
    category?: GroupCategory;
    area?: string;
    coverImage?: string;
    isPrivate?: boolean;
  }
) => {
  const ownerObjectId = new mongoose.Types.ObjectId(userId);
  const created = await Group.create({
    name: payload.name.trim(),
    description: (payload.description || '').trim(),
    category: payload.category || 'STREET_FOOD',
    area: (payload.area || 'Quanh Bách Khoa').trim(),
    coverImage: payload.coverImage?.trim() || undefined,
    ownerId: ownerObjectId,
    members: [ownerObjectId],
    membersCount: 1,
    postsCount: 0,
    isPrivate: Boolean(payload.isPrivate),
  });

  const populated = await Group.findById(created._id)
    .populate('ownerId', '_id username fullName avatarUrl')
    .lean();

  return formatGroup(populated as never, userId, 0);
};

export const joinGroup = async (groupId: string, userId: string) => {
  if (!mongoose.Types.ObjectId.isValid(groupId)) {
    throw new AppError(HTTP_STATUS.NOT_FOUND, ERROR_CODES.NOT_FOUND, 'Không tìm thấy nhóm');
  }

  const userObjId = new mongoose.Types.ObjectId(userId);
  const group = await Group.findById(groupId);
  if (!group) {
    throw new AppError(HTTP_STATUS.NOT_FOUND, ERROR_CODES.NOT_FOUND, 'Không tìm thấy nhóm');
  }

  const already = group.members.some((m) => String(m) === userId);
  if (!already) {
    group.members.push(userObjId);
    group.membersCount = group.members.length;
    await group.save();
  }

  return getGroupById(groupId, userId);
};

export const leaveGroup = async (groupId: string, userId: string) => {
  if (!mongoose.Types.ObjectId.isValid(groupId)) {
    throw new AppError(HTTP_STATUS.NOT_FOUND, ERROR_CODES.NOT_FOUND, 'Không tìm thấy nhóm');
  }

  const group = await Group.findById(groupId);
  if (!group) {
    throw new AppError(HTTP_STATUS.NOT_FOUND, ERROR_CODES.NOT_FOUND, 'Không tìm thấy nhóm');
  }

  if (String(group.ownerId) === userId) {
    throw new AppError(
      HTTP_STATUS.BAD_REQUEST,
      ERROR_CODES.BAD_REQUEST,
      'Trưởng nhóm không thể tự rời nhóm'
    );
  }

  group.members = group.members.filter((m) => String(m) !== userId);
  group.membersCount = Math.max(1, group.members.length);
  await group.save();

  return getGroupById(groupId, userId);
};
