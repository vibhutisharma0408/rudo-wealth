import balanceRepository from '../repositories/balanceRepository';
import userRepository from '../repositories/userRepository';

class BalanceService {
    /**
     * Get balances for a user
     */
    async getUserBalances(userId: string, groupId: string | null = null): Promise<any> {
        return await balanceRepository.getUserBalances(userId, groupId);
    }

    /**
     * Get balances for a group
     */
    async getGroupBalances(groupId: string): Promise<any[]> {
        // Get all unique users in the group
        // This would require getting all expenses and settlements for the group
        // For now, we'll get balances where groupId matches

        const balances = await balanceRepository.getAllBalancesForSimplification(groupId);

        // Group balances by user
        const userBalances = new Map();

        balances.forEach(balance => {
            const fromId = balance.fromUser;
            const toId = balance.toUser;
            const amount = Number(balance.amount);

            if (!userBalances.has(fromId)) {
                userBalances.set(fromId, {
                    user: balance.from,
                    owes: [],
                    owed: []
                });
            }

            if (!userBalances.has(toId)) {
                userBalances.set(toId, {
                    user: balance.to,
                    owes: [],
                    owed: []
                });
            }

            if (amount > 0) {
                userBalances.get(fromId).owes.push({
                    to: balance.to,
                    amount: amount
                });
                userBalances.get(toId).owed.push({
                    from: balance.from,
                    amount: amount
                });
            }
        });

        return Array.from(userBalances.values());
    }
}

export default new BalanceService();
