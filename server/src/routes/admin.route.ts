import { Router } from "express";
import * as adminController from "../controllers/admin.controller";
import { authenticate } from "../middlewares/auth.middleware";
import { requireRole } from "../middlewares/role.middleware";
import { validate } from "../middlewares/validate.middleware";
import {
  resolveReportSchema,
  updateUserStatusSchema,
} from "../utils/admin.validation";

// Gắn tại /api/v1/admin – mọi route đều yêu cầu đăng nhập + quyền ADMIN
const router = Router();

router.use(authenticate, requireRole("ADMIN"));

router.get("/stats", adminController.getStats); // F23
router.get("/reports", adminController.getReports); // F24
router.patch(
  "/reports/:id",
  validate(resolveReportSchema),
  adminController.resolveReport,
); // F24
router.get("/users", adminController.getUsers); // F25
router.patch(
  "/users/:id/status",
  validate(updateUserStatusSchema),
  adminController.updateUserStatus,
); // F25

export default router;
