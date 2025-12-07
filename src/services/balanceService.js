/**
 * Balance Service
 * Business logic for balance operations
 */

const balanceRepository = require('../repositories/balanceRepository');
const userRepository = require('../repositories/userRepository');

class BalanceService {
  /**
   * Get balances for a user
   */
  async getUserBalances(userId, groupId = null) {
    return await balanceRepository.getUserBalances(userId, groupId);
  }

  /**
   * Get balances for a group
   */
  async getGroupBalances(groupId) {
    // Get all unique users in the group
    // This would require getting all expenses and settlements for the group
    // For now, we'll get balances where groupId matches
    
    const balances = await balanceRepository.getAllBalancesForSimplification(groupId);
    
    // Group balances by user
    const userBalances = new Map();

    balances.forEach(balance => {
      const fromId = balance.fromUser._id.toString();
      const toId = balance.toUser._id.toString();

      if (!userBalances.has(fromId)) {
        userBalances.set(fromId, {
          user: balance.fromUser,
          owes: [],
          owed: []
        });
      }

      if (!userBalances.has(toId)) {
        userBalances.set(toId, {
          user: balance.toUser,
          owes: [],
          owed: []
        });
      }

      if (balance.amount > 0) {
        userBalances.get(fromId).owes.push({
          to: balance.toUser,
          amount: balance.amount
        });
        userBalances.get(toId).owed.push({
          from: balance.fromUser,
          amount: balance.amount
        });
      }
    });

    return Array.from(userBalances.values());
  }
}

module.exports = new BalanceService();

