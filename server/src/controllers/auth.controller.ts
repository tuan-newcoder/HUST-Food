import { Response, NextFunction } from 'express';
import * as authService from '../services/auth.service';
import { successResponse } from '../utils/apiResponse';
import { HTTP_STATUS } from '../constants/httpStatus';
import { AuthRequest } from '../middlewares/auth.middleware';

export const register = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const result = await authService.register(req.body);
    successResponse(res, HTTP_STATUS.CREATED, 'Đăng ký tài khoản thành công', result);
  } catch (error) {
    next(error);
  }
};

export const login = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const result = await authService.login(req.body);
    successResponse(res, HTTP_STATUS.OK, 'Đăng nhập thành công', result);
  } catch (error) {
    next(error);
  }
};

export const refresh = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const result = await authService.refresh(req.body.refreshToken);
    successResponse(res, HTTP_STATUS.OK, 'Làm mới token thành công', result);
  } catch (error) {
    next(error);
  }
};

export const logout = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const result = await authService.logout(String(req.user!._id));
    successResponse(res, HTTP_STATUS.OK, 'Đăng xuất thành công', result);
  } catch (error) {
    next(error);
  }
};

export const forgotPassword = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const result = await authService.forgotPassword(req.body.email);
    successResponse(res, HTTP_STATUS.OK, result.message, result);
  } catch (error) {
    next(error);
  }
};

export const resetPassword = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const result = await authService.resetPassword(
      req.body.token,
      req.body.newPassword
    );
    successResponse(res, HTTP_STATUS.OK, 'Đặt lại mật khẩu thành công', result);
  } catch (error) {
    next(error);
  }
};

export const changePassword = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const result = await authService.changePassword(
      String(req.user!._id),
      req.body.currentPassword,
      req.body.newPassword
    );
    successResponse(res, HTTP_STATUS.OK, 'Đổi mật khẩu thành công', result);
  } catch (error) {
    next(error);
  }
};
