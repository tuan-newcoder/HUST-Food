import { Router } from "express";
import * as reportController from "../controllers/report.controller";
import { authenticate } from "../middlewares/auth.middleware";
import { validate } from "../middlewares/validate.middleware";
import { createReportSchema } from "../utils/admin.validation";

// Gắn tại /api/v1/reports
const router = Router();

router.post(
  "/",
  authenticate,
  validate(createReportSchema),
  reportController.createReport,
); // F20

export default router;
