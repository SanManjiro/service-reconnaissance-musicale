import express from 'express';
import uploadMiddleware from '../../middlewares/uploadMiddleware.js';
import { auth } from '../../middlewares/auth.js';

const router = express.Router();

router.post('/recognize', auth, uploadMiddleware);

export default router;
