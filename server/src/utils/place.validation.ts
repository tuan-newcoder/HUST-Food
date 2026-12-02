import { z } from "zod";
import { AppError } from "./AppError";

// Kiểm tra định dạng giờ mở cửa, đóng cửa
const timeSchema = z
  .string()
  .regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Giờ phải có định dạng HH:mm");

// Kiểm tra khoảng giá
const priceRangeSchema = z
  .object({
    min: z.number().min(0),
    max: z.number().min(0),
  })
  .strict()
  .refine(
    (value) => value.min <= value.max,
    "Giá tối thiểu không được lớn hơn giá tối đa",
  );

// Schema kiểm tra dữ liệu khi thêm quán ăn
export const createPlaceSchema = z
  .object({
    name: z.string().trim().min(1).max(150),

    category: z.enum(["RESTAURANT", "CAFE", "STREET_FOOD", "BAKERY", "OTHER"]),

    address: z.string().trim().min(1),

    coverImage: z.string().url(),

    images: z.array(z.string().url()).optional(),

    priceRange: priceRangeSchema,

    openingHours: z
      .object({
        open: timeSchema,
        close: timeSchema,
      })
      .strict()
      .optional(),

    menu: z
      .array(
        z
          .object({
            name: z.string().trim().min(1),
            price: z.number().min(0),
            imageUrl: z.string().url().optional(),
          })
          .strict(),
      )
      .optional(),

    location: z
      .object({
        type: z.literal("Point"),
        coordinates: z.tuple([
          z.number().min(-180).max(180),
          z.number().min(-90).max(90),
        ]),
      })
      .strict(),
  })
  .strict();

// Schema kiểm tra dữ liệu khi cập nhật quán ăn
export const updatePlaceSchema = createPlaceSchema
  .partial()
  .refine(
    (data) => Object.keys(data).length > 0,
    "Cần ít nhất một trường để cập nhật",
  );

// Kiểu dữ liệu TypeScript
export type CreatePlaceInput = z.infer<typeof createPlaceSchema>;

export type UpdatePlaceInput = z.infer<typeof updatePlaceSchema>;

// Hàm kiểm tra dữ liệu dùng chung
export function validateBody<T>(schema: z.ZodType<T>, body: unknown): T {
  const result = schema.safeParse(body);

  if (!result.success) {
    throw new AppError(
      400,
      "VALIDATION_ERROR",
      result.error.issues.map((issue) => issue.message).join("; "),
    );
  }

  return result.data;
}
