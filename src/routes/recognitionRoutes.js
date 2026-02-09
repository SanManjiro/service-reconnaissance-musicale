const express = require('express');
const router = express.Router();
const recognitionController = require('../controllers/recognitionController');
const uploadMiddleware = require('../../middlewares/uploadMiddleware');

router.post('/recognize', uploadMiddleware, recognitionController.recognize);

module.exports = router;
