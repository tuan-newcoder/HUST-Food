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
    const host = req.get('host');
    const baseUrl = host ? `${req.protocol}://${host}` : undefined;
    const result = await uploadService.uploadImages(files, baseUrl);
    successResponse(res, HTTP_STATUS.OK, 'Tải ảnh lên thành công', result);
  } catch (error) {
    next(error);
  }
};
