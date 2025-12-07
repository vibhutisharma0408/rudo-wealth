/**
 * Settlement Repository
 * Data access layer for Settlement operations
 */

const Settlement = require('../models/Settlement');

class SettlementRepository {
  /**
   * Create a new settlement
   */
  async create(settlementData) {
    return await Settlement.create(settlementData);
  }

  /**
   * Find settlements by group
   */
  async findByGroup(groupId, limit = 50) {
    const query = groupId ? { groupId } : { $or: [{ groupId: null }, { groupId: { $exists: false } }] };
    return await Settlement.find(query)
      .populate('fromUser', 'name email')
      .populate('toUser', 'name email')
      .populate('createdBy', 'name email')
      .populate('groupId', 'name')
      .sort({ createdAt: -1 })
      .limit(limit);
  }

  /**
   * Find settlements involving a user
   */
  async findByUser(userId, limit = 50) {
    return await Settlement.find({
      $or: [
        { fromUser: userId },
        { toUser: userId }
      ]
    })
      .populate('fromUser', 'name email')
      .populate('toUser', 'name email')
      .populate('createdBy', 'name email')
      .populate('groupId', 'name')
      .sort({ createdAt: -1 })
      .limit(limit);
  }
}

module.exports = new SettlementRepository();

