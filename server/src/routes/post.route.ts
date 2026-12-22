import { Router } from 'express';
import { z } from 'zod';
import * as postController from '../controllers/post.controller';
import * as commentController from '../controllers/comment.controller';
import { authenticate, optionalAuthenticate } from '../middlewares/auth.middleware';
import { validate } from '../middlewares/validate.middleware';
import { POST_TYPES, RECIPE_DIFFICULTIES } from '../constants/enums';

const router = Router();

const recipeInfoSchema = z.object({
  cookingTimeMinutes: z.number().min(0).optional(),
  estimatedCost: z.number().min(0).optional(),
  servings: z.number().min(1).optional(),
  difficulty: z.enum(RECIPE_DIFFICULTIES).optional(),
  ingredients: z
    .array(
      z.object({
        name: z.string().min(1),
        amount: z.string().optional().default(''),
      })
    )
    .optional(),
  steps: z
    .array(
      z.object({
        stepNumber: z.number().int().min(1),
        instruction: z.string().min(1),
        imageUrl: z.string().optional(),
      })
    )
    .optional(),
});

const createPostSchema = z.object({
  postType: z.enum(POST_TYPES),
  title: z.string().trim().min(1, 'Tiêu đề không được để trống').max(150),
  content: z.string().trim().min(1, 'Nội dung không được để trống'),
  images: z.array(z.string()).max(5).optional(),
  tags: z.array(z.string()).optional(),
  placeId: z.string().nullable().optional(),
  groupId: z.string().nullable().optional(),
  recipeInfo: recipeInfoSchema.optional(),
});

const updatePostSchema = z.object({
  title: z.string().trim().min(1).max(150).optional(),
  content: z.string().trim().min(1).optional(),
  images: z.array(z.string()).max(5).optional(),
  tags: z.array(z.string()).optional(),
  placeId: z.string().nullable().optional(),
  groupId: z.string().nullable().optional(),
  recipeInfo: recipeInfoSchema.optional(),
});

const createCommentSchema = z.object({
  content: z.string().trim().min(1, 'Nội dung bình luận không được để trống').max(1000),
  parentId: z.string().nullable().optional(),
});

// Static routes must be defined before /:id
router.get('/feed', optionalAuthenticate, postController.getFeed);
router.get('/search', optionalAuthenticate, postController.searchPosts);
router.get('/tags/trending', postController.getTrendingTags);

router.post('/', authenticate, validate(createPostSchema), postController.createPost);
router.get('/:id', optionalAuthenticate, postController.getPostById);
router.put('/:id', authenticate, validate(updatePostSchema), postController.updatePost);
router.delete('/:id', authenticate, postController.deletePost);
router.post('/:id/yummy', authenticate, postController.toggleYummy);

// Post Comments
router.get('/:id/comments', commentController.getComments);
router.post(
  '/:id/comments',
  authenticate,
  validate(createCommentSchema),
  commentController.createComment
);

export default router;
