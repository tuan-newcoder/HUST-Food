import { Response, NextFunction } from 'express';
import * as bookmarkService from '../services/bookmark.service';
import { successResponse } from '../utils/apiResponse';
import { HTTP_STATUS } from '../constants/httpStatus';
import { AuthRequest } from '../middlewares/auth.middleware';

export const toggleBookmark = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const result = await bookmarkService.toggleBookmark(
      String(req.user!._id),
      req.body.targetType,
      req.body.targetId
    );
    const message = result.isBookmarked
      ? 'Đã lưu vào danh sách yêu thích'
      : 'Đã bỏ khỏi danh sách yêu thích';
    successResponse(res, HTTP_STATUS.OK, message, result);
  } catch (error) {
    next(error);
  }
};

export const getBookmarks = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const result = await bookmarkService.getBookmarks(
      String(req.user!._id),
      req.query as { type?: string; cursor?: string; limit?: string }
    );
    successResponse(
      res,
      HTTP_STATUS.OK,
      'Lấy danh sách đã lưu thành công',
      result.data,
      result.meta
    );
  } catch (error) {
    next(error);
  }
};
