import { Balance, User, Group } from '../models';
import { Op } from 'sequelize';

interface BalanceData {
    fromUser: string;
    toUser: string;
    amount: number;
    groupId?: string | null;
}

class BalanceRepository {
    /**
     * Update or create balance
     */
    async updateBalance(fromUserId: string, toUserId: string, amount: number, groupId: string | null = null): Promise<Balance> {
        const query = {
            fromUser: fromUserId,
            toUser: toUserId,
            groupId: groupId || null
        };

        const balance = await Balance.findOne({ where: query });

        if (balance) {
            balance.amount = Number(balance.amount) + amount;
            await balance.save();
            return balance;
        } else {
            return await Balance.create({
                ...query,
                amount
            });
        }
    }

    /**
     * Get balance between two users
     */
    async getBalance(fromUserId: string, toUserId: string, groupId: string | null = null): Promise<number> {
        const balance = await Balance.findOne({
            where: {
                fromUser: fromUserId,
                toUser: toUserId,
                groupId: groupId || null
            }
        });
        return balance ? Number(balance.amount) : 0;
    }

    /**
     * Get all balances for a user (who owes them and whom they owe)
     */
    async getUserBalances(userId: string, groupId: string | null = null): Promise<{ owes: any[]; owed: any[] }> {
        const query = groupId ? { groupId } : { groupId: null };

        const balances = await Balance.findAll({
            where: {
                [Op.and]: [
                    query,
                    {
                        [Op.or]: [
                            { fromUser: userId },
                            { toUser: userId }
                        ]
                    }
                ]
            },
            include: [
                { model: User, as: 'from', attributes: ['id', 'name', 'email'] },
                { model: User, as: 'to', attributes: ['id', 'name', 'email'] },
                { model: Group, attributes: ['id', 'name'] }
            ]
        });

        const owes: any[] = []; // Who the user owes
        const owed: any[] = []; // Who owes the user

        balances.forEach(balance => {
            const amount = Number(balance.amount);
            if (balance.fromUser === userId) {
                // User owes someone
                if (amount > 0) {
                    owes.push({
                        to: balance.to,
                        amount: amount,
                        groupId: balance.groupId
                    });
                }
            } else {
                // Someone owes the user
                if (amount > 0) {
                    owed.push({
                        from: balance.from,
                        amount: amount,
                        groupId: balance.groupId
                    });
                }
            }
        });

        return { owes, owed };
    }

    /**
     * Get all balances for debt simplification
     */
    async getAllBalancesForSimplification(groupId: string | null = null): Promise<Balance[]> {
        const query = groupId ? { groupId } : { groupId: null };
        return await Balance.findAll({
            where: query,
            include: [
                { model: User, as: 'from', attributes: ['name', 'email'] },
                { model: User, as: 'to', attributes: ['name', 'email'] }
            ]
        });
    }

    /**
     * Reset balances (used when applying settlements)
     */
    async resetBalances(balances: { fromUser: string; toUser: string; groupId?: string | null }[]): Promise<void> {
        for (const balance of balances) {
            await Balance.update(
                { amount: 0 },
                {
                    where: {
                        fromUser: balance.fromUser,
                        toUser: balance.toUser,
                        groupId: balance.groupId || null
                    }
                }
            );
        }
    }
}

export default new BalanceRepository();
