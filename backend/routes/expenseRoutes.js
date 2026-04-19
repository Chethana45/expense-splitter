const express = require('express');
const { addExpense, getExpensesByGroup } = require('../controllers/expenseController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/add', protect, addExpense);
router.get('/:groupId', protect, getExpensesByGroup);

module.exports = router;
