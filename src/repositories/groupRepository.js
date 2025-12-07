/**
 * Group Repository
 * Data access layer for Group operations
 */

const Group = require('../models/Group');

class GroupRepository {
  /**
   * Create a new group
   */
  async create(groupData) {
    return await Group.create(groupData);
  }

  /**
   * Find group by ID
   */
  async findById(groupId) {
    return await Group.findById(groupId)
      .populate('createdBy', 'name email')
      .populate('members.userId', 'name email');
  }

  /**
   * Find groups where user is a member
   */
  async findByMember(userId) {
    return await Group.find({
      $or: [
        { createdBy: userId },
        { 'members.userId': userId }
      ]
    })
      .populate('createdBy', 'name email')
      .populate('members.userId', 'name email')
      .sort({ createdAt: -1 });
  }

  /**
   * Check if user is member of group
   */
  async isMember(groupId, userId) {
    const group = await Group.findOne({
      _id: groupId,
      $or: [
        { createdBy: userId },
        { 'members.userId': userId }
      ]
    });
    return !!group;
  }

  /**
   * Check if user is admin of group
   */
  async isAdmin(groupId, userId) {
    const group = await Group.findOne({
      _id: groupId,
      $or: [
        { createdBy: userId },
        { 'members.userId': userId, 'members.role': 'admin' }
      ]
    });
    return !!group;
  }

  /**
   * Add member to group
   */
  async addMember(groupId, userId) {
    const group = await Group.findById(groupId);
    if (!group) return null;

    // Check if user is already a member
    const isMember = group.members.some(
      m => m.userId.toString() === userId.toString()
    );

    if (!isMember) {
      group.members.push({ userId });
      await group.save();
    }

    return await this.findById(groupId);
  }

  /**
   * Remove member from group
   */
  async removeMember(groupId, userId) {
    const group = await Group.findById(groupId);
    if (!group) return null;

    // Cannot remove the creator
    if (group.createdBy.toString() === userId.toString()) {
      throw new Error('Cannot remove group creator');
    }

    group.members = group.members.filter(
      m => m.userId.toString() !== userId.toString()
    );
    await group.save();

    return await this.findById(groupId);
  }

  /**
   * Get all members of a group
   */
  async getMembers(groupId) {
    const group = await Group.findById(groupId)
      .populate('createdBy', 'name email')
      .populate('members.userId', 'name email');
    
    if (!group) return null;

    return {
      creator: group.createdBy,
      members: group.members.map(m => m.userId)
    };
  }
}

module.exports = new GroupRepository();

