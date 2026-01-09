import settlementRepository from '../repositories/settlementRepository';
import balanceRepository from '../repositories/balanceRepository';
import userRepository from '../repositories/userRepository';
import notificationService from './notificationService';
import { Settlement } from '../models';

interface CreateSettlementData {
    fromUser: string;
    toUser: string;
    amount: number;
    groupId?: string | null;
    description?: string;
}

class SettlementService {
    /**
     * Record a settlement
     */
    async recordSettlement(creatorId: string, settlementData: CreateSettlementData): Promise<Settlement | null> {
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
        const populatedSettlement = await Settlement.findByPk(settlement.id, {
            include: ['from', 'to', 'creator', 'group']
        });

        // Send notifications
        if (populatedSettlement) {
            await notificationService.sendSettlementNotification(populatedSettlement);
        }

        return populatedSettlement;
    }

    /**
     * Get settlements for a group
     */
    async getGroupSettlements(groupId: string): Promise<Settlement[]> {
        return await settlementRepository.findByGroup(groupId);
    }

    /**
     * Get user settlements
     */
    async getUserSettlements(userId: string): Promise<Settlement[]> {
        return await settlementRepository.findByUser(userId);
    }
}

export default new SettlementService();
