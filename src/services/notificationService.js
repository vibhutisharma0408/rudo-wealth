/**
 * Notification Service
 * Handles FCM push notifications
 */

const { sendFCMNotification } = require('../config/firebase');
const userRepository = require('../repositories/userRepository');
const { NOTIFICATION_TYPES } = require('../config/constants');
const logger = require('../utils/logger');

class NotificationService {
  /**
   * Send notification to a user
   */
  async sendNotification(userId, notification) {
    try {
      const user = await userRepository.findById(userId);
      if (!user || !user.fcmToken) {
        logger.debug(`User ${userId} has no FCM token registered`);
        return null;
      }

      return await sendFCMNotification(user.fcmToken, notification);
    } catch (error) {
      logger.error('Error sending notification:', error);
      return null;
    }
  }

  /**
   * Send notification to multiple users
   */
  async sendBulkNotifications(userIds, notification) {
    const promises = userIds.map(userId => this.sendNotification(userId, notification));
    return await Promise.allSettled(promises);
  }

  /**
   * Send group added notification
   */
  async sendGroupAddedNotification(userId, group) {
    return await this.sendNotification(userId, {
      title: 'Added to Group',
      body: `You have been added to the group "${group.name}"`,
      data: {
        type: NOTIFICATION_TYPES.GROUP_ADDED,
        groupId: group._id.toString()
      }
    });
  }

  /**
   * Send expense created notification
   */
  async sendExpenseCreatedNotification(expense) {
    const participantIds = expense.participants
      .map(p => p.userId._id.toString())
      .filter(id => id !== expense.paidBy._id.toString()); // Exclude payer

    return await this.sendBulkNotifications(participantIds, {
      title: 'New Expense Added',
      body: `${expense.paidBy.name || expense.paidBy.email} added expense: ${expense.description}`,
      data: {
        type: NOTIFICATION_TYPES.EXPENSE_CREATED,
        expenseId: expense._id.toString(),
        groupId: expense.groupId ? expense.groupId.toString() : null
      }
    });
  }

  /**
   * Send settlement notification
   */
  async sendSettlementNotification(settlement) {
    const notifications = [
      this.sendNotification(settlement.fromUser._id.toString(), {
        title: 'Settlement Recorded',
        body: `You paid ₹${settlement.amount} to ${settlement.toUser.name || settlement.toUser.email}`,
        data: {
          type: NOTIFICATION_TYPES.SETTLEMENT_RECORDED,
          settlementId: settlement._id.toString()
        }
      }),
      this.sendNotification(settlement.toUser._id.toString(), {
        title: 'Settlement Received',
        body: `You received ₹${settlement.amount} from ${settlement.fromUser.name || settlement.fromUser.email}`,
        data: {
          type: NOTIFICATION_TYPES.SETTLEMENT_RECORDED,
          settlementId: settlement._id.toString()
        }
      })
    ];

    return await Promise.allSettled(notifications);
  }

  /**
   * Send debt simplified notification
   */
  async sendDebtSimplifiedNotification(userIds, groupId = null) {
    return await this.sendBulkNotifications(userIds, {
      title: 'Debts Simplified',
      body: 'Group debts have been simplified to minimize transactions',
      data: {
        type: NOTIFICATION_TYPES.DEBT_SIMPLIFIED,
        groupId: groupId ? groupId.toString() : null
      }
    });
  }
}

module.exports = new NotificationService();

