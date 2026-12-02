import { Router } from 'express';
import { z } from 'zod';
import * as bookmarkController from '../controllers/bookmark.controller';
import { authenticate } from '../middlewares/auth.middleware';
import { validate } from '../middlewares/validate.middleware';
import { BOOKMARK_TARGET_TYPES } from '../constants/enums';

const router = Router();

const toggleBookmarkSchema = z.object({
  targetType: z.enum(BOOKMARK_TARGET_TYPES),
  targetId: z.string().min(1, 'targetId là bắt buộc'),
});

router.post(
  '/toggle',
  authenticate,
  validate(toggleBookmarkSchema),
  bookmarkController.toggleBookmark
);
router.get('/', authenticate, bookmarkController.getBookmarks);

export default router;
