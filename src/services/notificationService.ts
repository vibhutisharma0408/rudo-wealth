import { sendFCMNotification } from '../config/firebase';
import userRepository from '../repositories/userRepository';
import { NOTIFICATION_TYPES } from '../config/constants';
import logger from '../utils/logger';
import { Group, Expense, Settlement } from '../models';

interface NotificationPayload {
    title: string;
    body: string;
    data?: Record<string, string | null>;
}

class NotificationService {
    /**
     * Send notification to a user
     */
    async sendNotification(userId: string, notification: NotificationPayload): Promise<any> {
        try {
            const user = await userRepository.findById(userId);
            if (!user || !user.fcmToken) {
                logger.debug(`User ${userId} has no FCM token registered`);
                return null;
            }

            // Sanitize data to ensure all values are strings
            const sanitizedData: Record<string, string> = {};
            if (notification.data) {
                Object.entries(notification.data).forEach(([key, value]) => {
                    if (value !== null && value !== undefined) {
                        sanitizedData[key] = String(value);
                    }
                });
            }

            return await sendFCMNotification(user.fcmToken, {
                ...notification,
                data: sanitizedData
            });
        } catch (error) {
            logger.error('Error sending notification:', error);
            return null;
        }
    }

    /**
     * Send notification to multiple users
     */
    async sendBulkNotifications(userIds: string[], notification: NotificationPayload): Promise<PromiseSettledResult<any>[]> {
        const promises = userIds.map(userId => this.sendNotification(userId, notification));
        return await Promise.allSettled(promises);
    }

    /**
     * Send group added notification
     */
    async sendGroupAddedNotification(userId: string, group: Group): Promise<any> {
        return await this.sendNotification(userId, {
            title: 'Added to Group',
            body: `You have been added to the group "${group.name}"`,
            data: {
                type: NOTIFICATION_TYPES.GROUP_ADDED,
                groupId: group.id
            }
        });
    }

    /**
     * Send expense created notification
     */
    async sendExpenseCreatedNotification(expense: Expense): Promise<PromiseSettledResult<any>[]> {
        // Need to load participants if not loaded, but assuming they are loaded as per repository logic
        const participants = expense.participants || [];
        const participantIds = participants
            .map(p => p.userId)
            .filter(id => id !== expense.paidBy); // Exclude payer

        // Need to get payer name
        const payerName = expense.payer?.name || expense.payer?.email || 'Someone';

        return await this.sendBulkNotifications(participantIds, {
            title: 'New Expense Added',
            body: `${payerName} added expense: ${expense.description}`,
            data: {
                type: NOTIFICATION_TYPES.EXPENSE_CREATED,
                expenseId: expense.id,
                groupId: expense.groupId || null
            }
        });
    }

    /**
     * Send settlement notification
     */
    async sendSettlementNotification(settlement: Settlement): Promise<PromiseSettledResult<any>[]> {
        const fromName = settlement.from?.name || settlement.from?.email || 'Someone';
        const toName = settlement.to?.name || settlement.to?.email || 'Someone';

        const notifications = [
            this.sendNotification(settlement.fromUser, {
                title: 'Settlement Recorded',
                body: `You paid ₹${settlement.amount} to ${toName}`,
                data: {
                    type: NOTIFICATION_TYPES.SETTLEMENT_RECORDED,
                    settlementId: settlement.id
                }
            }),
            this.sendNotification(settlement.toUser, {
                title: 'Settlement Received',
                body: `You received ₹${settlement.amount} from ${fromName}`,
                data: {
                    type: NOTIFICATION_TYPES.SETTLEMENT_RECORDED,
                    settlementId: settlement.id
                }
            })
        ];

        return await Promise.allSettled(notifications);
    }

    /**
     * Send debt simplified notification
     */
    async sendDebtSimplifiedNotification(userIds: string[], groupId: string | null = null): Promise<PromiseSettledResult<any>[]> {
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

export default new NotificationService();
