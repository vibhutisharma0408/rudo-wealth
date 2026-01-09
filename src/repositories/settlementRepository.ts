import { Settlement, User, Group } from '../models';
import { Op } from 'sequelize';

interface CreateSettlementData {
    fromUser: string;
    toUser: string;
    amount: number;
    groupId?: string | null;
    description?: string;
    createdBy: string;
}

class SettlementRepository {
    /**
     * Create a new settlement
     */
    async create(settlementData: CreateSettlementData): Promise<Settlement> {
        return await Settlement.create(settlementData);
    }

    /**
     * Find settlements by group
     */
    async findByGroup(groupId: string | null, limit: number = 50): Promise<Settlement[]> {
        const query = groupId ? { groupId } : { groupId: null };
        return await Settlement.findAll({
            where: query,
            include: [
                { model: User, as: 'from', attributes: ['name', 'email'] },
                { model: User, as: 'to', attributes: ['name', 'email'] },
                { model: User, as: 'creator', attributes: ['name', 'email'] },
                { model: Group, attributes: ['name'] }
            ],
            order: [['createdAt', 'DESC']],
            limit
        });
    }

    /**
     * Find settlements involving a user
     */
    async findByUser(userId: string, limit: number = 50): Promise<Settlement[]> {
        return await Settlement.findAll({
            where: {
                [Op.or]: [
                    { fromUser: userId },
                    { toUser: userId }
                ]
            },
            include: [
                { model: User, as: 'from', attributes: ['name', 'email'] },
                { model: User, as: 'to', attributes: ['name', 'email'] },
                { model: User, as: 'creator', attributes: ['name', 'email'] },
                { model: Group, attributes: ['name'] }
            ],
            order: [['createdAt', 'DESC']],
            limit
        });
    }
}

export default new SettlementRepository();
