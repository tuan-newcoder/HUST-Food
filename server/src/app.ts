import express, { Request, Response } from "express";
import path from "node:path";
import cors from "cors";
import helmet from "helmet";
import corsOptions from "./config/corsOptions";
import apiRoutes from "./routes";
import errorHandler from "./middlewares/error.middleware";
import { errorResponse } from "./utils/apiResponse";
import { HTTP_STATUS } from "./constants/httpStatus";
import { ERROR_CODES } from "./constants/errorCodes";

const app = express();

// Render/AWS đặt server sau proxy: tin 1 lớp proxy để req.ip là IP thật của người dùng (rate limit cần)
app.set("trust proxy", 1);

// Middlewares
app.use(
  helmet({
    // Cho phép Frontend (khác origin) tải ảnh tĩnh từ /uploads
    crossOriginResourcePolicy: { policy: "cross-origin" },
  }),
);
app.use(cors(corsOptions));
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

// Serve ảnh upload cục bộ khi chưa cấu hình Cloudinary
app.use("/uploads", express.static(path.resolve(process.cwd(), "uploads")));

// Health check endpoint
app.get("/health", (_req: Request, res: Response) => {
  res.status(200).json({ status: "UP", timestamp: new Date().toISOString() });
});

// Mount API v1
app.use("/api/v1", apiRoutes);

// 404 Handler for undefined routes
app.use((req: Request, res: Response) => {
  return errorResponse(
    res,
    HTTP_STATUS.NOT_FOUND,
    ERROR_CODES.NOT_FOUND,
    `Không tìm thấy tài nguyên: ${req.method} ${req.originalUrl}`,
  );
});

// Centralized Error Handling Middleware
app.use(errorHandler);

export default app;
