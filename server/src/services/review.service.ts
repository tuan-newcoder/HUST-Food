import { Types } from "mongoose";
import Place from "../models/Place";
import Review from "../models/Review";
import { AppError } from "../utils/appError";
import { HTTP_STATUS } from "../constants/httpStatus";
import { ERROR_CODES } from "../constants/errorCodes";
import type {
  CreateReviewInput,
  UpdateReviewInput,
  ListReviewsQuery,
} from "../utils/review.validation";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type MongoFilter = Record<string, any>;

// Các trường của tác giả trả về cho client
const AUTHOR_FIELDS = "username fullName avatarUrl";

const placeNotFound = () =>
  new AppError(
    HTTP_STATUS.NOT_FOUND,
    ERROR_CODES.NOT_FOUND,
    "Không tìm thấy quán ăn",
  );

const reviewNotFound = () =>
  new AppError(
    HTTP_STATUS.NOT_FOUND,
    ERROR_CODES.NOT_FOUND,
    "Không tìm thấy đánh giá",
  );

// Làm tròn 1 chữ số thập phân: 4.25 -> 4.3
const round1 = (n: number): number => Math.round(n * 10) / 10;

// Đổi tên authorId (đã populate) thành author cho đúng đặc tả API
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const toReviewItem = (review: any) => {
  const { authorId, __v, ...rest } = review;
  return { ...rest, author: authorId };
};

// ==========================================================
// Tính lại điểm trung bình của quán từ các review PUBLISHED
// Gọi sau mỗi lần POST / PUT / DELETE review (và khi Admin ẩn review)
// Độ phức tạp: O(k) với k = số review của quán (dùng index placeId)
// ==========================================================
export const recalculatePlaceRatings = async (
  placeId: Types.ObjectId | string,
) => {
  const placeObjectId = new Types.ObjectId(String(placeId));

  const [stats] = await Review.aggregate([
    { $match: { placeId: placeObjectId, status: "PUBLISHED" } },
    {
      $group: {
        _id: "$placeId",
        totalReviews: { $sum: 1 },
        taste: { $avg: "$ratings.taste" },
        price: { $avg: "$ratings.price" },
        hygiene: { $avg: "$ratings.hygiene" },
        service: { $avg: "$ratings.service" },
      },
    },
  ]);

  // Không còn review nào -> đưa về 0
  const averageRatings = stats
    ? {
        taste: round1(stats.taste),
        price: round1(stats.price),
        hygiene: round1(stats.hygiene),
        service: round1(stats.service),
        // overall = trung bình 4 tiêu chí (tính từ giá trị chưa làm tròn cho chính xác)
        overall: round1(
          (stats.taste + stats.price + stats.hygiene + stats.service) / 4,
        ),
      }
    : { taste: 0, price: 0, hygiene: 0, service: 0, overall: 0 };

  const totalReviews = stats ? stats.totalReviews : 0;

  await Place.updateOne(
    { _id: placeObjectId },
    { $set: { averageRatings, totalReviews } },
  );

  return { averageRatings, totalReviews };
};

// ========== F10: Danh sách đánh giá của quán ==========
export const getPlaceReviews = async (
  placeId: string,
  query: ListReviewsQuery,
) => {
  if (!Types.ObjectId.isValid(placeId)) throw placeNotFound();

  const filter: MongoFilter = {
    placeId: new Types.ObjectId(placeId),
    status: "PUBLISHED",
  };

  // Lọc theo sao: star=4 nghĩa là 4 <= overall < 5 ; star=5 nghĩa là overall = 5
  if (query.star !== "ALL") {
    const star = Number(query.star);
    filter["ratings.overall"] = star === 5 ? 5 : { $gte: star, $lt: star + 1 };
  }

  // Lọc có ảnh / không có ảnh
  if (query.hasImages === "true") filter["images.0"] = { $exists: true };
  if (query.hasImages === "false") filter["images.0"] = { $exists: false };

  // Cursor pagination theo _id (mới nhất trước)
  if (query.cursor) {
    if (!Types.ObjectId.isValid(query.cursor)) {
      throw new AppError(
        HTTP_STATUS.BAD_REQUEST,
        ERROR_CODES.VALIDATION_ERROR,
        "Cursor không hợp lệ",
      );
    }
    filter._id = { $lt: new Types.ObjectId(query.cursor) };
  }

  const reviews = await Review.find(filter)
    .sort({ _id: -1 })
    .limit(query.limit + 1)
    .populate("authorId", AUTHOR_FIELDS)
    .lean();

  const hasMore = reviews.length > query.limit;
  const data = reviews.slice(0, query.limit);
  const nextCursor =
    hasMore && data.length > 0 ? String(data[data.length - 1]._id) : null;

  return { data: data.map(toReviewItem), meta: { nextCursor, hasMore } };
};

// ========== F09: Viết đánh giá ==========
export const createReview = async (
  placeId: string,
  userId: string,
  input: CreateReviewInput,
) => {
  if (!Types.ObjectId.isValid(placeId)) throw placeNotFound();

  const place = await Place.exists({ _id: placeId, status: "ACTIVE" });
  if (!place) throw placeNotFound();

  // Mỗi user chỉ được đánh giá 1 lần / quán
  const existed = await Review.exists({ placeId, authorId: userId });
  if (existed) {
    throw new AppError(
      HTTP_STATUS.BAD_REQUEST,
      ERROR_CODES.DUPLICATE_REVIEW,
      "Bạn đã đánh giá quán này rồi, hãy sửa đánh giá cũ",
    );
  }

  let review;
  try {
    // create() chạy hook pre('save') của Review -> tự tính ratings.overall
    review = await Review.create({ ...input, placeId, authorId: userId });
  } catch (error) {
    // Trường hợp 2 request gửi cùng lúc: unique index chặn bản thứ 2
    if ((error as { code?: number }).code === 11000) {
      throw new AppError(
        HTTP_STATUS.BAD_REQUEST,
        ERROR_CODES.DUPLICATE_REVIEW,
        "Bạn đã đánh giá quán này rồi, hãy sửa đánh giá cũ",
      );
    }
    throw error;
  }

  const updatedPlaceStats = await recalculatePlaceRatings(placeId);
  await review.populate("authorId", AUTHOR_FIELDS);

  return { review: toReviewItem(review.toObject()), updatedPlaceStats };
};

// ========== F10: Sửa đánh giá (chỉ tác giả) ==========
export const updateReview = async (
  reviewId: string,
  userId: string,
  input: UpdateReviewInput,
) => {
  if (!Types.ObjectId.isValid(reviewId)) throw reviewNotFound();

  const review = await Review.findById(reviewId);
  if (!review || review.status !== "PUBLISHED") throw reviewNotFound();

  if (String(review.authorId) !== userId) {
    throw new AppError(
      HTTP_STATUS.FORBIDDEN,
      ERROR_CODES.FORBIDDEN,
      "Bạn chỉ được sửa đánh giá của chính mình",
    );
  }

  // Gộp điểm mới với điểm cũ: tiêu chí nào không gửi thì giữ nguyên
  if (input.ratings) {
    const current = review.ratings;
    review.ratings = {
      taste: input.ratings.taste ?? current.taste,
      price: input.ratings.price ?? current.price,
      hygiene: input.ratings.hygiene ?? current.hygiene,
      service: input.ratings.service ?? current.service,
    };
  }
  if (input.content !== undefined) review.content = input.content;
  if (input.images !== undefined) review.images = input.images;

  // BẮT BUỘC dùng save() (không dùng findByIdAndUpdate) để hook pre('save') tính lại overall
  await review.save();

  const updatedPlaceStats = await recalculatePlaceRatings(review.placeId);
  await review.populate("authorId", AUTHOR_FIELDS);

  return { review: toReviewItem(review.toObject()), updatedPlaceStats };
};

// ========== F10: Xóa đánh giá (tác giả hoặc Admin) ==========
export const deleteReview = async (
  reviewId: string,
  userId: string,
  role: string,
) => {
  if (!Types.ObjectId.isValid(reviewId)) throw reviewNotFound();

  const review = await Review.findById(reviewId);
  if (!review) throw reviewNotFound();

  if (String(review.authorId) !== userId && role !== "ADMIN") {
    throw new AppError(
      HTTP_STATUS.FORBIDDEN,
      ERROR_CODES.FORBIDDEN,
      "Bạn chỉ được xóa đánh giá của chính mình",
    );
  }

  const placeId = review.placeId;
  await review.deleteOne();

  const updatedPlaceStats = await recalculatePlaceRatings(placeId);

  return { deletedReviewId: reviewId, updatedPlaceStats };
};
