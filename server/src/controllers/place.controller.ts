import { Request, Response, NextFunction } from "express";
import { Types } from "mongoose";

import {
  getPlaces,
  getNearbyPlaces,
  getPlaceById,
  createPlace,
  updatePlace,
  deletePlace,
} from "../services/place.service";

import {
  createPlaceSchema,
  updatePlaceSchema,
  validateBody,
} from "../utils/place.validation";

import { AppError } from "../utils/AppError";

// ==========================================
// HÀM HỖ TRỢ
// ==========================================

const getQueryString = (req: Request, key: string): string | undefined => {
  const value = req.query[key];

  return typeof value === "string" ? value : undefined;
};

const getQueryNumber = (
  req: Request,
  key: string,
  defaultValue?: number,
): number | undefined => {
  const value = req.query[key];

  if (value === undefined) {
    return defaultValue;
  }

  if (typeof value !== "string" || value.trim() === "") {
    return NaN;
  }

  return Number(value);
};

const sendValidationError = (res: Response, message: string): void => {
  res.status(400).json({
    success: false,
    error: {
      code: "VALIDATION_ERROR",
      message,
    },
  });
};

// ==========================================
// F06: GET /api/v1/places
// LẤY DANH SÁCH QUÁN ĂN
// ==========================================

export const getPlacesController = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const query = {
      q: getQueryString(req, "q"),
      category: getQueryString(req, "category"),
      maxPrice: getQueryString(req, "maxPrice"),
      minRating: getQueryString(req, "minRating"),
      cursor: getQueryString(req, "cursor"),
      limit: getQueryString(req, "limit"),
    };

    const result = await getPlaces(query);

    res.status(200).json({
      success: true,
      message: "Lấy danh sách quán ăn thành công",
      data: result.data,
      meta: result.meta,
    });
  } catch (error) {
    next(error);
  }
};

// ==========================================
// F11 - F13: GET /api/v1/places/nearby
// TÌM QUÁN ĂN THEO VỊ TRÍ GPS
// ==========================================

export const getNearbyPlacesController = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const lat = getQueryNumber(req, "lat");
    const lng = getQueryNumber(req, "lng");

    const radius = getQueryNumber(req, "radius", 1500);

    const limit = getQueryNumber(req, "limit", 50);

    const category = getQueryString(req, "category") ?? "ALL";

    const maxPrice = getQueryNumber(req, "maxPrice");

    const minRating = getQueryNumber(req, "minRating");

    // Kiểm tra vĩ độ
    if (lat === undefined || !Number.isFinite(lat) || lat < -90 || lat > 90) {
      sendValidationError(res, "lat phải nằm trong khoảng -90 đến 90");

      return;
    }

    // Kiểm tra kinh độ
    if (lng === undefined || !Number.isFinite(lng) || lng < -180 || lng > 180) {
      sendValidationError(res, "lng phải nằm trong khoảng -180 đến 180");

      return;
    }

    // Kiểm tra bán kính
    if (
      radius === undefined ||
      !Number.isFinite(radius) ||
      radius < 500 ||
      radius > 5000
    ) {
      sendValidationError(res, "radius phải từ 500 đến 5000 mét");

      return;
    }

    // Kiểm tra giới hạn số lượng
    if (
      limit === undefined ||
      !Number.isInteger(limit) ||
      limit < 1 ||
      limit > 50
    ) {
      sendValidationError(res, "limit phải là số nguyên từ 1 đến 50");

      return;
    }

    // Kiểm tra giá tối đa
    if (
      maxPrice !== undefined &&
      (!Number.isFinite(maxPrice) || maxPrice < 0)
    ) {
      sendValidationError(res, "maxPrice không hợp lệ");

      return;
    }

    // Kiểm tra điểm đánh giá
    if (
      minRating !== undefined &&
      (!Number.isFinite(minRating) || minRating < 0 || minRating > 5)
    ) {
      sendValidationError(res, "minRating phải từ 0 đến 5");

      return;
    }

    // Kiểm tra danh mục quán
    const allowedCategories = [
      "ALL",
      "RESTAURANT",
      "CAFE",
      "STREET_FOOD",
      "BAKERY",
      "OTHER",
    ];

    if (!allowedCategories.includes(category)) {
      sendValidationError(res, "Danh mục quán không hợp lệ");

      return;
    }

    // Gọi Service tìm kiếm
    const places = await getNearbyPlaces({
      lat,
      lng,
      radius,
      limit,
      category,
      maxPrice,
      minRating,
    });

    res.status(200).json({
      success: true,
      message: "Tìm quán ăn gần vị trí thành công",
      data: places,
    });
  } catch (error) {
    next(error);
  }
};

// ==========================================
// F07: GET /api/v1/places/:id
// LẤY CHI TIẾT QUÁN ĂN
// ==========================================

export const getPlaceDetailController = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const { id } = req.params;

    if (typeof id !== "string" || !Types.ObjectId.isValid(id)) {
      throw new AppError(400, "VALIDATION_ERROR", "ID quán ăn không hợp lệ");
    }

    const place = await getPlaceById(id);

    if (!place) {
      throw new AppError(404, "NOT_FOUND", "Không tìm thấy quán ăn");
    }

    res.status(200).json({
      success: true,
      message: "Lấy chi tiết quán ăn thành công",
      data: {
        place,
      },
    });
  } catch (error) {
    next(error);
  }
};

// ==========================================
// F08: POST /api/v1/places
// THÊM QUÁN ĂN
// ==========================================

export const createPlaceController = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    // Kiểm tra dữ liệu gửi lên
    const input = validateBody(createPlaceSchema, req.body);

    // Lấy ID người dùng từ middleware
    const userId = res.locals.user.id;

    // Gọi Service tạo quán ăn
    const place = await createPlace(input, userId);

    res.status(201).json({
      success: true,
      message: "Thêm quán ăn thành công",
      data: {
        place,
      },
    });
  } catch (error) {
    next(error);
  }
};

// ==========================================
// F08: PUT /api/v1/places/:id
// CẬP NHẬT QUÁN ĂN
// ==========================================

export const updatePlaceController = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const { id } = req.params;

    // Kiểm tra ID quán ăn
    if (typeof id !== "string" || !Types.ObjectId.isValid(id)) {
      throw new AppError(400, "VALIDATION_ERROR", "ID quán ăn không hợp lệ");
    }

    // Kiểm tra dữ liệu cập nhật
    const input = validateBody(updatePlaceSchema, req.body);

    const userId = res.locals.user.id;
    const role = res.locals.user.role;

    // Gọi Service cập nhật
    const place = await updatePlace(id, input, userId, role);

    res.status(200).json({
      success: true,
      message: "Cập nhật quán ăn thành công",
      data: {
        place,
      },
    });
  } catch (error) {
    next(error);
  }
};

// ==========================================
// F08, F24: DELETE /api/v1/places/:id
// XÓA QUÁN ĂN
// ==========================================

export const deletePlaceController = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const { id } = req.params;

    // Kiểm tra ID quán ăn
    if (typeof id !== "string" || !Types.ObjectId.isValid(id)) {
      throw new AppError(400, "VALIDATION_ERROR", "ID quán ăn không hợp lệ");
    }

    const role = res.locals.user.role;

    // Gọi Service xóa quán ăn
    const result = await deletePlace(id, role);

    res.status(200).json({
      success: true,
      message: "Xóa quán ăn thành công",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};
