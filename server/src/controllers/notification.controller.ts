import { Response, NextFunction } from "express";
import * as notificationService from "../services/notification.service";
import { successResponse } from "../utils/apiResponse";
import { HTTP_STATUS } from "../constants/httpStatus";
import { AuthRequest } from "../middlewares/auth.middleware";
import { parseQuery } from "../utils/place.validation";
import { listNotificationsQuerySchema } from "../utils/notification.validation";

// F21, F22: GET /api/v1/notifications
export const getMyNotifications = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const query = parseQuery(listNotificationsQuerySchema, req.query);
    const result = await notificationService.getMyNotifications(
      String(req.user!._id),
      query,
    );
    successResponse(
      res,
      HTTP_STATUS.OK,
      "Lấy danh sách thông báo thành công",
      result.data,
      result.meta,
    );
  } catch (error) {
    next(error);
  }
};

// F22: PATCH /api/v1/notifications/:id/read
export const markAsRead = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const result = await notificationService.markAsRead(
      String(req.user!._id),
      String(req.params.id),
    );
    successResponse(res, HTTP_STATUS.OK, "Đã đánh dấu đã đọc", result);
  } catch (error) {
    next(error);
  }
};

// F22: PATCH /api/v1/notifications/read-all
export const markAllAsRead = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const result = await notificationService.markAllAsRead(
      String(req.user!._id),
    );
    successResponse(res, HTTP_STATUS.OK, result.message, result);
  } catch (error) {
    next(error);
  }
};
