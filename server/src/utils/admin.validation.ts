import { z } from 'zod';
import { REPORT_REASONS } from '../constants/enums';

// ========== BODY: Gửi báo cáo vi phạm (F20) ==========
const objectId = z.string().regex(/^[0-9a-fA-F]{24}$/, 'ID không hợp lệ');

export const createReportSchema = z
  .object({
    targetType: z.enum(['POST', 'REVIEW']),
    targetPostId: objectId.optional(),
    targetReviewId: objectId.optional(),
    reason: z.enum(REPORT_REASONS),
    description: z.string().trim().max(1000).optional(),
  })
  .strict()
  // targetType nào thì bắt buộc có id tương ứng
  .refine((d) => (d.targetType === 'POST' ? !!d.targetPostId : !!d.targetReviewId), {
    message: 'Thiếu targetPostId hoặc targetReviewId tương ứng với targetType',
  });

// ========== QUERY: Danh sách báo cáo (F24) ==========
export const listReportsQuerySchema = z.object({
  status: z.enum(['PENDING', 'RESOLVED', 'REJECTED']).default('PENDING'),
  cursor: z.string().optional(),
  limit: z.coerce.number().int().min(1).max(50).default(20),
});

// ========== BODY: Xử lý báo cáo (F24) ==========
export const resolveReportSchema = z
  .object({ action: z.enum(['HIDE_TARGET', 'REJECT_REPORT']) })
  .strict();

// ========== QUERY: Danh sách người dùng (F25) ==========
export const listUsersQuerySchema = z.object({
  q: z.string().trim().max(100).optional(),
  status: z.enum(['ALL', 'ACTIVE', 'BANNED']).default('ALL'),
  cursor: z.string().optional(),
  limit: z.coerce.number().int().min(1).max(50).default(20),
});

// ========== BODY: Khóa / mở khóa (F25) ==========
export const updateUserStatusSchema = z
  .object({ status: z.enum(['ACTIVE', 'BANNED']) })
  .strict();

export type CreateReportInput = z.infer<typeof createReportSchema>;
export type ListReportsQuery = z.infer<typeof listReportsQuerySchema>;
export type ListUsersQuery = z.infer<typeof listUsersQuerySchema>;
