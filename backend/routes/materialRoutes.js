const express = require('express');
const {
  getMaterials,
  getHomeHighlights,
  getMaterialById,
  trackMaterialAction,
  validateDriveLink,
  createMaterial,
  updateMaterial,
  deleteMaterial,
} = require('../controllers/materialController');
const { protectAdmin } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/', getMaterials);
router.get('/highlights', getHomeHighlights);
router.post('/validate-drive', protectAdmin, validateDriveLink);
router.get('/:id', getMaterialById);
router.post('/:id/track', trackMaterialAction);
router.post('/', protectAdmin, createMaterial);
router.put('/:id', protectAdmin, updateMaterial);
router.delete('/:id', protectAdmin, deleteMaterial);

module.exports = router;
