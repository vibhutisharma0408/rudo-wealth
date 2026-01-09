import express from 'express';
import expenseController from '../controllers/expenseController';
import { authenticate } from '../middleware/auth';
import { validateRequest } from '../middleware/validateRequest';
import { createExpenseSchema, updateExpenseSchema } from '../middleware/validationSchemas';

const router = express.Router();

// All routes require authentication
router.use(authenticate);

router.post('/', validateRequest(createExpenseSchema), expenseController.createExpense.bind(expenseController));
router.get('/', expenseController.getUserExpenses.bind(expenseController));
router.get('/group/:groupId', expenseController.getGroupExpenses.bind(expenseController));
router.get('/:expenseId', expenseController.getExpenseDetails.bind(expenseController));
router.put('/:expenseId', validateRequest(updateExpenseSchema), expenseController.updateExpense.bind(expenseController));
router.delete('/:expenseId', expenseController.deleteExpense.bind(expenseController));

export default router;
