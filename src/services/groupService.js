/**
 * Group Service
 * Business logic for group operations
 */

const groupRepository = require('../repositories/groupRepository');
const userRepository = require('../repositories/userRepository');
const notificationService = require('./notificationService');

class GroupService {
  /**
   * Create a new group
   */
  async createGroup(creatorId, groupData) {
    // Verify creator exists
    const creator = await userRepository.findById(creatorId);
    if (!creator) {
      throw new Error('Creator not found');
    }

    const group = await groupRepository.create({
      name: groupData.name,
      description: groupData.description || '',
      createdBy: creatorId,
      members: [{ userId: creatorId, role: 'admin' }]
    });

    return await groupRepository.findById(group._id);
  }

  /**
   * Add member to group
   */
  async addMember(groupId, userId, requesterId) {
    // Verify requester is admin
    const isAdmin = await groupRepository.isAdmin(groupId, requesterId);
    if (!isAdmin) {
      throw new Error('Only group admins can add members');
    }

    // Verify user exists
    const user = await userRepository.findById(userId);
    if (!user) {
      throw new Error('User not found');
    }

    // Check if group exists
    const group = await groupRepository.findById(groupId);
    if (!group) {
      throw new Error('Group not found');
    }

    // Add member
    const updatedGroup = await groupRepository.addMember(groupId, userId);

    // Send notification
    await notificationService.sendGroupAddedNotification(userId, group);

    return updatedGroup;
  }

  /**
   * Remove member from group
   */
  async removeMember(groupId, userId, requesterId) {
    // Verify requester is admin
    const isAdmin = await groupRepository.isAdmin(groupId, requesterId);
    if (!isAdmin) {
      throw new Error('Only group admins can remove members');
    }

    // Check if group exists
    const group = await groupRepository.findById(groupId);
    if (!group) {
      throw new Error('Group not found');
    }

    // Remove member
    return await groupRepository.removeMember(groupId, userId);
  }

  /**
   * Get user's groups
   */
  async getUserGroups(userId) {
    return await groupRepository.findByMember(userId);
  }

  /**
   * Get group details
   */
  async getGroupDetails(groupId, userId) {
    // Verify user is member
    const isMember = await groupRepository.isMember(groupId, userId);
    if (!isMember) {
      throw new Error('You are not a member of this group');
    }

    return await groupRepository.findById(groupId);
  }

  /**
   * Get group members
   */
  async getGroupMembers(groupId, userId) {
    // Verify user is member
    const isMember = await groupRepository.isMember(groupId, userId);
    if (!isMember) {
      throw new Error('You are not a member of this group');
    }

    return await groupRepository.getMembers(groupId);
  }
}

module.exports = new GroupService();

