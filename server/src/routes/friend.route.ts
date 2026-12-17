import { Router } from 'express';
import * as friendController from '../controllers/friend.controller';
import { authenticate } from '../middlewares/auth.middleware';

const router = Router();

router.use(authenticate);

router.get('/', friendController.getFriends);
router.get('/requests', friendController.getFriendRequests);
router.get('/suggestions', friendController.getSuggestions);
router.get('/status/:userId', friendController.getStatus);
router.post('/request/:userId', friendController.sendRequest);
router.post('/accept/:userId', friendController.acceptRequest);
router.delete('/:userId', friendController.removeFriend);

export default router;
