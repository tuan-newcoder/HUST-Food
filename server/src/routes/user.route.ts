import { Router } from 'express';
import { z } from 'zod';
import * as userController from '../controllers/user.controller';
import { authenticate, optionalAuthenticate } from '../middlewares/auth.middleware';
import { validate } from '../middlewares/validate.middleware';

const router = Router();

const updateMeSchema = z.object({
  fullName: z.string().trim().min(1, 'Họ tên không được để trống').optional(),
  avatarUrl: z.string().trim().optional(),
  bio: z.string().max(250, 'Tiểu sử tối đa 250 ký tự').optional(),
});

router.get('/me', authenticate, userController.getMe);
router.put('/me', authenticate, validate(updateMeSchema), userController.updateMe);
router.get('/top-reviewers', optionalAuthenticate, userController.getTopReviewers);

router.get('/:id/followers', userController.getFollowers);
router.get('/:id/following', userController.getFollowing);
router.post('/:id/follow', authenticate, userController.toggleFollow);

router.get('/:username/posts', optionalAuthenticate, userController.getUserPosts);
router.get('/:username/places', optionalAuthenticate, userController.getUserPlaces);
router.get('/:username', optionalAuthenticate, userController.getUserByUsername);

export default router;
