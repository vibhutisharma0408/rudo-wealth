import { Expense, ExpenseParticipant, User, Group, sequelize } from '../models';
import { SplitType } from '../config/constants';
import { Transaction } from 'sequelize';

interface ParticipantData {
    userId: string;
    amount: number;
    percentage?: number | null;
}

interface CreateExpenseData {
    description: string;
    amount: number;
    paidBy: string;
    splitType: SplitType;
    groupId?: string | null;
    createdBy: string;
    participants?: ParticipantData[];
}

interface UpdateExpenseData {
    description?: string;
    amount?: number;
    paidBy?: string;
    splitType?: SplitType;
    groupId?: string | null;
    participants?: ParticipantData[];
}

class ExpenseRepository {
    /**
     * Create a new expense
     */
    async create(expenseData: CreateExpenseData): Promise<Expense | null> {
        const transaction = await sequelize.transaction();
        try {
            const expense = await Expense.create({
                description: expenseData.description,
                amount: expenseData.amount,
                paidBy: expenseData.paidBy,
                splitType: expenseData.splitType,
                groupId: expenseData.groupId,
                createdBy: expenseData.createdBy
            }, { transaction });

            if (expenseData.participants && expenseData.participants.length > 0) {
                const participants = expenseData.participants.map(p => ({
                    expenseId: expense.id,
                    userId: p.userId,
                    amount: p.amount,
                    percentage: p.percentage
                }));
                await ExpenseParticipant.bulkCreate(participants, { transaction });
            }

            await transaction.commit();
            return await this.findById(expense.id);
        } catch (error) {
            await transaction.rollback();
            throw error;
        }
    }

    /**
     * Find expense by ID
     */
    async findById(expenseId: string): Promise<Expense | null> {
        return await Expense.findByPk(expenseId, {
            include: [
                { model: User, as: 'payer', attributes: ['name', 'email'] },
                { model: User, as: 'creator', attributes: ['name', 'email'] },
                { model: Group, as: 'group', attributes: ['name'] },
                {
                    model: ExpenseParticipant,
                    as: 'participants',
                    include: [{ model: User, as: 'user', attributes: ['name', 'email'] }]
                }
            ]
        });
    }

    /**
     * Find expenses by group
     */
    async findByGroup(groupId: string, limit: number = 50): Promise<Expense[]> {
        return await Expense.findAll({
            where: { groupId },
            include: [
                { model: User, as: 'payer', attributes: ['name', 'email'] },
                { model: User, as: 'creator', attributes: ['name', 'email'] },
                {
                    model: ExpenseParticipant,
                    as: 'participants',
                    include: [{ model: User, as: 'user', attributes: ['name', 'email'] }]
                }
            ],
            order: [['createdAt', 'DESC']],
            limit
        });
    }

    /**
     * Find expenses by user (where user is participant or payer)
     */
    async findByUser(userId: string, limit: number = 50): Promise<Expense[]> {
        const paidExpenses = await Expense.findAll({
            where: { paidBy: userId },
            attributes: ['id']
        });

        const participatedExpenses = await ExpenseParticipant.findAll({
            where: { userId },
            attributes: ['expenseId']
        });

        const ids = new Set([
            ...paidExpenses.map(e => e.id),
            ...participatedExpenses.map(e => e.expenseId)
        ]);

        if (ids.size === 0) return [];

        return await Expense.findAll({
            where: { id: Array.from(ids) },
            include: [
                { model: User, as: 'payer', attributes: ['name', 'email'] },
                { model: User, as: 'creator', attributes: ['name', 'email'] },
                { model: Group, as: 'group', attributes: ['name'] },
                {
                    model: ExpenseParticipant,
                    as: 'participants',
                    include: [{ model: User, as: 'user', attributes: ['name', 'email'] }]
                }
            ],
            order: [['createdAt', 'DESC']],
            limit
        });
    }

    /**
     * Update expense
     */
    async update(expenseId: string, updateData: UpdateExpenseData): Promise<Expense | null> {
        const transaction = await sequelize.transaction();
        try {
            const expense = await Expense.findByPk(expenseId);
            if (!expense) throw new Error('Expense not found');

            await expense.update({
                description: updateData.description,
                amount: updateData.amount,
                paidBy: updateData.paidBy,
                splitType: updateData.splitType,
                groupId: updateData.groupId
            }, { transaction });

            if (updateData.participants) {
                await ExpenseParticipant.destroy({ where: { expenseId }, transaction });

                const participants = updateData.participants.map(p => ({
                    expenseId: expense.id,
                    userId: p.userId,
                    amount: p.amount,
                    percentage: p.percentage
                }));
                await ExpenseParticipant.bulkCreate(participants, { transaction });
            }

            await transaction.commit();
            return await this.findById(expenseId);
        } catch (error) {
            await transaction.rollback();
            throw error;
        }
    }

    /**
     * Delete expense
     */
    async delete(expenseId: string): Promise<number> {
        const transaction = await sequelize.transaction();
        try {
            await ExpenseParticipant.destroy({ where: { expenseId }, transaction });
            const result = await Expense.destroy({ where: { id: expenseId }, transaction });
            await transaction.commit();
            return result;
        } catch (error) {
            await transaction.rollback();
            throw error;
        }
    }

    /**
     * Check if user can modify expense
     */
    async canModify(expenseId: string, userId: string): Promise<boolean> {
        const expense = await Expense.findByPk(expenseId);
        if (!expense) return false;

        return expense.createdBy === userId || expense.paidBy === userId;
    }
}

export default new ExpenseRepository();
