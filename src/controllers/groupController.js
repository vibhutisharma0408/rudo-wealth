/**
 * Group Controller
 * Handles HTTP requests for group operations
 */

const groupService = require('../services/groupService');
const userService = require('../services/userService');
const { formatSuccess, formatError } = require('../utils/helpers');
const { HTTP_STATUS } = require('../config/constants');

class GroupController {
  /**
   * Create a new group
   * POST /api/v1/groups
   */
  async createGroup(req, res, next) {
    try {
      const userId = req.user.uid;
      const user = await userService.getOrCreateUser(userId, {
        email: req.user.email,
        name: req.user.name
      });

      const { name, description } = req.body;

      if (!name || name.trim() === '') {
        return res.status(HTTP_STATUS.BAD_REQUEST).json(
          formatError('Group name is required')
        );
      }

      const group = await groupService.createGroup(user._id, {
        name: name.trim(),
        description: description || ''
      });

      return res.status(HTTP_STATUS.CREATED).json(
        formatSuccess(group, 'Group created successfully')
      );
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get user's groups
   * GET /api/v1/groups
   */
  async getUserGroups(req, res, next) {
    try {
      const userId = req.user.uid;
      const user = await userService.getOrCreateUser(userId, {
        email: req.user.email,
        name: req.user.name
      });

      const groups = await groupService.getUserGroups(user._id);

      return res.status(HTTP_STATUS.OK).json(
        formatSuccess(groups, 'Groups retrieved successfully')
      );
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get group details
   * GET /api/v1/groups/:groupId
   */
  async getGroupDetails(req, res, next) {
    try {
      const userId = req.user.uid;
      const user = await userService.getOrCreateUser(userId, {
        email: req.user.email,
        name: req.user.name
      });

      const { groupId } = req.params;
      const group = await groupService.getGroupDetails(groupId, user._id);

      return res.status(HTTP_STATUS.OK).json(
        formatSuccess(group, 'Group details retrieved successfully')
      );
    } catch (error) {
      next(error);
    }
  }

  /**
   * Add member to group
   * POST /api/v1/groups/:groupId/members
   */
  async addMember(req, res, next) {
    try {
      const userId = req.user.uid;
      const user = await userService.getOrCreateUser(userId, {
        email: req.user.email,
        name: req.user.name
      });

      const { groupId } = req.params;
      const { memberId } = req.body;

      if (!memberId) {
        return res.status(HTTP_STATUS.BAD_REQUEST).json(
          formatError('Member ID is required')
        );
      }

      const group = await groupService.addMember(groupId, memberId, user._id);

      return res.status(HTTP_STATUS.OK).json(
        formatSuccess(group, 'Member added successfully')
      );
    } catch (error) {
      next(error);
    }
  }

  /**
   * Remove member from group
   * DELETE /api/v1/groups/:groupId/members/:memberId
   */
  async removeMember(req, res, next) {
    try {
      const userId = req.user.uid;
      const user = await userService.getOrCreateUser(userId, {
        email: req.user.email,
        name: req.user.name
      });

      const { groupId, memberId } = req.params;

      const group = await groupService.removeMember(groupId, memberId, user._id);

      return res.status(HTTP_STATUS.OK).json(
        formatSuccess(group, 'Member removed successfully')
      );
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get group members
   * GET /api/v1/groups/:groupId/members
   */
  async getGroupMembers(req, res, next) {
    try {
      const userId = req.user.uid;
      const user = await userService.getOrCreateUser(userId, {
        email: req.user.email,
        name: req.user.name
      });

      const { groupId } = req.params;
      const members = await groupService.getGroupMembers(groupId, user._id);

      return res.status(HTTP_STATUS.OK).json(
        formatSuccess(members, 'Group members retrieved successfully')
      );
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new GroupController();

