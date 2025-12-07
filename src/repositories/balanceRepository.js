/**
 * Balance Repository
 * Data access layer for Balance operations
 */

const Balance = require('../models/Balance');

class BalanceRepository {
  /**
   * Update or create balance
   */
  async updateBalance(fromUserId, toUserId, amount, groupId = null) {
    const query = {
      fromUser: fromUserId,
      toUser: toUserId,
      groupId: groupId || null
    };

    const balance = await Balance.findOne(query);

    if (balance) {
      balance.amount += amount;
      balance.updatedAt = new Date();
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
  async getBalance(fromUserId, toUserId, groupId = null) {
    const balance = await Balance.findOne({
      fromUser: fromUserId,
      toUser: toUserId,
      groupId: groupId || null
    });
    return balance ? balance.amount : 0;
  }

  /**
   * Get all balances for a user (who owes them and whom they owe)
   */
  async getUserBalances(userId, groupId = null) {
    const query = groupId ? { groupId } : { $or: [{ groupId: null }, { groupId: { $exists: false } }] };
    
    const balances = await Balance.find({
      $or: [
        { fromUser: userId, ...query },
        { toUser: userId, ...query }
      ]
    })
      .populate('fromUser', 'name email')
      .populate('toUser', 'name email')
      .populate('groupId', 'name');

    const owes = []; // Who the user owes
    const owed = []; // Who owes the user

    balances.forEach(balance => {
      if (balance.fromUser._id.toString() === userId.toString()) {
        // User owes someone
        if (balance.amount > 0) {
          owes.push({
            to: balance.toUser,
            amount: balance.amount,
            groupId: balance.groupId
          });
        }
      } else {
        // Someone owes the user
        if (balance.amount > 0) {
          owed.push({
            from: balance.fromUser,
            amount: balance.amount,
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
  async getAllBalancesForSimplification(groupId = null) {
    const query = groupId ? { groupId } : {};
    return await Balance.find(query)
      .populate('fromUser', 'name email')
      .populate('toUser', 'name email');
  }

  /**
   * Reset balances (used when applying settlements)
   */
  async resetBalances(balances) {
    for (const balance of balances) {
      await Balance.updateOne(
        {
          fromUser: balance.fromUser,
          toUser: balance.toUser,
          groupId: balance.groupId || null
        },
        { amount: 0 }
      );
    }
  }
}

module.exports = new BalanceRepository();

