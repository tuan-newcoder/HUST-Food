import { Router } from 'express';
import * as uploadController from '../controllers/upload.controller';
import { authenticate } from '../middlewares/auth.middleware';
import { uploadImagesMiddleware } from '../middlewares/upload.middleware';

const router = Router();

router.post(
  '/images',
  authenticate,
  uploadImagesMiddleware,
  uploadController.uploadImages
);

export default router;
