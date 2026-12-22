import { Router } from "express";
import authRoutes from "./auth.route";
import userRoutes from "./user.route";
import bookmarkRoutes from "./bookmark.route";
import postRoutes from "./post.route";
import commentRoutes from "./comment.route";
import uploadRoutes from "./upload.route";
import placeRoutes from "./place.route";
import reviewRoutes from "./review.route";
import notificationRoutes from "./notification.route";
import reportRoutes from "./report.route";
import adminRoutes from "./admin.route";
import friendRoutes from "./friend.route";
import messageRoutes from "./message.route";
import groupRoutes from "./group.route";
import {
  apiLimiter,
  authLimiter,
  writeLimiter,
  reportLimiter,
} from "../middlewares/rateLimit.middleware";

const router = Router();

// Chống spam (BE2) – phải đặt TRƯỚC khi gắn các route
router.use(apiLimiter);
router.use("/auth/login", authLimiter);
router.use("/auth/forgot-password", authLimiter);
router.use("/reports", reportLimiter);
router.use(writeLimiter);

// BE 1 Routes
router.use("/auth", authRoutes);
router.use("/users", userRoutes);
router.use("/bookmarks", bookmarkRoutes);
router.use("/posts", postRoutes);
router.use("/comments", commentRoutes);
router.use("/upload", uploadRoutes);
// BE 2 Routes
router.use("/places", placeRoutes);
router.use("/reviews", reviewRoutes);
router.use("/notifications", notificationRoutes);
router.use("/reports", reportRoutes);
router.use("/admin", adminRoutes);
router.use("/friends", friendRoutes);
router.use("/messages", messageRoutes);
router.use("/groups", groupRoutes);

export default router;
