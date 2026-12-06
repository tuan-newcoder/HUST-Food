import { Request, Response, NextFunction } from "express";
import { errorResponse } from "../utils/apiResponse";
import { HTTP_STATUS } from "../constants/httpStatus";

/**
 * Rate limiting theo thuật toán "cửa sổ cố định" (fixed window), lưu trong bộ nhớ.
 * - Mỗi IP có 1 bộ đếm trong mỗi khoảng windowMs; vượt quá max -> trả 429.
 * - Độ phức tạp: O(1) mỗi request (tra Map theo key).
 * - Không cần cài thêm thư viện. Lưu ý: nếu chạy nhiều instance server thì mỗi
 *   instance đếm riêng (muốn dùng chung phải chuyển sang Redis).
 */
interface RateLimitOptions {
  name: string; // tên bộ đếm, để các limiter không dùng chung key
  windowMs: number; // độ dài cửa sổ (ms)
  max: number; // số request tối đa trong 1 cửa sổ
  message: string; // thông báo khi bị chặn
  methods?: string[]; // chỉ đếm các method này (bỏ trống = đếm tất cả)
}

export const createRateLimiter = ({
  name,
  windowMs,
  max,
  message,
  methods,
}: RateLimitOptions) => {
  const hits = new Map<string, { count: number; resetAt: number }>();

  // Định kỳ xóa các bộ đếm đã hết hạn để Map không phình to mãi
  const cleaner = setInterval(() => {
    const now = Date.now();
    for (const [key, entry] of hits) {
      if (entry.resetAt <= now) hits.delete(key);
    }
  }, windowMs);
  cleaner.unref(); // không giữ tiến trình Node sống chỉ vì timer này

  return (req: Request, res: Response, next: NextFunction): void => {
    // Không giới hạn khi chạy test tự động
    if (process.env.NODE_ENV === "test") return next();
    if (methods && !methods.includes(req.method)) return next();

    const key = `${name}:${req.ip}`;
    const now = Date.now();

    let entry = hits.get(key);
    if (!entry || entry.resetAt <= now) {
      entry = { count: 0, resetAt: now + windowMs };
      hits.set(key, entry);
    }
    entry.count += 1;

    const secondsToReset = Math.ceil((entry.resetAt - now) / 1000);
    res.setHeader("RateLimit-Limit", String(max));
    res.setHeader(
      "RateLimit-Remaining",
      String(Math.max(0, max - entry.count)),
    );
    res.setHeader("RateLimit-Reset", String(secondsToReset));

    if (entry.count > max) {
      res.setHeader("Retry-After", String(secondsToReset));
      errorResponse(
        res,
        HTTP_STATUS.TOO_MANY_REQUESTS,
        "TOO_MANY_REQUESTS",
        message,
      );
      return;
    }

    next();
  };
};

// ================= Các bộ giới hạn dùng trong routes/index.ts =================

// Toàn bộ API: 500 request / 15 phút / IP
export const apiLimiter = createRateLimiter({
  name: "api",
  windowMs: 15 * 60 * 1000,
  max: 500,
  message: "Bạn gửi quá nhiều yêu cầu, vui lòng thử lại sau ít phút",
});

// Đăng nhập / quên mật khẩu: 20 lần / 15 phút / IP (chống dò mật khẩu)
export const authLimiter = createRateLimiter({
  name: "auth",
  windowMs: 15 * 60 * 1000,
  max: 20,
  methods: ["POST"],
  message: "Bạn thử đăng nhập quá nhiều lần, vui lòng thử lại sau 15 phút",
});

// Thao tác ghi (đăng bài, review, bình luận...): 30 lần / phút / IP
export const writeLimiter = createRateLimiter({
  name: "write",
  windowMs: 60 * 1000,
  max: 30,
  methods: ["POST", "PUT", "PATCH", "DELETE"],
  message: "Bạn thao tác quá nhanh, vui lòng chậm lại",
});

// Gửi báo cáo vi phạm: 10 lần / giờ / IP
export const reportLimiter = createRateLimiter({
  name: "report",
  windowMs: 60 * 60 * 1000,
  max: 10,
  methods: ["POST"],
  message: "Bạn đã gửi quá nhiều báo cáo, vui lòng thử lại sau",
});
