import { Response, NextFunction } from 'express';
import * as messageService from '../services/message.service';
import { successResponse } from '../utils/apiResponse';
import { HTTP_STATUS } from '../constants/httpStatus';
import { AuthRequest } from '../middlewares/auth.middleware';

export const getConversations = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const result = await messageService.getConversations(String(req.user!._id));
    successResponse(
      res,
      HTTP_STATUS.OK,
      'Lấy danh sách cuộc trò chuyện thành công',
      result
    );
  } catch (error) {
    next(error);
  }
};

export const getUnreadCount = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const result = await messageService.getUnreadMessagesCount(String(req.user!._id));
    successResponse(
      res,
      HTTP_STATUS.OK,
      'Lấy số tin nhắn chưa đọc thành công',
      result
    );
  } catch (error) {
    next(error);
  }
};

export const getMessages = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const cursor = typeof req.query.cursor === 'string' ? req.query.cursor : undefined;
    const limit = Number(req.query.limit) || 30;
    const result = await messageService.getMessagesWithPeer(
      String(req.user!._id),
      String(req.params.peerId),
      { cursor, limit }
    );
    successResponse(
      res,
      HTTP_STATUS.OK,
      'Lấy lịch sử tin nhắn thành công',
      { peer: result.peer, messages: result.messages },
      result.meta
    );
  } catch (error) {
    next(error);
  }
};

export const sendMessage = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const result = await messageService.sendMessageToPeer(
      String(req.user!._id),
      String(req.params.peerId),
      req.body.content
    );
    successResponse(
      res,
      HTTP_STATUS.CREATED,
      'Gửi tin nhắn thành công',
      result
    );
  } catch (error) {
    next(error);
  }
};
