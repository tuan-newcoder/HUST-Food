import mongoose from 'mongoose';
import Post from '../models/Post';
import Place from '../models/Place';
import Group from '../models/Group';
import User from '../models/User';
import Comment from '../models/Comment';
import Reaction from '../models/Reaction';
import Bookmark from '../models/Bookmark';
import Notification from '../models/Notification';
import AppError from '../utils/appError';
import { sendNotificationToUser } from '../config/socket';
import { hasUnreadNotification } from './notification.service';
import { formatPostsWithUserContext, LeanPostDoc } from '../utils/postHelper';
import { HTTP_STATUS } from '../constants/httpStatus';
import { ERROR_CODES } from '../constants/errorCodes';
import { DEFAULT_PAGE_SIZE, POST_TYPES } from '../constants/enums';

interface CreatePostInput {
  postType: (typeof POST_TYPES)[number];
  title: string;
  content: string;
  images?: string[];
  tags?: string[];
  placeId?: string | null;
  groupId?: string | null;
  recipeInfo?: Record<string, unknown>;
}

const normalizeTags = (tags?: string[]): string[] => {
  if (!Array.isArray(tags)) return [];
  const cleaned = tags
    .map((t) => t.trim().toLowerCase().replace(/^#+/, ''))
    .filter(Boolean);
  return [...new Set(cleaned)];
};

export const getFeed = async (
  query: {
    postType?: string;
    placeId?: string;
    groupId?: string;
    cursor?: string;
    limit?: string;
  },
  currentUserId?: string | null
) => {
  const limitNum = Math.min(
    Math.max(parseInt(query.limit || String(DEFAULT_PAGE_SIZE), 10) || 10, 1),
    50
  );

  const filter: Record<string, unknown> = { status: 'PUBLISHED' };
  if (query.postType && query.postType !== 'ALL') {
    filter.postType = query.postType;
  }
  if (query.placeId && mongoose.Types.ObjectId.isValid(query.placeId)) {
    filter.placeId = new mongoose.Types.ObjectId(query.placeId);
  }
  if (query.groupId && mongoose.Types.ObjectId.isValid(query.groupId)) {
    filter.groupId = new mongoose.Types.ObjectId(query.groupId);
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

export const createPost = async (authorId: string, input: CreatePostInput) => {
  if (input.placeId) {
    if (!mongoose.Types.ObjectId.isValid(input.placeId)) {
      throw new AppError(
        HTTP_STATUS.BAD_REQUEST,
        ERROR_CODES.BAD_REQUEST,
        'placeId không hợp lệ'
      );
    }
    const place = await Place.findById(input.placeId);
    if (!place || place.status !== 'ACTIVE') {
      throw new AppError(
        HTTP_STATUS.NOT_FOUND,
        ERROR_CODES.NOT_FOUND,
        'Không tìm thấy quán ăn được gắn thẻ'
      );
    }
  }

  let validGroupId: string | null = null;
  if (input.groupId) {
    if (!mongoose.Types.ObjectId.isValid(input.groupId)) {
      throw new AppError(
        HTTP_STATUS.BAD_REQUEST,
        ERROR_CODES.BAD_REQUEST,
        'groupId không hợp lệ'
      );
    }
    const groupExists = await Group.exists({ _id: input.groupId });
    if (!groupExists) {
      throw new AppError(
        HTTP_STATUS.NOT_FOUND,
        ERROR_CODES.NOT_FOUND,
        'Không tìm thấy hội nhóm'
      );
    }
    validGroupId = input.groupId;
  }

  const post = await Post.create({
    authorId,
    postType: input.postType,
    title: input.title.trim(),
    content: input.content.trim(),
    images: input.images || [],
    tags: normalizeTags(input.tags),
    placeId: input.placeId || null,
    groupId: validGroupId,
    recipeInfo: input.postType === 'RECIPE' ? input.recipeInfo : undefined,
  });

  await User.findByIdAndUpdate(authorId, { $inc: { postsCount: 1 } });
  if (validGroupId) {
    await Group.findByIdAndUpdate(validGroupId, { $inc: { postsCount: 1 } });
  }

  const populated = await Post.findById(post._id)
    .populate('authorId', '_id username fullName avatarUrl')
    .populate('placeId', '_id name address coverImage averageRatings')
    .lean();

  const [formatted] = await formatPostsWithUserContext(
    [populated as unknown as LeanPostDoc],
    authorId
  );

  return { post: formatted };
};

export const getPostById = async (
  postId: string,
  currentUserId?: string | null
) => {
  if (!mongoose.Types.ObjectId.isValid(postId)) {
    throw new AppError(
      HTTP_STATUS.NOT_FOUND,
      ERROR_CODES.NOT_FOUND,
      'Không tìm thấy bài viết'
    );
  }

  const post = await Post.findOne({ _id: postId, status: 'PUBLISHED' })
    .populate('authorId', '_id username fullName avatarUrl')
    .populate('placeId', '_id name address coverImage averageRatings')
    .lean();

  if (!post) {
    throw new AppError(
      HTTP_STATUS.NOT_FOUND,
      ERROR_CODES.NOT_FOUND,
      'Không tìm thấy bài viết'
    );
  }

  const [formatted] = await formatPostsWithUserContext(
    [post as unknown as LeanPostDoc],
    currentUserId
  );

  return { post: formatted };
};

export const updatePost = async (
  postId: string,
  userId: string,
  input: Partial<CreatePostInput>
) => {
  if (!mongoose.Types.ObjectId.isValid(postId)) {
    throw new AppError(
      HTTP_STATUS.NOT_FOUND,
      ERROR_CODES.NOT_FOUND,
      'Không tìm thấy bài viết'
    );
  }

  const post = await Post.findById(postId);
  if (!post) {
    throw new AppError(
      HTTP_STATUS.NOT_FOUND,
      ERROR_CODES.NOT_FOUND,
      'Không tìm thấy bài viết'
    );
  }

  if (String(post.authorId) !== String(userId)) {
    throw new AppError(
      HTTP_STATUS.FORBIDDEN,
      ERROR_CODES.FORBIDDEN,
      'Bạn không có quyền chỉnh sửa bài viết này'
    );
  }

  if (input.placeId !== undefined) {
    if (input.placeId === null || input.placeId === '') {
      post.placeId = null;
    } else {
      if (!mongoose.Types.ObjectId.isValid(input.placeId)) {
        throw new AppError(
          HTTP_STATUS.BAD_REQUEST,
          ERROR_CODES.BAD_REQUEST,
          'placeId không hợp lệ'
        );
      }
      const place = await Place.findById(input.placeId);
      if (!place || place.status !== 'ACTIVE') {
        throw new AppError(
          HTTP_STATUS.NOT_FOUND,
          ERROR_CODES.NOT_FOUND,
          'Không tìm thấy quán ăn được gắn thẻ'
        );
      }
      post.placeId = new mongoose.Types.ObjectId(input.placeId);
    }
  }

  if (input.title !== undefined) post.title = input.title.trim();
  if (input.content !== undefined) post.content = input.content.trim();
  if (input.images !== undefined) post.images = input.images;
  if (input.tags !== undefined) post.tags = normalizeTags(input.tags);
  if (input.recipeInfo !== undefined && post.postType === 'RECIPE') {
    post.recipeInfo = input.recipeInfo as typeof post.recipeInfo;
  }

  await post.save();

  const updated = await Post.findById(post._id)
    .populate('authorId', '_id username fullName avatarUrl')
    .populate('placeId', '_id name address coverImage averageRatings')
    .lean();

  const [formatted] = await formatPostsWithUserContext(
    [updated as unknown as LeanPostDoc],
    userId
  );

  return { post: formatted };
};

export const deletePost = async (
  postId: string,
  userId: string,
  userRole: string
) => {
  if (!mongoose.Types.ObjectId.isValid(postId)) {
    throw new AppError(
      HTTP_STATUS.NOT_FOUND,
      ERROR_CODES.NOT_FOUND,
      'Không tìm thấy bài viết'
    );
  }

  const post = await Post.findById(postId);
  if (!post) {
    throw new AppError(
      HTTP_STATUS.NOT_FOUND,
      ERROR_CODES.NOT_FOUND,
      'Không tìm thấy bài viết'
    );
  }

  if (String(post.authorId) !== String(userId) && userRole !== 'ADMIN') {
    throw new AppError(
      HTTP_STATUS.FORBIDDEN,
      ERROR_CODES.FORBIDDEN,
      'Bạn không có quyền xóa bài viết này'
    );
  }

  await Promise.all([
    Post.deleteOne({ _id: post._id }),
    Comment.deleteMany({ postId: post._id }),
    Reaction.deleteMany({ postId: post._id }),
    Bookmark.deleteMany({ targetType: 'POST', postId: post._id }),
    User.findByIdAndUpdate(post.authorId, { $inc: { postsCount: -1 } }),
  ]);

  return { deletedPostId: String(post._id) };
};

export const searchPosts = async (
  query: {
    q?: string;
    postType?: string;
    difficulty?: string;
    tag?: string;
    cursor?: string;
    limit?: string;
  },
  currentUserId?: string | null
) => {
  const limitNum = Math.min(
    Math.max(parseInt(query.limit || String(DEFAULT_PAGE_SIZE), 10) || 10, 1),
    50
  );

  const filter: Record<string, unknown> = { status: 'PUBLISHED' };

  if (query.postType && query.postType !== 'ALL') {
    filter.postType = query.postType;
  }

  if (query.difficulty) {
    filter['recipeInfo.difficulty'] = query.difficulty;
  }

  if (query.tag) {
    filter.tags = query.tag.trim().toLowerCase().replace(/^#+/, '');
  }

  if (query.q && query.q.trim()) {
    filter.$text = { $search: query.q.trim() };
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

export const getTrendingTags = async (limit = 10) => {
  const limitNum = Math.min(Math.max(limit, 1), 30);

  const tags = await Post.aggregate([
    { $match: { status: 'PUBLISHED' } },
    { $unwind: '$tags' },
    { $group: { _id: '$tags', postsCount: { $sum: 1 } } },
    { $sort: { postsCount: -1, _id: 1 } },
    { $limit: limitNum },
    { $project: { _id: 0, tag: '$_id', postsCount: 1 } },
  ]);

  return { data: tags };
};

export const toggleYummy = async (postId: string, userId: string) => {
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

  const existing = await Reaction.findOne({ postId, userId });

  if (existing) {
    await Reaction.deleteOne({ _id: existing._id });
    const updatedPost = await Post.findByIdAndUpdate(
      postId,
      { $inc: { 'metrics.yummyCount': -1 } },
      { new: true }
    );
    return {
      postId,
      isYummied: false,
      yummyCount: Math.max(0, updatedPost?.metrics.yummyCount || 0),
    };
  }

  await Reaction.create({ postId, userId });
  const updatedPost = await Post.findByIdAndUpdate(
    postId,
    { $inc: { 'metrics.yummyCount': 1 } },
    { new: true }
  );

  // Không tự thông báo cho chính mình; Yummy → bỏ → Yummy lại chỉ tạo 1 thông báo chưa đọc
  const isDuplicateYummy = await hasUnreadNotification({
    recipientId: post.authorId,
    senderId: userId,
    type: 'YUMMY',
    postId: post._id,
  });
  if (String(post.authorId) !== String(userId) && !isDuplicateYummy) {
    const sender = await User.findById(userId).select(
      '_id username fullName avatarUrl'
    );
    const notification = await Notification.create({
      recipientId: post.authorId,
      senderId: userId,
      type: 'YUMMY',
      postId: post._id,
    });

    sendNotificationToUser(String(post.authorId), {
      _id: notification._id,
      type: 'YUMMY',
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
    postId,
    isYummied: true,
    yummyCount: updatedPost?.metrics.yummyCount || 1,
  };
};
