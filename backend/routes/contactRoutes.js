const express = require('express');
const { submitContact, getContactMessages } = require('../controllers/contactController');
const { protectAdmin } = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/', submitContact);
router.get('/', protectAdmin, getContactMessages);

module.exports = router;
