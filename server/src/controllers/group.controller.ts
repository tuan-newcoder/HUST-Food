import { Response, NextFunction } from 'express';
import { AuthRequest } from '../middlewares/auth.middleware';
import * as groupService from '../services/group.service';
import { successResponse } from '../utils/apiResponse';
import { HTTP_STATUS } from '../constants/httpStatus';

export const listGroups = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const currentUserId = req.user ? String(req.user._id) : null;
    const data = await groupService.listGroups(
      req.query as { q?: string; category?: string; scope?: string },
      currentUserId
    );
    successResponse(res, HTTP_STATUS.OK, 'Lấy danh sách nhóm thành công', data);
  } catch (err) {
    next(err);
  }
};

export const getGroupById = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const currentUserId = req.user ? String(req.user._id) : null;
    const data = await groupService.getGroupById(
      String(req.params.groupId),
      currentUserId
    );
    successResponse(res, HTTP_STATUS.OK, 'Lấy thông tin nhóm thành công', data);
  } catch (err) {
    next(err);
  }
};

export const createGroup = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const data = await groupService.createGroup(String(req.user!._id), req.body);
    successResponse(res, HTTP_STATUS.CREATED, 'Tạo nhóm thành công', data);
  } catch (err) {
    next(err);
  }
};

export const joinGroup = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const data = await groupService.joinGroup(
      String(req.params.groupId),
      String(req.user!._id)
    );
    successResponse(res, HTTP_STATUS.OK, 'Đã tham gia nhóm', data);
  } catch (err) {
    next(err);
  }
};

export const leaveGroup = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const data = await groupService.leaveGroup(
      String(req.params.groupId),
      String(req.user!._id)
    );
    successResponse(res, HTTP_STATUS.OK, 'Đã rời khỏi nhóm', data);
  } catch (err) {
    next(err);
  }
};
