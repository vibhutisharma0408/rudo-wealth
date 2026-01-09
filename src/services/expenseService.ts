import expenseRepository from '../repositories/expenseRepository';
import balanceRepository from '../repositories/balanceRepository';
import groupRepository from '../repositories/groupRepository';
import userRepository from '../repositories/userRepository';
import { SPLIT_TYPES, SplitType } from '../config/constants';
import {
    calculateEqualSplit,
    validateExactSplit,
    validatePercentSplit,
    calculatePercentSplit
} from '../utils/helpers';
import notificationService from './notificationService';
import { Expense } from '../models';

interface ParticipantInput {
    userId: string;
    amount: number;
    percentage?: number;
}

interface CreateExpenseData {
    description: string;
    amount: number;
    paidBy: string;
    splitType: SplitType;
    participants: ParticipantInput[];
    groupId?: string | null;
}

interface UpdateExpenseData extends Partial<CreateExpenseData> { }

class ExpenseService {
    /**
     * Create a new expense
     */
    async createExpense(creatorId: string, expenseData: CreateExpenseData): Promise<Expense | null> {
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
        let calculatedParticipants: { userId: string; amount: number; percentage?: number }[] = [];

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
            const percentages = participants.map(p => p.percentage || 0);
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

        if (!expense) {
            throw new Error('Failed to create expense');
        }

        // Update balances
        await this.updateBalancesForExpense(expense, groupId || null);

        // Send notifications
        const populatedExpense = await expenseRepository.findById(expense.id);
        if (populatedExpense) {
            await notificationService.sendExpenseCreatedNotification(populatedExpense);
            return populatedExpense;
        }

        return expense;
    }

    /**
     * Update balances when expense is created
     */
    async updateBalancesForExpense(expense: Expense, groupId: string | null): Promise<void> {
        const payerId = expense.paidBy;

        // Ensure participants are loaded
        const participants = expense.participants || [];

        for (const participant of participants) {
            const participantId = participant.userId;

            // Skip if participant is the payer
            if (participantId === payerId) {
                continue;
            }

            // Participant owes the payer
            await balanceRepository.updateBalance(
                participantId,
                payerId,
                Number(participant.amount),
                groupId
            );
        }
    }

    /**
     * Update an expense
     */
    async updateExpense(expenseId: string, userId: string, updateData: UpdateExpenseData): Promise<Expense | null> {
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
            await this.updateBalancesForExpense(updatedExpense, updatedExpense.groupId || null);
        }

        return updatedExpense;
    }

    /**
     * Reverse balances when expense is updated or deleted
     */
    async reverseBalancesForExpense(expense: Expense): Promise<void> {
        const payerId = expense.paidBy;
        const participants = expense.participants || [];

        for (const participant of participants) {
            const participantId = participant.userId;

            if (participantId !== payerId) {
                // Reverse the balance
                await balanceRepository.updateBalance(
                    participantId,
                    payerId,
                    -Number(participant.amount),
                    expense.groupId || null
                );
            }
        }
    }

    /**
     * Delete an expense
     */
    async deleteExpense(expenseId: string, userId: string): Promise<{ message: string }> {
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
    async getGroupExpenses(groupId: string, userId: string): Promise<Expense[]> {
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
    async getUserExpenses(userId: string): Promise<Expense[]> {
        return await expenseRepository.findByUser(userId);
    }

    /**
     * Get expense details
     */
    async getExpenseDetails(expenseId: string, userId: string): Promise<Expense> {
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
            const participants = expense.participants || [];
            const isParticipant = participants.some(
                p => p.userId === userId
            );
            const isPayer = expense.paidBy === userId;

            if (!isParticipant && !isPayer) {
                throw new Error('You do not have access to this expense');
            }
        }

        return expense;
    }
}

export default new ExpenseService();
