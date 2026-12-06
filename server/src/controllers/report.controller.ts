import { Response, NextFunction } from "express";
import * as reportService from "../services/report.service";
import { successResponse } from "../utils/apiResponse";
import { HTTP_STATUS } from "../constants/httpStatus";
import { AuthRequest } from "../middlewares/auth.middleware";

// F20: POST /api/v1/reports
export const createReport = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const result = await reportService.createReport(
      String(req.user!._id),
      req.body,
    );
    successResponse(
      res,
      HTTP_STATUS.CREATED,
      "Đã gửi báo cáo, Admin sẽ xem xét",
      result,
    );
  } catch (error) {
    next(error);
  }
};
