import { Request, Response, NextFunction } from 'express';
import * as uploadService from '../services/upload.service';
import { successResponse } from '../utils/apiResponse';
import { HTTP_STATUS } from '../constants/httpStatus';

export const uploadImages = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const files = (req.files as Express.Multer.File[]) || [];
    const result = await uploadService.uploadImages(files);
    successResponse(res, HTTP_STATUS.OK, 'Tải ảnh lên thành công', result);
  } catch (error) {
    next(error);
  }
};
