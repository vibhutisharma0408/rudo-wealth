/**
 * Balance Controller
 * Handles HTTP requests for balance operations
 */

const balanceService = require('../services/balanceService');
const debtSimplificationService = require('../services/debtSimplificationService');
const userService = require('../services/userService');
const { formatSuccess, formatError } = require('../utils/helpers');
const { HTTP_STATUS } = require('../config/constants');

class BalanceController {
  /**
   * Get user balances
   * GET /api/v1/balances
   */
  async getUserBalances(req, res, next) {
    try {
      const userId = req.user.uid;
      const user = await userService.getOrCreateUser(userId, {
        email: req.user.email,
        name: req.user.name
      });

      const groupId = req.query.groupId || null;
      const balances = await balanceService.getUserBalances(user._id, groupId);

      return res.status(HTTP_STATUS.OK).json(
        formatSuccess(balances, 'Balances retrieved successfully')
      );
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get group balances
   * GET /api/v1/balances/group/:groupId
   */
  async getGroupBalances(req, res, next) {
    try {
      const { groupId } = req.params;
      const balances = await balanceService.getGroupBalances(groupId);

      return res.status(HTTP_STATUS.OK).json(
        formatSuccess(balances, 'Group balances retrieved successfully')
      );
    } catch (error) {
      next(error);
    }
  }

  /**
   * Simplify debts
   * GET /api/v1/balances/simplify
   */
  async simplifyDebts(req, res, next) {
    try {
      const groupId = req.query.groupId || null;
      const simplification = await debtSimplificationService.simplifyDebts(groupId);

      return res.status(HTTP_STATUS.OK).json(
        formatSuccess(simplification, 'Debts simplified successfully')
      );
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new BalanceController();

