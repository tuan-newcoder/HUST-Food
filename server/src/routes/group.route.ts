import { Router } from 'express';
import { z } from 'zod';
import * as groupController from '../controllers/group.controller';
import { authenticate, optionalAuthenticate } from '../middlewares/auth.middleware';
import { validate } from '../middlewares/validate.middleware';

const router = Router();

const createGroupSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Tên nhóm tối thiểu 2 ký tự')
    .max(80, 'Tên nhóm tối đa 80 ký tự'),
  description: z.string().trim().max(300, 'Mô tả tối đa 300 ký tự').optional(),
  category: z
    .enum(['STREET_FOOD', 'CAFE_STUDY', 'BUDGET_MEAL', 'COOKING', 'LATE_NIGHT', 'OTHER'])
    .optional(),
  area: z.string().trim().max(80).optional(),
  coverImage: z.string().trim().optional(),
  isPrivate: z.boolean().optional(),
});

router.get('/', optionalAuthenticate, groupController.listGroups);
router.get('/:groupId', optionalAuthenticate, groupController.getGroupById);

router.use(authenticate);

router.post('/', validate(createGroupSchema), groupController.createGroup);
router.post('/:groupId/join', groupController.joinGroup);
router.post('/:groupId/leave', groupController.leaveGroup);

export default router;
