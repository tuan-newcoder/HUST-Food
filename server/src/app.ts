import express from "express";
import cors from "cors";

import placeRoutes from "./routes/place.route";
import { errorHandler } from "./middlewares/error.middleware";

const app = express();

// Middlewares
app.use(cors());
app.use(express.json());

// API kiểm tra Server
app.get("/api/v1/health", (_req, res) => {
  res.status(200).json({
    success: true,
    message: "HUST-Food Backend is running",
  });
});

// BE2 - Place & Map API
app.use("/api/v1/places", placeRoutes);

// Xử lý API không tồn tại
app.use((_req, res) => {
  res.status(404).json({
    success: false,
    error: {
      code: "NOT_FOUND",
      message: "API không tồn tại",
    },
  });
});

// Xử lý lỗi tập trung
app.use(errorHandler);

export default app;
