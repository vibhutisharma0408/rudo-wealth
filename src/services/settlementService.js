/**
 * Settlement Service
 * Business logic for settlement operations
 */

const settlementRepository = require('../repositories/settlementRepository');
const balanceRepository = require('../repositories/balanceRepository');
const userRepository = require('../repositories/userRepository');
const notificationService = require('./notificationService');
const Settlement = require('../models/Settlement');

class SettlementService {
  /**
   * Record a settlement
   */
  async recordSettlement(creatorId, settlementData) {
    const { fromUser, toUser, amount, groupId, description } = settlementData;

    // Validate users
    const fromUserDoc = await userRepository.findById(fromUser);
    const toUserDoc = await userRepository.findById(toUser);
    
    if (!fromUserDoc || !toUserDoc) {
      throw new Error('One or both users not found');
    }

    if (fromUser === toUser) {
      throw new Error('Cannot settle with yourself');
    }

    if (amount <= 0) {
      throw new Error('Settlement amount must be positive');
    }

    // Create settlement
    const settlement = await settlementRepository.create({
      fromUser,
      toUser,
      amount,
      groupId: groupId || null,
      description: description || '',
      createdBy: creatorId
    });

    // Update balances (reduce debt)
    await balanceRepository.updateBalance(fromUser, toUser, -amount, groupId || null);

    // Populate and return the created settlement
    const populatedSettlement = await Settlement.findById(settlement._id)
      .populate('fromUser', 'name email')
      .populate('toUser', 'name email')
      .populate('createdBy', 'name email')
      .populate('groupId', 'name');

    // Send notifications
    if (populatedSettlement) {
      await notificationService.sendSettlementNotification(populatedSettlement);
    }

    return populatedSettlement;
  }

  /**
   * Get settlements for a group
   */
  async getGroupSettlements(groupId) {
    return await settlementRepository.findByGroup(groupId);
  }

  /**
   * Get user settlements
   */
  async getUserSettlements(userId) {
    return await settlementRepository.findByUser(userId);
  }
}

module.exports = new SettlementService();

