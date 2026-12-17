import mongoose from 'mongoose';
import User from '../models/User';
import Follow from '../models/Follow';
import Post from '../models/Post';
import Place from '../models/Place';
import Bookmark from '../models/Bookmark';
import Notification from '../models/Notification';
import { getFriendshipStatus } from './friend.service';
import AppError from '../utils/appError';
import { sendNotificationToUser } from '../config/socket';
import { hasUnreadNotification } from './notification.service';
import { formatPostsWithUserContext, LeanPostDoc } from '../utils/postHelper';
import { HTTP_STATUS } from '../constants/httpStatus';
import { ERROR_CODES } from '../constants/errorCodes';
import { DEFAULT_PAGE_SIZE } from '../constants/enums';

export const getMe = async (userId: string) => {
  const user = await User.findById(userId).select(
    '_id username email fullName avatarUrl bio role status followersCount followingCount postsCount createdAt'
  );
  if (!user) {
    throw new AppError(HTTP_STATUS.NOT_FOUND, ERROR_CODES.NOT_FOUND, 'Không tìm thấy người dùng');
  }
  return { user };
};

export const updateMe = async (
  userId: string,
  updateData: { fullName?: string; avatarUrl?: string; bio?: string }
) => {
  const allowedFields: Record<string, string> = {};
  if (updateData.fullName !== undefined) allowedFields.fullName = updateData.fullName.trim();
  if (updateData.avatarUrl !== undefined) allowedFields.avatarUrl = updateData.avatarUrl.trim();
  if (updateData.bio !== undefined) allowedFields.bio = updateData.bio.trim();

  const user = await User.findByIdAndUpdate(
    userId,
    { $set: allowedFields },
    { new: true, runValidators: true }
  ).select('_id username fullName avatarUrl bio updatedAt');

  if (!user) {
    throw new AppError(HTTP_STATUS.NOT_FOUND, ERROR_CODES.NOT_FOUND, 'Không tìm thấy người dùng');
  }

  return { user };
};

export const getUserByUsername = async (
  username: string,
  currentUserId?: string | null
) => {
  const user = await User.findOne({ username: username.toLowerCase().trim() })
    .select(
      '_id username fullName avatarUrl bio followersCount followingCount postsCount createdAt'
    )
    .lean();

  if (!user) {
    throw new AppError(
      HTTP_STATUS.NOT_FOUND,
      ERROR_CODES.NOT_FOUND,
      'Không tìm thấy người dùng này'
    );
  }

  let isFollowing = false;
  let friendshipStatus: 'NONE' | 'PENDING_SENT' | 'PENDING_RECEIVED' | 'ACCEPTED' = 'NONE';
  if (currentUserId && String(user._id) !== String(currentUserId)) {
    const [existingFollow, nextFriendship] = await Promise.all([
      Follow.findOne({
        followerId: currentUserId,
        followingId: user._id,
      }),
      getFriendshipStatus(currentUserId, String(user._id)),
    ]);
    isFollowing = Boolean(existingFollow);
    friendshipStatus = nextFriendship;
  }

  return {
    user: {
      ...user,
      isFollowing,
      friendshipStatus,
    },
  };
};

export const getUserPosts = async (
  username: string,
  query: { postType?: string; cursor?: string; limit?: string },
  currentUserId?: string | null
) => {
  const user = await User.findOne({ username: username.toLowerCase().trim() }).select('_id');
  if (!user) {
    throw new AppError(
      HTTP_STATUS.NOT_FOUND,
      ERROR_CODES.NOT_FOUND,
      'Không tìm thấy người dùng này'
    );
  }

  const limitNum = Math.min(Math.max(parseInt(query.limit || String(DEFAULT_PAGE_SIZE), 10) || 10, 1), 50);
  const filter: Record<string, unknown> = {
    authorId: user._id,
    status: 'PUBLISHED',
  };

  if (query.postType && query.postType !== 'ALL') {
    filter.postType = query.postType;
  }

  if (query.cursor && mongoose.Types.ObjectId.isValid(query.cursor)) {
    filter._id = { $lt: new mongoose.Types.ObjectId(query.cursor) };
  }

  const posts = await Post.find(filter)
    .sort({ _id: -1 })
    .limit(limitNum + 1)
    .populate('authorId', '_id username fullName avatarUrl')
    .populate('placeId', '_id name address coverImage averageRatings')
    .lean();

  const hasMore = posts.length > limitNum;
  const sliced = hasMore ? posts.slice(0, limitNum) : posts;
  const nextCursor = hasMore ? String(sliced[sliced.length - 1]._id) : null;

  const formatted = await formatPostsWithUserContext(
    sliced as unknown as LeanPostDoc[],
    currentUserId
  );

  return {
    data: formatted,
    meta: { nextCursor, hasMore },
  };
};

export const toggleFollow = async (followerId: string, targetUserId: string) => {
  if (String(followerId) === String(targetUserId)) {
    throw new AppError(
      HTTP_STATUS.BAD_REQUEST,
      ERROR_CODES.BAD_REQUEST,
      'Bạn không thể tự theo dõi chính mình'
    );
  }

  const targetUser = await User.findById(targetUserId);
  if (!targetUser) {
    throw new AppError(
      HTTP_STATUS.NOT_FOUND,
      ERROR_CODES.NOT_FOUND,
      'Không tìm thấy người dùng mục tiêu'
    );
  }

  const existingFollow = await Follow.findOne({
    followerId,
    followingId: targetUserId,
  });

  let isFollowing: boolean;

  if (existingFollow) {
    await Follow.deleteOne({ _id: existingFollow._id });
    const updatedTarget = await User.findByIdAndUpdate(
      targetUserId,
      { $inc: { followersCount: -1 } },
      { new: true }
    );
    await User.findByIdAndUpdate(followerId, { $inc: { followingCount: -1 } });
    isFollowing = false;

    return {
      targetUserId,
      isFollowing,
      followersCount: Math.max(0, updatedTarget?.followersCount || 0),
    };
  }

  await Follow.create({ followerId, followingId: targetUserId });
  const updatedTarget = await User.findByIdAndUpdate(
    targetUserId,
    { $inc: { followersCount: 1 } },
    { new: true }
  );
  const followerUser = await User.findByIdAndUpdate(
    followerId,
    { $inc: { followingCount: 1 } },
    { new: true }
  ).select('_id username fullName avatarUrl');

  isFollowing = true;

  // Chống spam: Follow → bỏ → Follow lại chỉ tạo 1 thông báo chưa đọc
  const isDuplicate = await hasUnreadNotification({
    recipientId: targetUserId,
    senderId: followerId,
    type: 'FOLLOW',
  });
  if (isDuplicate) {
    return {
      targetUserId,
      isFollowing,
      followersCount: updatedTarget?.followersCount || 1,
    };
  }

  const notification = await Notification.create({
    recipientId: targetUserId,
    senderId: followerId,
    type: 'FOLLOW',
    postId: null,
  });

  sendNotificationToUser(String(targetUserId), {
    _id: notification._id,
    type: 'FOLLOW',
    sender: followerUser
      ? {
          _id: followerUser._id,
          username: followerUser.username,
          fullName: followerUser.fullName,
          avatarUrl: followerUser.avatarUrl,
        }
      : null,
    post: null,
    isRead: false,
    createdAt: notification.createdAt,
  });

  return {
    targetUserId,
    isFollowing,
    followersCount: updatedTarget?.followersCount || 1,
  };
};

export const getFollowers = async (
  userId: string,
  query: { cursor?: string; limit?: string }
) => {
  const limitNum = Math.min(Math.max(parseInt(query.limit || '20', 10) || 20, 1), 50);
  const filter: Record<string, unknown> = { followingId: userId };

  if (query.cursor && mongoose.Types.ObjectId.isValid(query.cursor)) {
    filter._id = { $lt: new mongoose.Types.ObjectId(query.cursor) };
  }

  const follows = await Follow.find(filter)
    .sort({ _id: -1 })
    .limit(limitNum + 1)
    .populate('followerId', '_id username fullName avatarUrl bio')
    .lean();

  const hasMore = follows.length > limitNum;
  const sliced = hasMore ? follows.slice(0, limitNum) : follows;
  const nextCursor = hasMore ? String(sliced[sliced.length - 1]._id) : null;

  const users = sliced.map((f) => f.followerId).filter(Boolean);

  return {
    data: users,
    meta: { nextCursor, hasMore },
  };
};

export const getFollowing = async (
  userId: string,
  query: { cursor?: string; limit?: string }
) => {
  const limitNum = Math.min(Math.max(parseInt(query.limit || '20', 10) || 20, 1), 50);
  const filter: Record<string, unknown> = { followerId: userId };

  if (query.cursor && mongoose.Types.ObjectId.isValid(query.cursor)) {
    filter._id = { $lt: new mongoose.Types.ObjectId(query.cursor) };
  }

  const follows = await Follow.find(filter)
    .sort({ _id: -1 })
    .limit(limitNum + 1)
    .populate('followingId', '_id username fullName avatarUrl bio')
    .lean();

  const hasMore = follows.length > limitNum;
  const sliced = hasMore ? follows.slice(0, limitNum) : follows;
  const nextCursor = hasMore ? String(sliced[sliced.length - 1]._id) : null;

  const users = sliced.map((f) => f.followingId).filter(Boolean);

  return {
    data: users,
    meta: { nextCursor, hasMore },
  };
};

export const getUserPlaces = async (
  username: string,
  query: { cursor?: string; limit?: string },
  currentUserId?: string | null
) => {
  const user = await User.findOne({ username: username.toLowerCase().trim() }).select('_id');
  if (!user) {
    throw new AppError(
      HTTP_STATUS.NOT_FOUND,
      ERROR_CODES.NOT_FOUND,
      'Không tìm thấy người dùng này'
    );
  }

  const limitNum = Math.min(Math.max(parseInt(query.limit || '12', 10) || 12, 1), 50);
  const filter: Record<string, unknown> = {
    createdBy: user._id,
    status: 'ACTIVE',
  };

  if (query.cursor && mongoose.Types.ObjectId.isValid(query.cursor)) {
    filter._id = { $lt: new mongoose.Types.ObjectId(query.cursor) };
  }

  const places = await Place.find(filter)
    .sort({ _id: -1 })
    .limit(limitNum + 1)
    .select('name category address coverImage priceRange openingHours averageRatings totalReviews createdAt')
    .lean();

  const hasMore = places.length > limitNum;
  const sliced = hasMore ? places.slice(0, limitNum) : places;
  const nextCursor = hasMore ? String(sliced[sliced.length - 1]._id) : null;

  let bookmarkedIds = new Set<string>();
  if (currentUserId && sliced.length > 0) {
    const ids = await Bookmark.find({
      userId: currentUserId,
      targetType: 'PLACE',
      placeId: { $in: sliced.map((p) => p._id) },
    }).distinct('placeId');
    bookmarkedIds = new Set(ids.map(String));
  }

  return {
    data: sliced.map((p) => ({
      ...p,
      isBookmarked: bookmarkedIds.has(String(p._id)),
    })),
    meta: { nextCursor, hasMore },
  };
};

export const getTopReviewers = async (
  limitStr?: string,
  currentUserId?: string | null
) => {
  const limitNum = Math.min(Math.max(parseInt(limitStr || '5', 10) || 5, 1), 20);

  const users = await User.find({
    status: 'ACTIVE',
    username: { $ne: 'hustfood_seed_owner' },
  })
    .sort({ postsCount: -1, followersCount: -1, _id: 1 })
    .limit(limitNum)
    .select('_id username fullName avatarUrl bio postsCount followersCount')
    .lean();

  let followingIds = new Set<string>();
  if (currentUserId && users.length > 0) {
    const ids = await Follow.find({
      followerId: currentUserId,
      followingId: { $in: users.map((u) => u._id) },
    }).distinct('followingId');
    followingIds = new Set(ids.map(String));
  }

  return users.map((u) => ({
    ...u,
    isFollowing: followingIds.has(String(u._id)),
  }));
};
