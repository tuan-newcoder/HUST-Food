import { Response, NextFunction } from "express";
import * as placeService from "../services/place.service";
import { successResponse } from "../utils/apiResponse";
import { HTTP_STATUS } from "../constants/httpStatus";
import { AuthRequest } from "../middlewares/auth.middleware";
import {
  parseQuery,
  listPlacesQuerySchema,
  nearbyPlacesQuerySchema,
} from "../utils/place.validation";

// Lấy id người dùng nếu đã đăng nhập (route dùng optionalAuthenticate)
const getCurrentUserId = (req: AuthRequest): string | null =>
  req.user ? String(req.user._id) : null;

// F06: GET /api/v1/places
export const getPlaces = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const query = parseQuery(listPlacesQuerySchema, req.query);
    const result = await placeService.getPlaces(query, getCurrentUserId(req));
    successResponse(
      res,
      HTTP_STATUS.OK,
      "Lấy danh sách quán ăn thành công",
      result.data,
      result.meta,
    );
  } catch (error) {
    next(error);
  }
};

// F11 - F13: GET /api/v1/places/nearby
export const getNearbyPlaces = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const query = parseQuery(nearbyPlacesQuerySchema, req.query);
    const data = await placeService.getNearbyPlaces(query);
    successResponse(
      res,
      HTTP_STATUS.OK,
      "Tìm quán ăn gần bạn thành công",
      data,
    );
  } catch (error) {
    next(error);
  }
};

// F07: GET /api/v1/places/:id
export const getPlaceById = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const result = await placeService.getPlaceById(
      String(req.params.id),
      getCurrentUserId(req),
    );
    successResponse(
      res,
      HTTP_STATUS.OK,
      "Lấy chi tiết quán ăn thành công",
      result,
    );
  } catch (error) {
    next(error);
  }
};

// F08: POST /api/v1/places
export const createPlace = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    // req.body đã được validate(createPlaceSchema) ở route
    const result = await placeService.createPlace(
      String(req.user!._id),
      req.body,
    );
    successResponse(
      res,
      HTTP_STATUS.CREATED,
      "Thêm quán ăn thành công",
      result,
    );
  } catch (error) {
    next(error);
  }
};

// F08: PUT /api/v1/places/:id
export const updatePlace = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const result = await placeService.updatePlace(
      String(req.params.id),
      String(req.user!._id),
      req.user!.role,
      req.body,
    );
    successResponse(res, HTTP_STATUS.OK, "Cập nhật quán ăn thành công", result);
  } catch (error) {
    next(error);
  }
};

// F08, F24: DELETE /api/v1/places/:id
export const deletePlace = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const result = await placeService.deletePlace(String(req.params.id));
    successResponse(res, HTTP_STATUS.OK, "Xóa quán ăn thành công", result);
  } catch (error) {
    next(error);
  }
};
