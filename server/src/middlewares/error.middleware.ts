import { Request, Response, NextFunction } from 'express';
import multer from 'multer';
import { errorResponse } from '../utils/apiResponse';
import { HTTP_STATUS } from '../constants/httpStatus';
import { ERROR_CODES } from '../constants/errorCodes';
import AppError from '../utils/appError';

export const errorHandler = (
  err: Error & {
    statusCode?: number;
    code?: string | number;
    details?: string[];
    keyValue?: Record<string, unknown>;
    errors?: Record<string, { message: string }>;
  },
  _req: Request,
  res: Response,
  _next: NextFunction
): Response => {
  if (process.env.NODE_ENV !== 'test') {
    console.error('[Error]', err);
  }

  if (err instanceof AppError) {
    return errorResponse(res, err.statusCode, err.code, err.message, err.details);
  }

  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return errorResponse(
        res,
        HTTP_STATUS.BAD_REQUEST,
        ERROR_CODES.VALIDATION_ERROR,
        'Kích thước mỗi ảnh không được vượt quá 5MB'
      );
    }
    if (err.code === 'LIMIT_FILE_COUNT') {
      return errorResponse(
        res,
        HTTP_STATUS.BAD_REQUEST,
        ERROR_CODES.VALIDATION_ERROR,
        'Chỉ được tải lên tối đa 5 ảnh mỗi lần'
      );
    }
    return errorResponse(
      res,
      HTTP_STATUS.BAD_REQUEST,
      ERROR_CODES.UPLOAD_ERROR,
      err.message
    );
  }

  if (err.name === 'ValidationError' && err.errors) {
    const details = Object.values(err.errors).map((e) => e.message);
    return errorResponse(
      res,
      HTTP_STATUS.BAD_REQUEST,
      ERROR_CODES.VALIDATION_ERROR,
      details[0] || 'Dữ liệu không hợp lệ',
      details
    );
  }

  if (err.name === 'CastError') {
    return errorResponse(
      res,
      HTTP_STATUS.BAD_REQUEST,
      ERROR_CODES.BAD_REQUEST,
      'ID không đúng định dạng'
    );
  }

  if (err.code === 11000 && err.keyValue) {
    const field = Object.keys(err.keyValue)[0];
    return errorResponse(
      res,
      HTTP_STATUS.BAD_REQUEST,
      ERROR_CODES.BAD_REQUEST,
      `Giá trị trường '${field}' đã tồn tại trong hệ thống`
    );
  }

  return errorResponse(
    res,
    err.statusCode || HTTP_STATUS.INTERNAL_SERVER_ERROR,
    typeof err.code === 'string' ? err.code : ERROR_CODES.INTERNAL_SERVER_ERROR,
    err.message || 'Lỗi máy chủ nội bộ'
  );
};

export default errorHandler;
