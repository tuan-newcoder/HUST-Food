import { Router } from "express";

import {
  getPlacesController,
  getNearbyPlacesController,
  getPlaceDetailController,
  createPlaceController,
  updatePlaceController,
  deletePlaceController,
} from "../controllers/place.controller";

import {
  authenticate,
  requireAdmin,
} from "../middlewares/be2-test-auth.middleware";

const router = Router();

// ==========================================
// PUBLIC ROUTES
// Không yêu cầu đăng nhập
// ==========================================

// F06: Lấy danh sách quán ăn
router.get("/", getPlacesController);

// F11 - F13: Tìm quán ăn theo GPS
router.get("/nearby", getNearbyPlacesController);

// F07: Lấy chi tiết quán ăn
router.get("/:id", getPlaceDetailController);

// ==========================================
// PROTECTED ROUTES
// Yêu cầu xác thực JWT
// ==========================================

// F08: Thêm quán ăn
router.post("/", authenticate, createPlaceController);

// F08: Cập nhật quán ăn
// Chỉ người tạo hoặc Admin
router.put("/:id", authenticate, updatePlaceController);

// F08, F24: Xóa quán ăn
// Chỉ Admin
router.delete("/:id", authenticate, requireAdmin, deletePlaceController);

export default router;
