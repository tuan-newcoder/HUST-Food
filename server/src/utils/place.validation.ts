import { z } from "zod";
import { PLACE_CATEGORIES } from "../constants/enums";
import { AppError } from "./appError";
import { HTTP_STATUS } from "../constants/httpStatus";
import { ERROR_CODES } from "../constants/errorCodes";

// Danh mục dùng cho bộ lọc (thêm 'ALL' = không lọc)
const CATEGORY_FILTERS = ["ALL", ...PLACE_CATEGORIES] as const;

// Giờ dạng HH:mm, VD: 07:30, 22:00
const timeSchema = z
  .string()
  .regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Giờ phải có định dạng HH:mm");

// ========== BODY: Thêm / sửa quán (F08) ==========
export const createPlaceSchema = z
  .object({
    name: z.string().trim().min(1, "Tên quán không được để trống").max(150),
    category: z.enum(PLACE_CATEGORIES),
    address: z.string().trim().min(1, "Địa chỉ không được để trống"),
    coverImage: z.string().url("Ảnh bìa phải là URL"),
    images: z.array(z.string().url()).max(10).optional(),
    priceRange: z
      .object({ min: z.number().min(0), max: z.number().min(0) })
      .refine(
        (p) => p.min <= p.max,
        "Giá tối thiểu không được lớn hơn giá tối đa",
      ),
    openingHours: z.object({ open: timeSchema, close: timeSchema }).optional(),
    menu: z
      .array(
        z.object({
          name: z.string().trim().min(1),
          price: z.number().min(0),
          imageUrl: z.string().url().optional(),
        }),
      )
      .optional(),
    location: z.object({
      type: z.literal("Point"),
      // GeoJSON: [kinh độ (lng), vĩ độ (lat)]
      coordinates: z.tuple([
        z.number().min(-180).max(180),
        z.number().min(-90).max(90),
      ]),
    }),
  })
  .strict(); // Chặn client gửi averageRatings, totalReviews, createdBy...

export const updatePlaceSchema = createPlaceSchema
  .partial()
  .refine(
    (data) => Object.keys(data).length > 0,
    "Cần ít nhất một trường để cập nhật",
  );

// ========== QUERY: Danh sách quán (F06) ==========
export const listPlacesQuerySchema = z.object({
  q: z.string().trim().max(100).optional(),
  category: z.enum(CATEGORY_FILTERS).default("ALL"),
  maxPrice: z.coerce.number().min(0).optional(),
  minRating: z.coerce.number().min(0).max(5).optional(),
  sortBy: z.enum(["newest", "rating", "reviews"]).default("newest"),
  cursor: z.string().optional(),
  limit: z.coerce.number().int().min(1).max(50).default(12),
});

// ========== QUERY: Quán gần vị trí (F11 - F13) ==========
export const nearbyPlacesQuerySchema = z.object({
  lat: z.coerce.number().min(-90).max(90),
  lng: z.coerce.number().min(-180).max(180),
  radius: z.coerce.number().min(500).max(5000).default(1500), // mét
  category: z.enum(CATEGORY_FILTERS).default("ALL"),
  maxPrice: z.coerce.number().min(0).optional(),
  minRating: z.coerce.number().min(0).max(5).optional(),
  limit: z.coerce.number().int().min(1).max(50).default(50),
});

export type CreatePlaceInput = z.infer<typeof createPlaceSchema>;
export type UpdatePlaceInput = z.infer<typeof updatePlaceSchema>;
export type ListPlacesQuery = z.infer<typeof listPlacesQuerySchema>;
export type NearbyPlacesQuery = z.infer<typeof nearbyPlacesQuerySchema>;

// Kiểm tra query string; sai thì ném lỗi 400 cho errorHandler của BE1 xử lý
export const parseQuery = <T extends z.ZodType>(
  schema: T,
  query: unknown,
): z.infer<T> => {
  const result = schema.safeParse(query);
  if (!result.success) {
    const details = result.error.issues.map(
      (i) => `${i.path.join(".")}: ${i.message}`,
    );
    throw new AppError(
      HTTP_STATUS.BAD_REQUEST,
      ERROR_CODES.VALIDATION_ERROR,
      details[0],
      details,
    );
  }
  return result.data;
};
