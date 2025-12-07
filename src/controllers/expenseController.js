/**
 * Expense Controller
 * Handles HTTP requests for expense operations
 */

const expenseService = require('../services/expenseService');
const userService = require('../services/userService');
const { formatSuccess, formatError } = require('../utils/helpers');
const { HTTP_STATUS } = require('../config/constants');

class ExpenseController {
  /**
   * Create a new expense
   * POST /api/v1/expenses
   */
  async createExpense(req, res, next) {
    try {
      const userId = req.user.uid;
      const user = await userService.getOrCreateUser(userId, {
        email: req.user.email,
        name: req.user.name
      });

      const { description, amount, paidBy, splitType, participants, groupId } = req.body;

      // Validation
      if (!description || !amount || !paidBy || !splitType || !participants) {
        return res.status(HTTP_STATUS.BAD_REQUEST).json(
          formatError('Missing required fields: description, amount, paidBy, splitType, participants')
        );
      }

      if (amount <= 0) {
        return res.status(HTTP_STATUS.BAD_REQUEST).json(
          formatError('Amount must be greater than 0')
        );
      }

      if (!Array.isArray(participants) || participants.length === 0) {
        return res.status(HTTP_STATUS.BAD_REQUEST).json(
          formatError('Participants must be a non-empty array')
        );
      }

      const expense = await expenseService.createExpense(user._id, {
        description,
        amount,
        paidBy,
        splitType,
        participants,
        groupId: groupId || null
      });

      return res.status(HTTP_STATUS.CREATED).json(
        formatSuccess(expense, 'Expense created successfully')
      );
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get expenses for a group
   * GET /api/v1/expenses/group/:groupId
   */
  async getGroupExpenses(req, res, next) {
    try {
      const userId = req.user.uid;
      const user = await userService.getOrCreateUser(userId, {
        email: req.user.email,
        name: req.user.name
      });

      const { groupId } = req.params;
      const expenses = await expenseService.getGroupExpenses(groupId, user._id);

      return res.status(HTTP_STATUS.OK).json(
        formatSuccess(expenses, 'Expenses retrieved successfully')
      );
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get user expenses
   * GET /api/v1/expenses
   */
  async getUserExpenses(req, res, next) {
    try {
      const userId = req.user.uid;
      const user = await userService.getOrCreateUser(userId, {
        email: req.user.email,
        name: req.user.name
      });

      const expenses = await expenseService.getUserExpenses(user._id);

      return res.status(HTTP_STATUS.OK).json(
        formatSuccess(expenses, 'Expenses retrieved successfully')
      );
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get expense details
   * GET /api/v1/expenses/:expenseId
   */
  async getExpenseDetails(req, res, next) {
    try {
      const userId = req.user.uid;
      const user = await userService.getOrCreateUser(userId, {
        email: req.user.email,
        name: req.user.name
      });

      const { expenseId } = req.params;
      const expense = await expenseService.getExpenseDetails(expenseId, user._id);

      return res.status(HTTP_STATUS.OK).json(
        formatSuccess(expense, 'Expense details retrieved successfully')
      );
    } catch (error) {
      next(error);
    }
  }

  /**
   * Update an expense
   * PUT /api/v1/expenses/:expenseId
   */
  async updateExpense(req, res, next) {
    try {
      const userId = req.user.uid;
      const user = await userService.getOrCreateUser(userId, {
        email: req.user.email,
        name: req.user.name
      });

      const { expenseId } = req.params;
      const updateData = req.body;

      const expense = await expenseService.updateExpense(expenseId, user._id, updateData);

      return res.status(HTTP_STATUS.OK).json(
        formatSuccess(expense, 'Expense updated successfully')
      );
    } catch (error) {
      next(error);
    }
  }

  /**
   * Delete an expense
   * DELETE /api/v1/expenses/:expenseId
   */
  async deleteExpense(req, res, next) {
    try {
      const userId = req.user.uid;
      const user = await userService.getOrCreateUser(userId, {
        email: req.user.email,
        name: req.user.name
      });

      const { expenseId } = req.params;
      const result = await expenseService.deleteExpense(expenseId, user._id);

      return res.status(HTTP_STATUS.OK).json(
        formatSuccess(result, 'Expense deleted successfully')
      );
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new ExpenseController();

