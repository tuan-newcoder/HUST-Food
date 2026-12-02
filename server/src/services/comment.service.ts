import mongoose from 'mongoose';
import Comment from '../models/Comment';
import Post from '../models/Post';
import User from '../models/User';
import Notification from '../models/Notification';
import AppError from '../utils/appError';
import { sendNotificationToUser } from '../config/socket';
import { HTTP_STATUS } from '../constants/httpStatus';
import { ERROR_CODES } from '../constants/errorCodes';
import { DEFAULT_PAGE_SIZE } from '../constants/enums';

export const getComments = async (
  postId: string,
  query: { parentId?: string; cursor?: string; limit?: string }
) => {
  if (!mongoose.Types.ObjectId.isValid(postId)) {
    throw new AppError(
      HTTP_STATUS.NOT_FOUND,
      ERROR_CODES.NOT_FOUND,
      'Không tìm thấy bài viết'
    );
  }

  const limitNum = Math.min(
    Math.max(parseInt(query.limit || String(DEFAULT_PAGE_SIZE), 10) || 10, 1),
    50
  );

  const filter: Record<string, unknown> = { postId };

  if (query.parentId && query.parentId !== 'null') {
    if (!mongoose.Types.ObjectId.isValid(query.parentId)) {
      throw new AppError(
        HTTP_STATUS.BAD_REQUEST,
        ERROR_CODES.BAD_REQUEST,
        'parentId không hợp lệ'
      );
    }
    filter.parentId = new mongoose.Types.ObjectId(query.parentId);
  } else {
    filter.parentId = null;
  }

  if (query.cursor && mongoose.Types.ObjectId.isValid(query.cursor)) {
    filter._id = { $lt: new mongoose.Types.ObjectId(query.cursor) };
  }

  const comments = await Comment.find(filter)
    .sort({ _id: -1 })
    .limit(limitNum + 1)
    .populate('authorId', '_id username fullName avatarUrl')
    .lean();

  const hasMore = comments.length > limitNum;
  const sliced = hasMore ? comments.slice(0, limitNum) : comments;
  const nextCursor = hasMore ? String(sliced[sliced.length - 1]._id) : null;

  const formatted = sliced.map((c) => ({
    _id: c._id,
    postId: c.postId,
    parentId: c.parentId,
    content: c.content,
    author: c.authorId,
    repliesCount: c.repliesCount,
    createdAt: c.createdAt,
    updatedAt: c.updatedAt,
  }));

  return {
    data: formatted,
    meta: { nextCursor, hasMore },
  };
};

export const createComment = async (
  postId: string,
  userId: string,
  input: { content: string; parentId?: string | null }
) => {
  if (!mongoose.Types.ObjectId.isValid(postId)) {
    throw new AppError(
      HTTP_STATUS.NOT_FOUND,
      ERROR_CODES.NOT_FOUND,
      'Không tìm thấy bài viết'
    );
  }

  const post = await Post.findOne({ _id: postId, status: 'PUBLISHED' });
  if (!post) {
    throw new AppError(
      HTTP_STATUS.NOT_FOUND,
      ERROR_CODES.NOT_FOUND,
      'Không tìm thấy bài viết'
    );
  }

  let parentComment = null;
  if (input.parentId) {
    if (!mongoose.Types.ObjectId.isValid(input.parentId)) {
      throw new AppError(
        HTTP_STATUS.BAD_REQUEST,
        ERROR_CODES.BAD_REQUEST,
        'parentId không hợp lệ'
      );
    }
    parentComment = await Comment.findOne({
      _id: input.parentId,
      postId: post._id,
    });
    if (!parentComment) {
      throw new AppError(
        HTTP_STATUS.NOT_FOUND,
        ERROR_CODES.NOT_FOUND,
        'Không tìm thấy bình luận gốc'
      );
    }
  }

  const comment = await Comment.create({
    postId: post._id,
    authorId: userId,
    parentId: parentComment ? parentComment._id : null,
    content: input.content.trim(),
  });

  if (parentComment) {
    await Comment.findByIdAndUpdate(parentComment._id, {
      $inc: { repliesCount: 1 },
    });
  }

  const updatedPost = await Post.findByIdAndUpdate(
    post._id,
    { $inc: { 'metrics.commentsCount': 1 } },
    { new: true }
  );

  const sender = await User.findById(userId).select(
    '_id username fullName avatarUrl'
  );

  const recipientId = parentComment ? parentComment.authorId : post.authorId;
  const notifType = parentComment ? 'REPLY' : 'COMMENT';

  if (String(recipientId) !== String(userId)) {
    const notification = await Notification.create({
      recipientId,
      senderId: userId,
      type: notifType,
      postId: post._id,
    });

    sendNotificationToUser(String(recipientId), {
      _id: notification._id,
      type: notifType,
      sender: sender
        ? {
            _id: sender._id,
            username: sender.username,
            fullName: sender.fullName,
            avatarUrl: sender.avatarUrl,
          }
        : null,
      post: {
        _id: post._id,
        title: post.title,
        postType: post.postType,
      },
      isRead: false,
      createdAt: notification.createdAt,
    });
  }

  return {
    comment: {
      _id: comment._id,
      postId: comment.postId,
      parentId: comment.parentId,
      content: comment.content,
      author: sender,
      repliesCount: comment.repliesCount,
      createdAt: comment.createdAt,
    },
    postCommentsCount: updatedPost?.metrics.commentsCount || 1,
  };
};

export const deleteComment = async (
  commentId: string,
  userId: string,
  userRole: string
) => {
  if (!mongoose.Types.ObjectId.isValid(commentId)) {
    throw new AppError(
      HTTP_STATUS.NOT_FOUND,
      ERROR_CODES.NOT_FOUND,
      'Không tìm thấy bình luận'
    );
  }

  const comment = await Comment.findById(commentId);
  if (!comment) {
    throw new AppError(
      HTTP_STATUS.NOT_FOUND,
      ERROR_CODES.NOT_FOUND,
      'Không tìm thấy bình luận'
    );
  }

  if (String(comment.authorId) !== String(userId) && userRole !== 'ADMIN') {
    throw new AppError(
      HTTP_STATUS.FORBIDDEN,
      ERROR_CODES.FORBIDDEN,
      'Bạn không có quyền xóa bình luận này'
    );
  }

  let deletedCount = 1;

  if (!comment.parentId) {
    const replyDeleteResult = await Comment.deleteMany({ parentId: comment._id });
    deletedCount += replyDeleteResult.deletedCount || 0;
  } else {
    await Comment.findByIdAndUpdate(comment.parentId, {
      $inc: { repliesCount: -1 },
    });
  }

  await Comment.deleteOne({ _id: comment._id });

  const updatedPost = await Post.findByIdAndUpdate(
    comment.postId,
    { $inc: { 'metrics.commentsCount': -deletedCount } },
    { new: true }
  );

  return {
    deletedCommentId: String(comment._id),
    postCommentsCount: Math.max(0, updatedPost?.metrics.commentsCount || 0),
  };
};
