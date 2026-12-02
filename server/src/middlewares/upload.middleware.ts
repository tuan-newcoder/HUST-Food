import multer, { FileFilterCallback } from 'multer';
import { Request } from 'express';
import AppError from '../utils/appError';
import { MAX_IMAGE_COUNT, MAX_IMAGE_SIZE_BYTES } from '../constants/enums';
import { HTTP_STATUS } from '../constants/httpStatus';
import { ERROR_CODES } from '../constants/errorCodes';

const storage = multer.memoryStorage();

const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];

const fileFilter = (
  _req: Request,
  file: Express.Multer.File,
  cb: FileFilterCallback
): void => {
  if (ALLOWED_MIME_TYPES.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(
      new AppError(
        HTTP_STATUS.BAD_REQUEST,
        ERROR_CODES.VALIDATION_ERROR,
        'Chỉ chấp nhận file ảnh định dạng .jpg, .png hoặc .webp'
      )
    );
  }
};

export const uploadImagesMiddleware = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: MAX_IMAGE_SIZE_BYTES,
    files: MAX_IMAGE_COUNT,
  },
}).array('images', MAX_IMAGE_COUNT);
