import { z } from "zod";

// ========== QUERY: Danh sách thông báo (F21, F22) ==========
export const listNotificationsQuerySchema = z.object({
  cursor: z.string().optional(),
  limit: z.coerce.number().int().min(1).max(50).default(15),
});

export type ListNotificationsQuery = z.infer<
  typeof listNotificationsQuerySchema
>;
