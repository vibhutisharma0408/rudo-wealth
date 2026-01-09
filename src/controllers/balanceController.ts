import { Request, Response, NextFunction } from 'express';
import balanceService from '../services/balanceService';
import debtSimplificationService from '../services/debtSimplificationService';
import userService from '../services/userService';
import { formatSuccess, formatError } from '../utils/helpers';
import { HTTP_STATUS } from '../config/constants';

class BalanceController {
    /**
     * Get user balances
     * GET /api/v1/balances
     */
    async getUserBalances(req: Request, res: Response, next: NextFunction) {
        try {
            const userId = (req as any).user.uid;
            const user = await userService.getOrCreateUser(userId, {
                email: (req as any).user.email,
                name: (req as any).user.name
            });

            const groupId = req.query.groupId as string || null;
            const balances = await balanceService.getUserBalances(user.id, groupId);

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
    async getGroupBalances(req: Request, res: Response, next: NextFunction) {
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
    async simplifyDebts(req: Request, res: Response, next: NextFunction) {
        try {
            const groupId = req.query.groupId as string || null;
            const simplification = await debtSimplificationService.simplifyDebts(groupId);

            return res.status(HTTP_STATUS.OK).json(
                formatSuccess(simplification, 'Debts simplified successfully')
            );
        } catch (error) {
            next(error);
        }
    }
}

export default new BalanceController();
