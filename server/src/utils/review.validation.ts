import { z } from "zod";

// Điểm từng tiêu chí: số nguyên 1..5
const score = z
  .number()
  .int()
  .min(1, "Điểm tối thiểu là 1")
  .max(5, "Điểm tối đa là 5");

// 4 tiêu chí bắt buộc (overall do server tự tính)
const ratingsSchema = z
  .object({
    taste: score, // Hương vị
    price: score, // Giá cả
    hygiene: score, // Vệ sinh
    service: score, // Phục vụ
  })
  .strict();

// ========== BODY: Viết đánh giá (F09) ==========
export const createReviewSchema = z
  .object({
    ratings: ratingsSchema,
    content: z
      .string()
      .trim()
      .min(10, "Nhận xét tối thiểu 10 ký tự")
      .max(2000, "Nhận xét tối đa 2000 ký tự"),
    images: z.array(z.string().url()).max(5, "Tối đa 5 ảnh").optional(),
  })
  .strict(); // chặn client gửi overall, status, authorId...

// ========== BODY: Sửa đánh giá (F10) ==========
export const updateReviewSchema = z
  .object({
    ratings: ratingsSchema
      .partial()
      .refine(
        (r) => Object.keys(r).length > 0,
        "ratings cần ít nhất 1 tiêu chí",
      )
      .optional(),
    content: z
      .string()
      .trim()
      .min(10, "Nhận xét tối thiểu 10 ký tự")
      .max(2000)
      .optional(),
    images: z.array(z.string().url()).max(5, "Tối đa 5 ảnh").optional(),
  })
  .strict()
  .refine(
    (data) => Object.keys(data).length > 0,
    "Cần ít nhất một trường để cập nhật",
  );

// ========== QUERY: Danh sách đánh giá của quán (F10) ==========
export const listReviewsQuerySchema = z.object({
  star: z.enum(["ALL", "1", "2", "3", "4", "5"]).default("ALL"),
  hasImages: z.enum(["true", "false"]).optional(),
  cursor: z.string().optional(),
  limit: z.coerce.number().int().min(1).max(50).default(10),
});

export type CreateReviewInput = z.infer<typeof createReviewSchema>;
export type UpdateReviewInput = z.infer<typeof updateReviewSchema>;
export type ListReviewsQuery = z.infer<typeof listReviewsQuerySchema>;
