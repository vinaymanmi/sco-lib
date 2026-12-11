const express = require('express');
const { getDashboardStats, uploadThumbnail } = require('../controllers/adminController');
const { protectAdmin } = require('../middleware/authMiddleware');
const { uploadThumbnailMiddleware } = require('../middleware/uploadMiddleware');

const router = express.Router();

router.get('/dashboard', protectAdmin, getDashboardStats);
router.post(
  '/upload-thumbnail',
  protectAdmin,
  uploadThumbnailMiddleware.single('thumbnail'),
  uploadThumbnail
);

module.exports = router;
