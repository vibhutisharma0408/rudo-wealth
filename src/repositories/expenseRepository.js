/**
 * Expense Repository
 * Data access layer for Expense operations
 */

const Expense = require('../models/Expense');

class ExpenseRepository {
  /**
   * Create a new expense
   */
  async create(expenseData) {
    return await Expense.create(expenseData);
  }

  /**
   * Find expense by ID
   */
  async findById(expenseId) {
    return await Expense.findById(expenseId)
      .populate('paidBy', 'name email')
      .populate('participants.userId', 'name email')
      .populate('createdBy', 'name email')
      .populate('groupId', 'name');
  }

  /**
   * Find expenses by group
   */
  async findByGroup(groupId, limit = 50) {
    return await Expense.find({ groupId })
      .populate('paidBy', 'name email')
      .populate('participants.userId', 'name email')
      .populate('createdBy', 'name email')
      .sort({ createdAt: -1 })
      .limit(limit);
  }

  /**
   * Find expenses by user (where user is participant or payer)
   */
  async findByUser(userId, limit = 50) {
    return await Expense.find({
      $or: [
        { paidBy: userId },
        { 'participants.userId': userId }
      ]
    })
      .populate('paidBy', 'name email')
      .populate('participants.userId', 'name email')
      .populate('createdBy', 'name email')
      .populate('groupId', 'name')
      .sort({ createdAt: -1 })
      .limit(limit);
  }

  /**
   * Update expense
   */
  async update(expenseId, updateData) {
    return await Expense.findByIdAndUpdate(
      expenseId,
      updateData,
      { new: true, runValidators: true }
    )
      .populate('paidBy', 'name email')
      .populate('participants.userId', 'name email')
      .populate('createdBy', 'name email')
      .populate('groupId', 'name');
  }

  /**
   * Delete expense
   */
  async delete(expenseId) {
    return await Expense.findByIdAndDelete(expenseId);
  }

  /**
   * Check if user can modify expense
   */
  async canModify(expenseId, userId) {
    const expense = await Expense.findById(expenseId);
    if (!expense) return false;
    
    return expense.createdBy.toString() === userId.toString() ||
           expense.paidBy.toString() === userId.toString();
  }
}

module.exports = new ExpenseRepository();

