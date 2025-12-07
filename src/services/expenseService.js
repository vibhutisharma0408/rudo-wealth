/**
 * Expense Service
 * Business logic for expense operations
 */

const expenseRepository = require('../repositories/expenseRepository');
const balanceRepository = require('../repositories/balanceRepository');
const groupRepository = require('../repositories/groupRepository');
const userRepository = require('../repositories/userRepository');
const { SPLIT_TYPES } = require('../config/constants');
const { 
  calculateEqualSplit, 
  validateExactSplit, 
  validatePercentSplit,
  calculatePercentSplit 
} = require('../utils/helpers');
const notificationService = require('./notificationService');

class ExpenseService {
  /**
   * Create a new expense
   */
  async createExpense(creatorId, expenseData) {
    const { description, amount, paidBy, splitType, participants, groupId } = expenseData;

    // Validate payer
    const payer = await userRepository.findById(paidBy);
    if (!payer) {
      throw new Error('Payer not found');
    }

    // Validate participants
    const participantIds = participants.map(p => p.userId);
    const participantUsers = await userRepository.findByIds(participantIds);
    if (participantUsers.length !== participantIds.length) {
      throw new Error('One or more participants not found');
    }

    // If group expense, validate all participants are group members
    if (groupId) {
      for (const participantId of participantIds) {
        const isMember = await groupRepository.isMember(groupId, participantId);
        if (!isMember) {
          throw new Error(`User ${participantId} is not a member of the group`);
        }
      }
    }

    // Calculate split amounts based on split type
    let calculatedParticipants = [];
    
    if (splitType === SPLIT_TYPES.EQUAL) {
      const amountPerPerson = calculateEqualSplit(amount, participants.length);
      calculatedParticipants = participants.map(p => ({
        userId: p.userId,
        amount: amountPerPerson
      }));
    } else if (splitType === SPLIT_TYPES.EXACT) {
      const exactAmounts = participants.map(p => p.amount);
      if (!validateExactSplit(amount, exactAmounts)) {
        throw new Error('Exact amounts must sum to total expense amount');
      }
      calculatedParticipants = participants.map(p => ({
        userId: p.userId,
        amount: p.amount
      }));
    } else if (splitType === SPLIT_TYPES.PERCENT) {
      const percentages = participants.map(p => p.percentage);
      if (!validatePercentSplit(percentages)) {
        throw new Error('Percentages must sum to 100');
      }
      const calculatedAmounts = calculatePercentSplit(amount, percentages);
      calculatedParticipants = participants.map((p, index) => ({
        userId: p.userId,
        amount: calculatedAmounts[index],
        percentage: p.percentage
      }));
    } else {
      throw new Error('Invalid split type');
    }

    // Create expense
    const expense = await expenseRepository.create({
      description,
      amount,
      paidBy,
      splitType,
      participants: calculatedParticipants,
      groupId: groupId || null,
      createdBy: creatorId
    });

    // Update balances
    await this.updateBalancesForExpense(expense, groupId);

    // Send notifications
    const populatedExpense = await expenseRepository.findById(expense._id);
    await notificationService.sendExpenseCreatedNotification(populatedExpense);

    return populatedExpense;
  }

  /**
   * Update balances when expense is created
   */
  async updateBalancesForExpense(expense, groupId) {
    const payerId = expense.paidBy;
    
    for (const participant of expense.participants) {
      const participantId = participant.userId;
      
      // Skip if participant is the payer
      if (participantId.toString() === payerId.toString()) {
        continue;
      }

      // Participant owes the payer
      await balanceRepository.updateBalance(
        participantId,
        payerId,
        participant.amount,
        groupId
      );
    }
  }

  /**
   * Update an expense
   */
  async updateExpense(expenseId, userId, updateData) {
    // Check if user can modify
    const canModify = await expenseRepository.canModify(expenseId, userId);
    if (!canModify) {
      throw new Error('You can only update expenses you created or paid for');
    }

    const expense = await expenseRepository.findById(expenseId);
    if (!expense) {
      throw new Error('Expense not found');
    }

    // Reverse old balances
    await this.reverseBalancesForExpense(expense);

    // Update expense
    const updatedExpense = await expenseRepository.update(expenseId, updateData);

    // Recalculate balances with new expense data
    if (updatedExpense) {
      await this.updateBalancesForExpense(updatedExpense, updatedExpense.groupId);
    }

    return updatedExpense;
  }

  /**
   * Reverse balances when expense is updated or deleted
   */
  async reverseBalancesForExpense(expense) {
    const payerId = expense.paidBy;
    
    for (const participant of expense.participants) {
      const participantId = participant.userId;
      
      if (participantId.toString() !== payerId.toString()) {
        // Reverse the balance
        await balanceRepository.updateBalance(
          participantId,
          payerId,
          -participant.amount,
          expense.groupId
        );
      }
    }
  }

  /**
   * Delete an expense
   */
  async deleteExpense(expenseId, userId) {
    // Check if user can modify
    const canModify = await expenseRepository.canModify(expenseId, userId);
    if (!canModify) {
      throw new Error('You can only delete expenses you created or paid for');
    }

    const expense = await expenseRepository.findById(expenseId);
    if (!expense) {
      throw new Error('Expense not found');
    }

    // Reverse balances
    await this.reverseBalancesForExpense(expense);

    // Delete expense
    await expenseRepository.delete(expenseId);

    return { message: 'Expense deleted successfully' };
  }

  /**
   * Get expenses for a group
   */
  async getGroupExpenses(groupId, userId) {
    // Verify user is member
    const isMember = await groupRepository.isMember(groupId, userId);
    if (!isMember) {
      throw new Error('You are not a member of this group');
    }

    return await expenseRepository.findByGroup(groupId);
  }

  /**
   * Get user expenses
   */
  async getUserExpenses(userId) {
    return await expenseRepository.findByUser(userId);
  }

  /**
   * Get expense details
   */
  async getExpenseDetails(expenseId, userId) {
    const expense = await expenseRepository.findById(expenseId);
    if (!expense) {
      throw new Error('Expense not found');
    }

    // If expense belongs to a group, verify user is member
    if (expense.groupId) {
      const isMember = await groupRepository.isMember(expense.groupId, userId);
      if (!isMember) {
        throw new Error('You are not a member of this group');
      }
    } else {
      // For non-group expenses, verify user is participant or payer
      const isParticipant = expense.participants.some(
        p => p.userId.toString() === userId.toString()
      );
      const isPayer = expense.paidBy.toString() === userId.toString();
      
      if (!isParticipant && !isPayer) {
        throw new Error('You do not have access to this expense');
      }
    }

    return expense;
  }
}

module.exports = new ExpenseService();

