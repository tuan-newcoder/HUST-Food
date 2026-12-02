import { Request, Response, NextFunction } from 'express';
import { verifyAccessToken } from '../config/jwt';
import { errorResponse } from '../utils/apiResponse';
import { HTTP_STATUS } from '../constants/httpStatus';
import { ERROR_CODES } from '../constants/errorCodes';
import User, { IUser } from '../models/User';

export interface AuthRequest extends Request {
  user?: IUser | null;
}

export const authenticate = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      errorResponse(
        res,
        HTTP_STATUS.UNAUTHORIZED,
        ERROR_CODES.UNAUTHORIZED,
        'Vui lòng đăng nhập để tiếp tục'
      );
      return;
    }

    const token = authHeader.split(' ')[1];
    if (!token) {
      errorResponse(
        res,
        HTTP_STATUS.UNAUTHORIZED,
        ERROR_CODES.UNAUTHORIZED,
        'Token xác thực không hợp lệ'
      );
      return;
    }

    let decoded;
    try {
      decoded = verifyAccessToken(token);
    } catch (err) {
      if (err instanceof Error && err.name === 'TokenExpiredError') {
        errorResponse(
          res,
          HTTP_STATUS.UNAUTHORIZED,
          ERROR_CODES.TOKEN_EXPIRED,
          'Phiên đăng nhập đã hết hạn'
        );
        return;
      }
      errorResponse(
        res,
        HTTP_STATUS.UNAUTHORIZED,
        ERROR_CODES.INVALID_TOKEN,
        'Token không hợp lệ hoặc đã bị thay đổi'
      );
      return;
    }

    const user = await User.findById(decoded.userId);
    if (!user) {
      errorResponse(
        res,
        HTTP_STATUS.UNAUTHORIZED,
        ERROR_CODES.UNAUTHORIZED,
        'Người dùng không tồn tại'
      );
      return;
    }

    if (user.status === 'BANNED') {
      errorResponse(
        res,
        HTTP_STATUS.FORBIDDEN,
        ERROR_CODES.FORBIDDEN_BANNED,
        'Tài khoản của bạn đã bị khóa do vi phạm tiêu chuẩn cộng đồng'
      );
      return;
    }

    req.user = user;
    next();
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Lỗi xác thực';
    errorResponse(res, HTTP_STATUS.INTERNAL_SERVER_ERROR, ERROR_CODES.INTERNAL_SERVER_ERROR, message);
  }
};

export const optionalAuthenticate = async (
  req: AuthRequest,
  _res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      req.user = null;
      next();
      return;
    }

    const token = authHeader.split(' ')[1];
    if (!token) {
      req.user = null;
      next();
      return;
    }

    try {
      const decoded = verifyAccessToken(token);
      const user = await User.findById(decoded.userId);
      req.user = user && user.status === 'ACTIVE' ? user : null;
    } catch {
      req.user = null;
    }

    next();
  } catch {
    req.user = null;
    next();
  }
};
