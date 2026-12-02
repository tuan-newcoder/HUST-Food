import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { Types } from "mongoose";
import { AppError } from "../utils/AppError";

export const authenticate = (
  req: Request,
  res: Response,
  next: NextFunction,
): void => {
  try {
    // Chỉ sử dụng trong môi trường kiểm thử BE2
    if (
      process.env.NODE_ENV !== "development" ||
      process.env.BE2_TEST_AUTH !== "true"
    ) {
      throw new AppError(
        503,
        "AUTH_UNAVAILABLE",
        "Chưa tích hợp hệ thống xác thực chính thức",
      );
    }

    const secret = process.env.BE2_TEST_JWT_SECRET;

    if (!secret || secret.length < 32) {
      throw new AppError(
        503,
        "AUTH_CONFIG_ERROR",
        "Chưa cấu hình JWT thử nghiệm",
      );
    }

    const authorization = req.headers.authorization;

    if (!authorization?.startsWith("Bearer ")) {
      throw new AppError(401, "UNAUTHORIZED", "Bạn cần đăng nhập");
    }

    const token = authorization.slice(7);

    const decoded = jwt.verify(token, secret, {
      algorithms: ["HS256"],
      issuer: "hust-food-be2-test",
      audience: "be2-local",
    });

    if (
      typeof decoded === "string" ||
      typeof decoded.userId !== "string" ||
      !Types.ObjectId.isValid(decoded.userId) ||
      !["USER", "ADMIN"].includes(decoded.role) ||
      typeof decoded.exp !== "number"
    ) {
      throw new AppError(401, "UNAUTHORIZED", "Token không hợp lệ");
    }

    res.locals.user = {
      id: decoded.userId,
      role: decoded.role,
    };

    next();
  } catch (error) {
    next(
      error instanceof AppError
        ? error
        : new AppError(
            401,
            "UNAUTHORIZED",
            "Token không hợp lệ hoặc đã hết hạn",
          ),
    );
  }
};

export const requireAdmin = (
  _req: Request,
  res: Response,
  next: NextFunction,
): void => {
  if (res.locals.user?.role !== "ADMIN") {
    next(new AppError(403, "FORBIDDEN", "Chỉ Admin mới có quyền thực hiện"));
    return;
  }

  next();
};
