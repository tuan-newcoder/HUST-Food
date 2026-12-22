import { Response, NextFunction } from 'express';
import * as postService from '../services/post.service';
import { successResponse } from '../utils/apiResponse';
import { HTTP_STATUS } from '../constants/httpStatus';
import { AuthRequest } from '../middlewares/auth.middleware';

export const getFeed = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const currentUserId = req.user ? String(req.user._id) : null;
    const result = await postService.getFeed(
      req.query as {
        postType?: string;
        placeId?: string;
        groupId?: string;
        cursor?: string;
        limit?: string;
      },
      currentUserId
    );
    successResponse(
      res,
      HTTP_STATUS.OK,
      'Lấy bảng tin thành công',
      result.data,
      result.meta
    );
  } catch (error) {
    next(error);
  }
};

export const createPost = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const result = await postService.createPost(String(req.user!._id), req.body);
    successResponse(res, HTTP_STATUS.CREATED, 'Đăng bài viết thành công', result);
  } catch (error) {
    next(error);
  }
};

export const getPostById = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const currentUserId = req.user ? String(req.user._id) : null;
    const result = await postService.getPostById(String(req.params.id), currentUserId);
    successResponse(res, HTTP_STATUS.OK, 'Lấy chi tiết bài viết thành công', result);
  } catch (error) {
    next(error);
  }
};

export const updatePost = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const result = await postService.updatePost(
      String(req.params.id),
      String(req.user!._id),
      req.body
    );
    successResponse(res, HTTP_STATUS.OK, 'Cập nhật bài viết thành công', result);
  } catch (error) {
    next(error);
  }
};

export const deletePost = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const result = await postService.deletePost(
      String(req.params.id),
      String(req.user!._id),
      req.user!.role
    );
    successResponse(res, HTTP_STATUS.OK, 'Xóa bài viết thành công', result);
  } catch (error) {
    next(error);
  }
};

export const searchPosts = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const currentUserId = req.user ? String(req.user._id) : null;
    const result = await postService.searchPosts(
      req.query as {
        q?: string;
        postType?: string;
        difficulty?: string;
        tag?: string;
        cursor?: string;
        limit?: string;
      },
      currentUserId
    );
    successResponse(
      res,
      HTTP_STATUS.OK,
      'Tìm kiếm bài viết thành công',
      result.data,
      result.meta
    );
  } catch (error) {
    next(error);
  }
};

export const getTrendingTags = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const limit = parseInt(String(req.query.limit || '10'), 10) || 10;
    const result = await postService.getTrendingTags(limit);
    successResponse(res, HTTP_STATUS.OK, 'Lấy danh sách tags thịnh hành thành công', result.data);
  } catch (error) {
    next(error);
  }
};

export const toggleYummy = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const result = await postService.toggleYummy(
      String(req.params.id),
      String(req.user!._id)
    );
    const message = result.isYummied ? 'Đã thả Yummy' : 'Đã bỏ Yummy';
    successResponse(res, HTTP_STATUS.OK, message, result);
  } catch (error) {
    next(error);
  }
};
