import balanceRepository from '../repositories/balanceRepository';

interface Transaction {
    from: string;
    to: string;
    amount: number;
}

interface SimplificationResult {
    transactions: Transaction[];
    summary: {
        originalTransactions: number;
        simplifiedTransactions: number;
        savings: number;
        totalAmount: number;
    };
}

class DebtSimplificationService {
    /**
     * Simplify debts for a group or globally
     * Returns minimum number of transactions needed to settle all balances
     */
    async simplifyDebts(groupId: string | null = null): Promise<SimplificationResult> {
        // Get all balances
        const balances = await balanceRepository.getAllBalancesForSimplification(groupId);

        // Build net balance map (how much each user owes or is owed)
        const netBalances = new Map<string, number>();

        balances.forEach(balance => {
            const fromId = balance.fromUser;
            const toId = balance.toUser;
            const amount = Number(balance.amount);

            // User owes money (negative balance)
            netBalances.set(fromId, (netBalances.get(fromId) || 0) - amount);

            // User is owed money (positive balance)
            netBalances.set(toId, (netBalances.get(toId) || 0) + amount);
        });

        // Separate creditors (positive balance) and debtors (negative balance)
        const creditors: { userId: string; amount: number }[] = [];
        const debtors: { userId: string; amount: number }[] = [];

        netBalances.forEach((balance, userId) => {
            if (balance > 0.01) { // Creditor (owed money)
                creditors.push({ userId, amount: balance });
            } else if (balance < -0.01) { // Debtor (owes money)
                debtors.push({ userId, amount: Math.abs(balance) });
            }
        });

        // Sort by amount (largest first)
        creditors.sort((a, b) => b.amount - a.amount);
        debtors.sort((a, b) => b.amount - a.amount);

        // Greedy algorithm to minimize transactions
        const transactions: Transaction[] = [];
        let creditorIndex = 0;
        let debtorIndex = 0;

        while (creditorIndex < creditors.length && debtorIndex < debtors.length) {
            const creditor = creditors[creditorIndex];
            const debtor = debtors[debtorIndex];

            const settlementAmount = Math.min(creditor.amount, debtor.amount);

            transactions.push({
                from: debtor.userId,
                to: creditor.userId,
                amount: Math.round(settlementAmount * 100) / 100 // Round to 2 decimal places
            });

            creditor.amount -= settlementAmount;
            debtor.amount -= settlementAmount;

            // Move to next creditor if fully settled
            if (creditor.amount < 0.01) {
                creditorIndex++;
            }

            // Move to next debtor if fully settled
            if (debtor.amount < 0.01) {
                debtorIndex++;
            }
        }

        // Calculate total transactions saved
        const originalTransactions = balances.filter(b => Number(b.amount) > 0.01).length;
        const simplifiedTransactions = transactions.length;
        const savings = originalTransactions - simplifiedTransactions;

        return {
            transactions,
            summary: {
                originalTransactions,
                simplifiedTransactions,
                savings,
                totalAmount: transactions.reduce((sum, t) => sum + t.amount, 0)
            }
        };
    }

    /**
     * Apply simplified debts (create settlements and update balances)
     * This actually modifies the balances
     */
    async applySimplifiedDebts(groupId: string | null = null, userId: string): Promise<SimplificationResult> {
        const simplification = await this.simplifyDebts(groupId);

        // This would typically create settlement records and reset balances
        // For now, we'll return the simplification result
        // The actual application would be done through the settlement service

        return simplification;
    }
}

export default new DebtSimplificationService();
