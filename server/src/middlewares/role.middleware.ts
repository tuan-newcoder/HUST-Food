import { Request, Response, NextFunction } from 'express';
import { errorResponse } from '../utils/apiResponse';
import { HTTP_STATUS } from '../constants/httpStatus';
import { ERROR_CODES } from '../constants/errorCodes';

export const requireRole = (...roles: string[]) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    const user = (req as Request & { user?: { role: string } }).user;
    if (!user) {
      errorResponse(
        res,
        HTTP_STATUS.UNAUTHORIZED,
        ERROR_CODES.UNAUTHORIZED,
        'Vui lòng đăng nhập để tiếp tục'
      );
      return;
    }

    if (!roles.includes(user.role)) {
      errorResponse(
        res,
        HTTP_STATUS.FORBIDDEN,
        ERROR_CODES.FORBIDDEN,
        'Bạn không có quyền thực hiện thao tác này'
      );
      return;
    }

    next();
  };
};
