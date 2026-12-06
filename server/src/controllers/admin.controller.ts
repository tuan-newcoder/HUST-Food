import { Response, NextFunction } from "express";
import * as adminService from "../services/admin.service";
import { successResponse } from "../utils/apiResponse";
import { HTTP_STATUS } from "../constants/httpStatus";
import { AuthRequest } from "../middlewares/auth.middleware";
import { parseQuery } from "../utils/place.validation";
import {
  listReportsQuerySchema,
  listUsersQuerySchema,
} from "../utils/admin.validation";

// F23: GET /api/v1/admin/stats
export const getStats = async (
  _req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    successResponse(
      res,
      HTTP_STATUS.OK,
      "Lấy thống kê thành công",
      await adminService.getStats(),
    );
  } catch (error) {
    next(error);
  }
};

// F24: GET /api/v1/admin/reports
export const getReports = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const result = await adminService.getReports(
      parseQuery(listReportsQuerySchema, req.query),
    );
    successResponse(
      res,
      HTTP_STATUS.OK,
      "Lấy danh sách báo cáo thành công",
      result.data,
      result.meta,
    );
  } catch (error) {
    next(error);
  }
};

// F24: PATCH /api/v1/admin/reports/:id
export const resolveReport = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const result = await adminService.resolveReport(
      String(req.params.id),
      String(req.user!._id),
      req.body.action,
    );
    successResponse(res, HTTP_STATUS.OK, "Đã xử lý báo cáo", result);
  } catch (error) {
    next(error);
  }
};

// F25: GET /api/v1/admin/users
export const getUsers = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const result = await adminService.getUsers(
      parseQuery(listUsersQuerySchema, req.query),
    );
    successResponse(
      res,
      HTTP_STATUS.OK,
      "Lấy danh sách người dùng thành công",
      result.data,
      result.meta,
    );
  } catch (error) {
    next(error);
  }
};

// F25: PATCH /api/v1/admin/users/:id/status
export const updateUserStatus = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const result = await adminService.updateUserStatus(
      String(req.user!._id),
      String(req.params.id),
      req.body.status,
    );
    successResponse(
      res,
      HTTP_STATUS.OK,
      "Cập nhật trạng thái tài khoản thành công",
      result,
    );
  } catch (error) {
    next(error);
  }
};
