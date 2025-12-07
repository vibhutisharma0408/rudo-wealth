/**
 * User Controller
 * Handles HTTP requests for user operations
 */

const userService = require('../services/userService');
const { formatSuccess, formatError } = require('../utils/helpers');
const { HTTP_STATUS } = require('../config/constants');

class UserController {
  /**
   * Get current user profile
   * GET /api/v1/users/me
   */
  async getProfile(req, res, next) {
    try {
      const userId = req.user.uid;
      const user = await userService.getOrCreateUser(userId, {
        email: req.user.email,
        name: req.user.name
      });

      return res.status(HTTP_STATUS.OK).json(
        formatSuccess(user, 'User profile retrieved successfully')
      );
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get user balances
   * GET /api/v1/users/me/balances
   */
  async getBalances(req, res, next) {
    try {
      const userId = req.user.uid;
      const user = await userService.getOrCreateUser(userId, {
        email: req.user.email,
        name: req.user.name
      });

      const groupId = req.query.groupId || null;
      const balances = await userService.getUserBalances(user._id, groupId);

      return res.status(HTTP_STATUS.OK).json(
        formatSuccess(balances, 'Balances retrieved successfully')
      );
    } catch (error) {
      next(error);
    }
  }

  /**
   * Update FCM token
   * POST /api/v1/users/me/fcm-token
   */
  async updateFCMToken(req, res, next) {
    try {
      const userId = req.user.uid;
      const user = await userService.getOrCreateUser(userId, {
        email: req.user.email,
        name: req.user.name
      });

      const { fcmToken } = req.body;
      if (!fcmToken) {
        return res.status(HTTP_STATUS.BAD_REQUEST).json(
          formatError('FCM token is required')
        );
      }

      const updatedUser = await userService.updateFCMToken(user._id, fcmToken);

      return res.status(HTTP_STATUS.OK).json(
        formatSuccess(updatedUser, 'FCM token updated successfully')
      );
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new UserController();

