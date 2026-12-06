import { Router } from "express";
import * as notificationController from "../controllers/notification.controller";
import { authenticate } from "../middlewares/auth.middleware";

// Gắn tại /api/v1/notifications – tất cả đều cần đăng nhập
const router = Router();

router.use(authenticate);

router.get("/", notificationController.getMyNotifications); // F21, F22
router.patch("/read-all", notificationController.markAllAsRead); // F22 (đặt trước /:id)
router.patch("/:id/read", notificationController.markAsRead); // F22

export default router;
