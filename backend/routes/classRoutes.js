const express = require('express');
const {
  getClasses,
  getClassByNumber,
  createClass,
  updateClass,
  deleteClass,
} = require('../controllers/classController');
const { protectAdmin } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/', getClasses);
router.get('/:classNumber', getClassByNumber);
router.post('/', protectAdmin, createClass);
router.put('/:id', protectAdmin, updateClass);
router.delete('/:id', protectAdmin, deleteClass);

module.exports = router;
