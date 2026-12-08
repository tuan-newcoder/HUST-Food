import { Response, NextFunction } from 'express';
import * as userService from '../services/user.service';
import { successResponse } from '../utils/apiResponse';
import { HTTP_STATUS } from '../constants/httpStatus';
import { AuthRequest } from '../middlewares/auth.middleware';

export const getMe = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const result = await userService.getMe(String(req.user!._id));
    successResponse(res, HTTP_STATUS.OK, 'Lấy thông tin cá nhân thành công', result);
  } catch (error) {
    next(error);
  }
};

export const updateMe = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const result = await userService.updateMe(String(req.user!._id), req.body);
    successResponse(res, HTTP_STATUS.OK, 'Cập nhật hồ sơ thành công', result);
  } catch (error) {
    next(error);
  }
};

export const getUserByUsername = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const currentUserId = req.user ? String(req.user._id) : null;
    const result = await userService.getUserByUsername(
      String(req.params.username),
      currentUserId
    );
    successResponse(res, HTTP_STATUS.OK, 'Lấy thông tin người dùng thành công', result);
  } catch (error) {
    next(error);
  }
};

export const getUserPosts = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const currentUserId = req.user ? String(req.user._id) : null;
    const result = await userService.getUserPosts(
      String(req.params.username),
      req.query as { postType?: string; cursor?: string; limit?: string },
      currentUserId
    );
    successResponse(
      res,
      HTTP_STATUS.OK,
      'Lấy danh sách bài viết của người dùng thành công',
      result.data,
      result.meta
    );
  } catch (error) {
    next(error);
  }
};

export const toggleFollow = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const result = await userService.toggleFollow(
      String(req.user!._id),
      String(req.params.id)
    );
    const message = result.isFollowing
      ? 'Đã theo dõi người dùng'
      : 'Đã bỏ theo dõi người dùng';
    successResponse(res, HTTP_STATUS.OK, message, result);
  } catch (error) {
    next(error);
  }
};

export const getFollowers = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const result = await userService.getFollowers(
      String(req.params.id),
      req.query as { cursor?: string; limit?: string }
    );
    successResponse(
      res,
      HTTP_STATUS.OK,
      'Lấy danh sách người theo dõi thành công',
      result.data,
      result.meta
    );
  } catch (error) {
    next(error);
  }
};

export const getFollowing = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const result = await userService.getFollowing(
      String(req.params.id),
      req.query as { cursor?: string; limit?: string }
    );
    successResponse(
      res,
      HTTP_STATUS.OK,
      'Lấy danh sách đang theo dõi thành công',
      result.data,
      result.meta
    );
  } catch (error) {
    next(error);
  }
};

export const getUserPlaces = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const currentUserId = req.user ? String(req.user._id) : null;
    const result = await userService.getUserPlaces(
      String(req.params.username),
      req.query as { cursor?: string; limit?: string },
      currentUserId
    );
    successResponse(
      res,
      HTTP_STATUS.OK,
      'Lấy danh sách quán ăn đã đóng góp thành công',
      result.data,
      result.meta
    );
  } catch (error) {
    next(error);
  }
};

export const getTopReviewers = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const currentUserId = req.user ? String(req.user._id) : null;
    const users = await userService.getTopReviewers(
      req.query.limit ? String(req.query.limit) : undefined,
      currentUserId
    );
    successResponse(res, HTTP_STATUS.OK, 'Lấy danh sách reviewer nổi bật thành công', users);
  } catch (error) {
    next(error);
  }
};
