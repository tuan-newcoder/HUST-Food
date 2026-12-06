import { Router } from "express";
import * as placeController from "../controllers/place.controller";
import {
  authenticate,
  optionalAuthenticate,
} from "../middlewares/auth.middleware";
import { requireRole } from "../middlewares/role.middleware";
import { validate } from "../middlewares/validate.middleware";
import {
  createPlaceSchema,
  updatePlaceSchema,
} from "../utils/place.validation";
import * as reviewController from "../controllers/review.controller";
import { createReviewSchema } from "../utils/review.validation";
const router = Router();

// Route tĩnh (/nearby) PHẢI đặt trước /:id
router.get("/", optionalAuthenticate, placeController.getPlaces); // F06
router.get("/nearby", placeController.getNearbyPlaces); // F11 - F13
router.get("/:id", optionalAuthenticate, placeController.getPlaceById); // F07

router.post(
  "/",
  authenticate,
  validate(createPlaceSchema),
  placeController.createPlace,
); // F08
router.put(
  "/:id",
  authenticate,
  validate(updatePlaceSchema),
  placeController.updatePlace,
); // F08
router.delete(
  "/:id",
  authenticate,
  requireRole("ADMIN"),
  placeController.deletePlace,
); // F08, F24
// F09, F10: Đánh giá của một quán
router.get("/:id/reviews", reviewController.getPlaceReviews);
router.post(
  "/:id/reviews",
  authenticate,
  validate(createReviewSchema),
  reviewController.createReview,
);

export default router;
