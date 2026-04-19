const express = require('express');
const {
  createGroup,
  getGroups,
  getGroupById,
} = require('../controllers/groupController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/create', protect, createGroup);
router.get('/', protect, getGroups);
router.get('/:id', protect, getGroupById);

module.exports = router;
