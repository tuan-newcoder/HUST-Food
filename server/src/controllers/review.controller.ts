import { Response, NextFunction } from "express";
import * as reviewService from "../services/review.service";
import { successResponse } from "../utils/apiResponse";
import { HTTP_STATUS } from "../constants/httpStatus";
import { AuthRequest } from "../middlewares/auth.middleware";
import { parseQuery } from "../utils/place.validation";
import { listReviewsQuerySchema } from "../utils/review.validation";

// F10: GET /api/v1/places/:id/reviews
export const getPlaceReviews = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const query = parseQuery(listReviewsQuerySchema, req.query);
    const result = await reviewService.getPlaceReviews(
      String(req.params.id),
      query,
    );
    successResponse(
      res,
      HTTP_STATUS.OK,
      "Lấy danh sách đánh giá thành công",
      result.data,
      result.meta,
    );
  } catch (error) {
    next(error);
  }
};

// F09: POST /api/v1/places/:id/reviews
export const createReview = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const result = await reviewService.createReview(
      String(req.params.id),
      String(req.user!._id),
      req.body,
    );
    successResponse(
      res,
      HTTP_STATUS.CREATED,
      "Đánh giá quán ăn thành công",
      result,
    );
  } catch (error) {
    next(error);
  }
};

// F10: PUT /api/v1/reviews/:id
export const updateReview = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const result = await reviewService.updateReview(
      String(req.params.id),
      String(req.user!._id),
      req.body,
    );
    successResponse(
      res,
      HTTP_STATUS.OK,
      "Cập nhật đánh giá thành công",
      result,
    );
  } catch (error) {
    next(error);
  }
};

// F10: DELETE /api/v1/reviews/:id
export const deleteReview = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const result = await reviewService.deleteReview(
      String(req.params.id),
      String(req.user!._id),
      req.user!.role,
    );
    successResponse(res, HTTP_STATUS.OK, "Xóa đánh giá thành công", result);
  } catch (error) {
    next(error);
  }
};
