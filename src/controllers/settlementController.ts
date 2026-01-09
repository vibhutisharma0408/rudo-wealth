import { Request, Response, NextFunction } from 'express';
import settlementService from '../services/settlementService';
import userService from '../services/userService';
import { formatSuccess, formatError } from '../utils/helpers';
import { HTTP_STATUS } from '../config/constants';

class SettlementController {
    /**
     * Record a settlement
     * POST /api/v1/settlements
     */
    async recordSettlement(req: Request, res: Response, next: NextFunction) {
        try {
            const userId = (req as any).user.uid;
            const user = await userService.getOrCreateUser(userId, {
                email: (req as any).user.email,
                name: (req as any).user.name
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

            const settlement = await settlementService.recordSettlement(user.id, {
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
    async getGroupSettlements(req: Request, res: Response, next: NextFunction) {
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
    async getUserSettlements(req: Request, res: Response, next: NextFunction) {
        try {
            const userId = (req as any).user.uid;
            const user = await userService.getOrCreateUser(userId, {
                email: (req as any).user.email,
                name: (req as any).user.name
            });

            const settlements = await settlementService.getUserSettlements(user.id);

            return res.status(HTTP_STATUS.OK).json(
                formatSuccess(settlements, 'Settlements retrieved successfully')
            );
        } catch (error) {
            next(error);
        }
    }
}

export default new SettlementController();
