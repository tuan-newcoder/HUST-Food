import { Types } from "mongoose";
import Place from "../models/Place";
import { AppError } from "../utils/AppError";

import type {
  CreatePlaceInput,
  UpdatePlaceInput,
} from "../utils/place.validation";

// ==========================================
// KHAI BÁO KIỂU DỮ LIỆU
// ==========================================

interface GetPlacesQuery {
  q?: string;
  category?: string;
  maxPrice?: string;
  minRating?: string;
  cursor?: string;
  limit?: string;
}

export interface NearbyPlacesQuery {
  lat: number;
  lng: number;
  radius: number;
  category?: string;
  maxPrice?: number;
  minRating?: number;
  limit: number;
}

// ==========================================
// F06: LẤY DANH SÁCH QUÁN ĂN
// ==========================================

export const getPlaces = async (query: GetPlacesQuery) => {
  const pageSize = Math.min(50, Math.max(1, Number(query.limit) || 12));

  // Chỉ lấy quán đang hoạt động
  const filter: Record<string, unknown> = {
    status: "ACTIVE",
  };

  // Tìm kiếm theo tên, địa chỉ, món ăn
  if (query.q?.trim()) {
    filter.$text = {
      $search: query.q.trim(),
    };
  }

  // Lọc theo danh mục
  if (query.category && query.category !== "ALL") {
    filter.category = query.category;
  }

  // Lọc theo mức giá tối đa
  if (query.maxPrice !== undefined) {
    const maxPrice = Number(query.maxPrice);

    if (Number.isFinite(maxPrice) && maxPrice >= 0) {
      filter["priceRange.max"] = {
        $lte: maxPrice,
      };
    }
  }

  // Lọc theo điểm đánh giá
  if (query.minRating !== undefined) {
    const minRating = Number(query.minRating);

    if (Number.isFinite(minRating) && minRating >= 0 && minRating <= 5) {
      filter["averageRatings.overall"] = {
        $gte: minRating,
      };
    }
  }

  // Cursor Pagination
  if (query.cursor) {
    if (!Types.ObjectId.isValid(query.cursor)) {
      throw new AppError(400, "VALIDATION_ERROR", "Cursor không hợp lệ");
    }

    filter._id = {
      $lt: new Types.ObjectId(query.cursor),
    };
  }

  // Truy vấn MongoDB
  const places = await Place.find(filter)
    .sort({ _id: -1 })
    .limit(pageSize + 1)
    .lean();

  const hasMore = places.length > pageSize;

  const data = places.slice(0, pageSize);

  const nextCursor =
    hasMore && data.length > 0 ? String(data[data.length - 1]._id) : null;

  return {
    data,
    meta: {
      nextCursor,
      hasMore,
    },
  };
};

// ==========================================
// F11 - F13: TÌM QUÁN ĂN THEO GPS
// ==========================================

export const getNearbyPlaces = async (params: NearbyPlacesQuery) => {
  // Chỉ lấy quán đang hoạt động
  const filter: Record<string, unknown> = {
    status: "ACTIVE",
  };

  // Lọc danh mục
  if (params.category && params.category !== "ALL") {
    filter.category = params.category;
  }

  // Lọc theo giá
  if (params.maxPrice !== undefined) {
    filter["priceRange.max"] = {
      $lte: params.maxPrice,
    };
  }

  // Lọc theo điểm sao
  if (params.minRating !== undefined) {
    filter["averageRatings.overall"] = {
      $gte: params.minRating,
    };
  }

  // Truy vấn không gian địa lý
  const places = await Place.aggregate([
    {
      $geoNear: {
        near: {
          type: "Point",
          coordinates: [params.lng, params.lat],
        },

        distanceField: "distanceMeters",
        maxDistance: params.radius,
        spherical: true,
        key: "location",
        query: filter,
      },
    },

    // Giới hạn số lượng kết quả
    {
      $limit: params.limit,
    },

    // Chỉ trả về các trường cần thiết
    {
      $project: {
        name: 1,
        category: 1,
        address: 1,
        coverImage: 1,
        priceRange: 1,
        openingHours: 1,
        location: 1,
        averageRatings: 1,
        totalReviews: 1,

        distanceMeters: {
          $round: ["$distanceMeters", 0],
        },
      },
    },
  ]);

  return places;
};

// ==========================================
// F07: LẤY CHI TIẾT QUÁN ĂN
// ==========================================

export const getPlaceById = async (id: string) => {
  const place = await Place.findOne({
    _id: new Types.ObjectId(id),
    status: "ACTIVE",
  })
    .select("-__v")
    .lean();

  return place;
};

// ==========================================
// F08: THÊM QUÁN ĂN
// ==========================================

export const createPlace = async (input: CreatePlaceInput, userId: string) => {
  const place = await Place.create({
    ...input,

    createdBy: new Types.ObjectId(userId),

    status: "ACTIVE",
  });

  return place;
};

// ==========================================
// F08: CẬP NHẬT QUÁN ĂN
// ==========================================

export const updatePlace = async (
  id: string,
  input: UpdatePlaceInput,
  userId: string,
  role: string,
) => {
  // Tìm quán ăn đang hoạt động
  const place = await Place.findOne({
    _id: id,
    status: "ACTIVE",
  });

  // Kiểm tra quán ăn có tồn tại không
  if (!place) {
    throw new AppError(404, "NOT_FOUND", "Không tìm thấy quán ăn");
  }

  // Chỉ người tạo quán hoặc Admin được sửa
  if (String(place.createdBy) !== userId && role !== "ADMIN") {
    throw new AppError(403, "FORBIDDEN", "Bạn không có quyền sửa quán ăn này");
  }

  // Cập nhật dữ liệu đã được validation
  place.set(input);

  // Lưu thay đổi vào MongoDB
  await place.save();

  return place;
};

// ==========================================
// F08, F24: XÓA QUÁN ĂN
// ==========================================

export const deletePlace = async (id: string, role: string) => {
  // Chỉ Admin mới được xóa quán
  if (role !== "ADMIN") {
    throw new AppError(403, "FORBIDDEN", "Chỉ Admin mới được xóa quán ăn");
  }

  // Xóa mềm: ACTIVE -> HIDDEN
  const place = await Place.findOneAndUpdate(
    {
      _id: id,
      status: "ACTIVE",
    },
    {
      $set: {
        status: "HIDDEN",
      },
    },
    {
      new: true,
      runValidators: true,
    },
  );

  // Kiểm tra quán ăn có tồn tại không
  if (!place) {
    throw new AppError(404, "NOT_FOUND", "Không tìm thấy quán ăn");
  }

  return {
    deletedPlaceId: String(place._id),
  };
};
