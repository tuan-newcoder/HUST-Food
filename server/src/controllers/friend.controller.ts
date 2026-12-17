import { Response, NextFunction } from 'express';
import * as friendService from '../services/friend.service';
import { successResponse } from '../utils/apiResponse';
import { HTTP_STATUS } from '../constants/httpStatus';
import { AuthRequest } from '../middlewares/auth.middleware';

export const getFriends = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const q = typeof req.query.q === 'string' ? req.query.q : undefined;
    const result = await friendService.getFriendsList(String(req.user!._id), q);
    successResponse(res, HTTP_STATUS.OK, 'Lấy danh sách bạn bè thành công', result);
  } catch (error) {
    next(error);
  }
};

export const getFriendRequests = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const result = await friendService.getFriendRequests(String(req.user!._id));
    successResponse(res, HTTP_STATUS.OK, 'Lấy danh sách lời mời kết bạn thành công', result);
  } catch (error) {
    next(error);
  }
};

export const getSuggestions = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const q = typeof req.query.q === 'string' ? req.query.q : undefined;
    const limit = Number(req.query.limit) || 20;
    const result = await friendService.getFriendSuggestions(
      String(req.user!._id),
      q,
      limit
    );
    successResponse(res, HTTP_STATUS.OK, 'Lấy gợi ý kết bạn thành công', result);
  } catch (error) {
    next(error);
  }
};

export const getStatus = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const status = await friendService.getFriendshipStatus(
      String(req.user!._id),
      String(req.params.userId)
    );
    successResponse(res, HTTP_STATUS.OK, 'Lấy trạng thái kết bạn thành công', {
      friendshipStatus: status,
    });
  } catch (error) {
    next(error);
  }
};

export const sendRequest = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const result = await friendService.sendFriendRequest(
      String(req.user!._id),
      String(req.params.userId)
    );
    successResponse(res, HTTP_STATUS.OK, 'Đã gửi lời mời kết bạn', result);
  } catch (error) {
    next(error);
  }
};

export const acceptRequest = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const result = await friendService.acceptFriendRequest(
      String(req.user!._id),
      String(req.params.userId)
    );
    successResponse(res, HTTP_STATUS.OK, 'Đã chấp nhận kết bạn', result);
  } catch (error) {
    next(error);
  }
};

export const removeFriend = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const result = await friendService.removeFriendship(
      String(req.user!._id),
      String(req.params.userId)
    );
    successResponse(res, HTTP_STATUS.OK, 'Đã cập nhật quan hệ bạn bè', result);
  } catch (error) {
    next(error);
  }
};
