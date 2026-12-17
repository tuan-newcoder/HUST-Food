import { Types } from "mongoose";
import Place from "../models/Place";
import Bookmark from "../models/Bookmark";
import Review from "../models/Review";
import { AppError } from "../utils/appError";
import { HTTP_STATUS } from "../constants/httpStatus";
import { ERROR_CODES } from "../constants/errorCodes";
import type {
  CreatePlaceInput,
  UpdatePlaceInput,
  ListPlacesQuery,
  NearbyPlacesQuery,
} from "../utils/place.validation";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type MongoFilter = Record<string, any>;

const invalidCursor = () =>
  new AppError(
    HTTP_STATUS.BAD_REQUEST,
    ERROR_CODES.VALIDATION_ERROR,
    "Cursor không hợp lệ",
  );

const notFound = () =>
  new AppError(
    HTTP_STATUS.NOT_FOUND,
    ERROR_CODES.NOT_FOUND,
    "Không tìm thấy quán ăn",
  );

// Bộ lọc chung cho danh sách và bản đồ
const buildBaseFilter = (q: {
  category: string;
  maxPrice?: number;
  minRating?: number;
}): MongoFilter => {
  const filter: MongoFilter = { status: "ACTIVE" };
  if (q.category !== "ALL") filter.category = q.category;
  if (q.maxPrice !== undefined) filter["priceRange.min"] = { $lte: q.maxPrice }; // quán có món rẻ nhất <= maxPrice
  if (q.minRating !== undefined)
    filter["averageRatings.overall"] = { $gte: q.minRating };
  return filter;
};

// Trả về tập placeId mà user đã bookmark (1 truy vấn cho cả trang)
const getBookmarkedPlaceIds = async (
  userId: string | null,
  placeIds: Types.ObjectId[],
): Promise<Set<string>> => {
  if (!userId || placeIds.length === 0) return new Set();
  const ids = await Bookmark.find({
    userId,
    targetType: "PLACE",
    placeId: { $in: placeIds },
  }).distinct("placeId");
  return new Set(ids.map(String));
};

// ========== F06: Danh sách quán ăn ==========
export const getPlaces = async (
  query: ListPlacesQuery,
  currentUserId: string | null,
) => {
  const filter = buildBaseFilter(query);

  if (query.q) filter.$text = { $search: query.q };

  // newest -> sắp theo _id; rating/reviews -> sắp theo (giá trị, _id)
  const sortField =
    query.sortBy === "rating"
      ? "averageRatings.overall"
      : query.sortBy === "reviews"
        ? "totalReviews"
        : null;

  // Cursor Pagination
  if (query.cursor) {
    if (sortField === null) {
      if (!Types.ObjectId.isValid(query.cursor)) throw invalidCursor();
      filter._id = { $lt: new Types.ObjectId(query.cursor) };
    } else {
      // cursor = base64url của { v: giá trị sắp xếp, id: _id } của quán cuối trang trước
      let decoded: { v?: unknown; id?: unknown };
      try {
        decoded = JSON.parse(
          Buffer.from(query.cursor, "base64url").toString("utf8"),
        );
      } catch {
        throw invalidCursor();
      }
      if (
        typeof decoded.v !== "number" ||
        typeof decoded.id !== "string" ||
        !Types.ObjectId.isValid(decoded.id)
      ) {
        throw invalidCursor();
      }
      // Lấy quán có giá trị nhỏ hơn, hoặc bằng giá trị nhưng _id nhỏ hơn
      filter.$or = [
        { [sortField]: { $lt: decoded.v } },
        {
          [sortField]: decoded.v,
          _id: { $lt: new Types.ObjectId(decoded.id) },
        },
      ];
    }
  }

  const sort: Record<string, 1 | -1> = sortField
    ? { [sortField]: -1, _id: -1 }
    : { _id: -1 };

  const places = await Place.find(filter)
    .sort(sort)
    .limit(query.limit + 1) // lấy dư 1 bản ghi để biết còn trang sau không
    .select(
      "name category address coverImage priceRange openingHours averageRatings totalReviews",
    )
    .lean();

  const hasMore = places.length > query.limit;
  const data = places.slice(0, query.limit);
  const last = data[data.length - 1];

  let nextCursor: string | null = null;
  if (hasMore && last) {
    if (sortField === null) {
      nextCursor = String(last._id);
    } else {
      const v =
        sortField === "totalReviews"
          ? last.totalReviews
          : last.averageRatings.overall;
      nextCursor = Buffer.from(
        JSON.stringify({ v, id: String(last._id) }),
      ).toString("base64url");
    }
  }

  const bookmarked = await getBookmarkedPlaceIds(
    currentUserId,
    data.map((p) => p._id as Types.ObjectId),
  );

  return {
    data: data.map((p) => ({
      ...p,
      isBookmarked: bookmarked.has(String(p._id)),
    })),
    meta: { nextCursor, hasMore },
  };
};

// ========== F11 - F13: Quán ăn quanh vị trí GPS ==========
export const getNearbyPlaces = async (query: NearbyPlacesQuery) => {
  return Place.aggregate([
    {
      // $geoNear BẮT BUỘC là stage đầu tiên; mọi bộ lọc đặt trong "query"
      $geoNear: {
        near: { type: "Point", coordinates: [query.lng, query.lat] },
        distanceField: "distanceMeters",
        maxDistance: query.radius, // mét (vì dùng GeoJSON + 2dsphere)
        spherical: true,
        key: "location",
        query: buildBaseFilter(query),
      },
    },
    { $limit: query.limit },
    {
      $project: {
        name: 1,
        category: 1,
        address: 1,
        coverImage: 1,
        priceRange: 1,
        openingHours: 1,
        menu: 1,
        location: 1,
        averageRatings: 1,
        totalReviews: 1,
        bookmarksCount: 1,
        distanceMeters: { $round: ["$distanceMeters", 0] },
      },
    },
  ]);
};

// ========== F07: Chi tiết quán ăn ==========
export const getPlaceById = async (
  placeId: string,
  currentUserId: string | null,
) => {
  if (!Types.ObjectId.isValid(placeId)) throw notFound();

  const place = await Place.findOne({ _id: placeId, status: "ACTIVE" })
    .select("-__v")
    .lean();
  if (!place) throw notFound();

  let isBookmarked = false;
  let myReview: unknown = null;

  if (currentUserId) {
    const [bookmark, review] = await Promise.all([
      Bookmark.exists({
        userId: currentUserId,
        targetType: "PLACE",
        placeId: place._id,
      }),
      Review.findOne({ placeId: place._id, authorId: currentUserId })
        .select("-__v")
        .lean(),
    ]);
    isBookmarked = Boolean(bookmark);
    myReview = review;
  }

  return { place: { ...place, isBookmarked, myReview } };
};

// ========== F08: Thêm quán ăn ==========
export const createPlace = async (userId: string, input: CreatePlaceInput) => {
  const place = await Place.create({
    ...input,
    createdBy: userId,
    status: "ACTIVE",
  });
  return { place };
};

// ========== F08: Cập nhật quán ăn (người tạo hoặc Admin) ==========
export const updatePlace = async (
  placeId: string,
  userId: string,
  role: string,
  input: UpdatePlaceInput,
) => {
  if (!Types.ObjectId.isValid(placeId)) throw notFound();

  const place = await Place.findOne({ _id: placeId, status: "ACTIVE" });
  if (!place) throw notFound();

  if (String(place.createdBy) !== userId && role !== "ADMIN") {
    throw new AppError(
      HTTP_STATUS.FORBIDDEN,
      ERROR_CODES.FORBIDDEN,
      "Chỉ người tạo quán hoặc Admin được sửa",
    );
  }

  // Kiểm tra lại min <= max khi chỉ gửi lên một phần priceRange cũ/mới
  place.set(input);
  if (place.priceRange.min > place.priceRange.max) {
    throw new AppError(
      HTTP_STATUS.BAD_REQUEST,
      ERROR_CODES.VALIDATION_ERROR,
      "Giá tối thiểu không được lớn hơn giá tối đa",
    );
  }

  await place.save(); // dùng save() để chạy validator của schema
  return { place };
};

// ========== F08, F24: Xóa quán ăn (Admin) – xóa mềm ==========
export const deletePlace = async (placeId: string) => {
  if (!Types.ObjectId.isValid(placeId)) throw notFound();

  const place = await Place.findOneAndUpdate(
    { _id: placeId, status: "ACTIVE" },
    { $set: { status: "HIDDEN" } },
    { new: true },
  );
  if (!place) throw notFound();

  return { deletedPlaceId: String(place._id) };
};
