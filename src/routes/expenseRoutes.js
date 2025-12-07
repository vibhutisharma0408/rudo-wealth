/**
 * Expense Routes
 */

const express = require('express');
const router = express.Router();
const expenseController = require('../controllers/expenseController');
const { authenticate } = require('../middleware/auth');

// All routes require authentication
router.use(authenticate);

router.post('/', expenseController.createExpense.bind(expenseController));
router.get('/', expenseController.getUserExpenses.bind(expenseController));
router.get('/group/:groupId', expenseController.getGroupExpenses.bind(expenseController));
router.get('/:expenseId', expenseController.getExpenseDetails.bind(expenseController));
router.put('/:expenseId', expenseController.updateExpense.bind(expenseController));
router.delete('/:expenseId', expenseController.deleteExpense.bind(expenseController));

module.exports = router;

