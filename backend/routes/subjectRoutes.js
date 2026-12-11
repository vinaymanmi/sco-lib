const express = require('express');
const {
  getSubjects,
  getSubjectById,
  createSubject,
  updateSubject,
  deleteSubject,
} = require('../controllers/subjectController');
const { protectAdmin } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/', getSubjects);
router.get('/:id', getSubjectById);
router.post('/', protectAdmin, createSubject);
router.put('/:id', protectAdmin, updateSubject);
router.delete('/:id', protectAdmin, deleteSubject);

module.exports = router;
