import { Response } from 'express';

export interface PaginationMeta {
  nextCursor: string | null;
  hasMore: boolean;
  unreadCount?: number;
}

export const successResponse = <T>(
  res: Response,
  statusCode = 200,
  message = 'Thành công',
  data: T | null = null,
  meta: PaginationMeta | null = null
): Response => {
  const responseBody: Record<string, unknown> = {
    success: true,
    message,
  };

  if (data !== null) {
    responseBody.data = data;
  }

  if (meta !== null) {
    responseBody.meta = meta;
  }

  return res.status(statusCode).json(responseBody);
};

export const errorResponse = (
  res: Response,
  statusCode = 500,
  code = 'INTERNAL_SERVER_ERROR',
  message = 'Đã có lỗi xảy ra',
  details: string[] = []
): Response => {
  return res.status(statusCode).json({
    success: false,
    error: {
      code,
      message,
      ...(details.length > 0 ? { details } : {}),
    },
  });
};
