const express = require('express');
const rateLimit = require('express-rate-limit');
const {
  loginAdmin,
  getMe,
  logoutAdmin,
  changePassword,
} = require('../controllers/authController');
const { protectAdmin } = require('../middleware/authMiddleware');

const router = express.Router();

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 15,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many login attempts. Please wait 15 minutes and try again.',
  },
});

router.post('/login', loginLimiter, loginAdmin);
router.get('/me', protectAdmin, getMe);
router.post('/logout', protectAdmin, logoutAdmin);
router.put('/change-password', protectAdmin, changePassword);

module.exports = router;
