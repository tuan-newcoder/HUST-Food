import mongoose from 'mongoose';
import Bookmark from '../models/Bookmark';
import Place from '../models/Place';
import Post from '../models/Post';
import AppError from '../utils/appError';
import { formatPostsWithUserContext, LeanPostDoc } from '../utils/postHelper';
import { HTTP_STATUS } from '../constants/httpStatus';
import { ERROR_CODES } from '../constants/errorCodes';
import { BOOKMARK_TARGET_TYPES } from '../constants/enums';

export const toggleBookmark = async (
  userId: string,
  targetType: (typeof BOOKMARK_TARGET_TYPES)[number],
  targetId: string
) => {
  if (!mongoose.Types.ObjectId.isValid(targetId)) {
    throw new AppError(
      HTTP_STATUS.BAD_REQUEST,
      ERROR_CODES.BAD_REQUEST,
      'targetId không hợp lệ'
    );
  }

  if (targetType === 'PLACE') {
    const place = await Place.findById(targetId);
    if (!place || place.status !== 'ACTIVE') {
      throw new AppError(
        HTTP_STATUS.NOT_FOUND,
        ERROR_CODES.NOT_FOUND,
        'Không tìm thấy quán ăn'
      );
    }

    const existing = await Bookmark.findOne({
      userId,
      targetType: 'PLACE',
      placeId: targetId,
    });

    if (existing) {
      await Bookmark.deleteOne({ _id: existing._id });
      await Place.findByIdAndUpdate(targetId, { $inc: { bookmarksCount: -1 } });
      return { targetType, targetId, isBookmarked: false };
    }

    await Bookmark.create({
      userId,
      targetType: 'PLACE',
      placeId: targetId,
      postId: null,
    });
    await Place.findByIdAndUpdate(targetId, { $inc: { bookmarksCount: 1 } });
    return { targetType, targetId, isBookmarked: true };
  }

  // targetType === 'POST'
  const post = await Post.findById(targetId);
  if (!post || post.status !== 'PUBLISHED') {
    throw new AppError(
      HTTP_STATUS.NOT_FOUND,
      ERROR_CODES.NOT_FOUND,
      'Không tìm thấy bài viết'
    );
  }

  const existing = await Bookmark.findOne({
    userId,
    targetType: 'POST',
    postId: targetId,
  });

  if (existing) {
    await Bookmark.deleteOne({ _id: existing._id });
    await Post.findByIdAndUpdate(targetId, { $inc: { 'metrics.savesCount': -1 } });
    return { targetType, targetId, isBookmarked: false };
  }

  await Bookmark.create({
    userId,
    targetType: 'POST',
    placeId: null,
    postId: targetId,
  });
  await Post.findByIdAndUpdate(targetId, { $inc: { 'metrics.savesCount': 1 } });
  return { targetType, targetId, isBookmarked: true };
};

export const getBookmarks = async (
  userId: string,
  query: { type?: string; cursor?: string; limit?: string }
) => {
  const limitNum = Math.min(Math.max(parseInt(query.limit || '12', 10) || 12, 1), 50);
  const filter: Record<string, unknown> = { userId };

  if (query.type === 'PLACE' || query.type === 'POST') {
    filter.targetType = query.type;
  }

  if (query.cursor && mongoose.Types.ObjectId.isValid(query.cursor)) {
    filter._id = { $lt: new mongoose.Types.ObjectId(query.cursor) };
  }

  const bookmarks = await Bookmark.find(filter)
    .sort({ _id: -1 })
    .limit(limitNum + 1)
    .populate({
      path: 'placeId',
      match: { status: 'ACTIVE' },
    })
    .populate({
      path: 'postId',
      match: { status: 'PUBLISHED' },
      populate: [
        { path: 'authorId', select: '_id username fullName avatarUrl' },
        { path: 'placeId', select: '_id name address coverImage averageRatings' },
      ],
    })
    .lean();

  const hasMore = bookmarks.length > limitNum;
  const sliced = hasMore ? bookmarks.slice(0, limitNum) : bookmarks;
  const nextCursor = hasMore ? String(sliced[sliced.length - 1]._id) : null;

  const postDocs = sliced
    .filter((b) => b.targetType === 'POST' && b.postId && typeof b.postId === 'object')
    .map((b) => b.postId as unknown as LeanPostDoc);

  const formattedPosts = await formatPostsWithUserContext(postDocs, userId);
  const formattedPostMap = new Map(formattedPosts.map((p) => [String(p._id), p]));

  const data = sliced
    .map((b) => {
      if (b.targetType === 'PLACE') {
        const placeObj = b.placeId && typeof b.placeId === 'object' ? b.placeId : null;
        if (!placeObj) return null;
        return {
          _id: b._id,
          userId: b.userId,
          targetType: b.targetType,
          placeId: String((placeObj as { _id: unknown })._id),
          place: { ...placeObj, isBookmarked: true },
          createdAt: b.createdAt,
        };
      }

      const postObj = b.postId && typeof b.postId === 'object' ? b.postId : null;
      if (!postObj) return null;
      const postIdStr = String((postObj as { _id: unknown })._id);
      return {
        _id: b._id,
        userId: b.userId,
        targetType: b.targetType,
        postId: postIdStr,
        post: formattedPostMap.get(postIdStr) || postObj,
        createdAt: b.createdAt,
      };
    })
    .filter(Boolean);

  return {
    data,
    meta: { nextCursor, hasMore },
  };
};
