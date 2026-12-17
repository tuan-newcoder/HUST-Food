import { Router } from 'express';
import { z } from 'zod';
import * as messageController from '../controllers/message.controller';
import { authenticate } from '../middlewares/auth.middleware';
import { validate } from '../middlewares/validate.middleware';

const router = Router();

const sendMessageSchema = z.object({
  content: z
    .string()
    .trim()
    .min(1, 'Nội dung tin nhắn không được để trống')
    .max(2000, 'Tin nhắn tối đa 2000 ký tự'),
});

router.use(authenticate);

router.get('/conversations', messageController.getConversations);
router.get('/unread-count', messageController.getUnreadCount);
router.get('/:peerId', messageController.getMessages);
router.post('/:peerId', validate(sendMessageSchema), messageController.sendMessage);

export default router;
