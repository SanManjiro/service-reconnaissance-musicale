import express from 'express';
import { recognize } from '../controllers/recognitionController.js';
import uploadMiddleware from '../../middlewares/uploadMiddleware.js';

const router = express.Router();

router.post('/recognize', uploadMiddleware, recognize);

export default router;
