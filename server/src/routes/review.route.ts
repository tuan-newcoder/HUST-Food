import { Router } from "express";
import * as reviewController from "../controllers/review.controller";
import { authenticate } from "../middlewares/auth.middleware";
import { validate } from "../middlewares/validate.middleware";
import { updateReviewSchema } from "../utils/review.validation";

// Gắn tại /api/v1/reviews
const router = Router();

router.put(
  "/:id",
  authenticate,
  validate(updateReviewSchema),
  reviewController.updateReview,
); // F10
router.delete("/:id", authenticate, reviewController.deleteReview); // F10

export default router;
