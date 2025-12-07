/**
 * Settlement Controller
 * Handles HTTP requests for settlement operations
 */

const settlementService = require('../services/settlementService');
const userService = require('../services/userService');
const { formatSuccess, formatError } = require('../utils/helpers');
const { HTTP_STATUS } = require('../config/constants');

class SettlementController {
  /**
   * Record a settlement
   * POST /api/v1/settlements
   */
  async recordSettlement(req, res, next) {
    try {
      const userId = req.user.uid;
      const user = await userService.getOrCreateUser(userId, {
        email: req.user.email,
        name: req.user.name
      });

      const { fromUser, toUser, amount, groupId, description } = req.body;

      // Validation
      if (!fromUser || !toUser || !amount) {
        return res.status(HTTP_STATUS.BAD_REQUEST).json(
          formatError('Missing required fields: fromUser, toUser, amount')
        );
      }

      if (amount <= 0) {
        return res.status(HTTP_STATUS.BAD_REQUEST).json(
          formatError('Amount must be greater than 0')
        );
      }

      const settlement = await settlementService.recordSettlement(user._id, {
        fromUser,
        toUser,
        amount,
        groupId: groupId || null,
        description: description || ''
      });

      return res.status(HTTP_STATUS.CREATED).json(
        formatSuccess(settlement, 'Settlement recorded successfully')
      );
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get settlements for a group
   * GET /api/v1/settlements/group/:groupId
   */
  async getGroupSettlements(req, res, next) {
    try {
      const { groupId } = req.params;
      const settlements = await settlementService.getGroupSettlements(groupId);

      return res.status(HTTP_STATUS.OK).json(
        formatSuccess(settlements, 'Settlements retrieved successfully')
      );
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get user settlements
   * GET /api/v1/settlements
   */
  async getUserSettlements(req, res, next) {
    try {
      const userId = req.user.uid;
      const user = await userService.getOrCreateUser(userId, {
        email: req.user.email,
        name: req.user.name
      });

      const settlements = await settlementService.getUserSettlements(user._id);

      return res.status(HTTP_STATUS.OK).json(
        formatSuccess(settlements, 'Settlements retrieved successfully')
      );
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new SettlementController();

