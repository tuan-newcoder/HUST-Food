import { Response, NextFunction } from 'express';
import * as commentService from '../services/comment.service';
import { successResponse } from '../utils/apiResponse';
import { HTTP_STATUS } from '../constants/httpStatus';
import { AuthRequest } from '../middlewares/auth.middleware';

export const getComments = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const result = await commentService.getComments(
      String(req.params.id),
      req.query as { parentId?: string; cursor?: string; limit?: string }
    );
    successResponse(
      res,
      HTTP_STATUS.OK,
      'Lấy danh sách bình luận thành công',
      result.data,
      result.meta
    );
  } catch (error) {
    next(error);
  }
};

export const createComment = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const result = await commentService.createComment(
      String(req.params.id),
      String(req.user!._id),
      req.body
    );
    successResponse(res, HTTP_STATUS.CREATED, 'Bình luận thành công', result);
  } catch (error) {
    next(error);
  }
};

export const deleteComment = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const result = await commentService.deleteComment(
      String(req.params.id),
      String(req.user!._id),
      req.user!.role
    );
    successResponse(res, HTTP_STATUS.OK, 'Xóa bình luận thành công', result);
  } catch (error) {
    next(error);
  }
};
