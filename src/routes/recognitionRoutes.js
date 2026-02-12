import express from 'express';
import uploadMiddleware from '../../middlewares/uploadMiddleware.js';
import { auth } from '../../middlewares/auth.js';
import { recognitionController } from '../controllers/recognitionController.js';

const router = express.Router();

router.post('/recognize', auth, uploadMiddleware);
router.get('/history', auth, recognitionController.getHistory);

export default router;
