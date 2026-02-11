import express from 'express';
import uploadMiddleware from '../../middlewares/uploadMiddleware.js';

const router = express.Router();

router.post('/recognize', uploadMiddleware);

export default router;
