import { Request, Response, NextFunction } from 'express';
import userService from '../services/userService';
import { formatSuccess, formatError } from '../utils/helpers';
import { HTTP_STATUS } from '../config/constants';

class UserController {
    /**
     * Get current user profile
     * GET /api/v1/users/me
     */
    async getProfile(req: Request, res: Response, next: NextFunction) {
        try {
            const userId = (req as any).user.uid;
            const user = await userService.getOrCreateUser(userId, {
                email: (req as any).user.email,
                name: (req as any).user.name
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
    async getBalances(req: Request, res: Response, next: NextFunction) {
        try {
            const userId = (req as any).user.uid;
            const user = await userService.getOrCreateUser(userId, {
                email: (req as any).user.email,
                name: (req as any).user.name
            });

            const groupId = req.query.groupId as string || null;
            const balances = await userService.getUserBalances(user.id, groupId);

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
    async updateFCMToken(req: Request, res: Response, next: NextFunction) {
        try {
            const userId = (req as any).user.uid;
            const user = await userService.getOrCreateUser(userId, {
                email: (req as any).user.email,
                name: (req as any).user.name
            });

            const { fcmToken } = req.body;
            if (!fcmToken) {
                return res.status(HTTP_STATUS.BAD_REQUEST).json(
                    formatError('FCM token is required')
                );
            }

            const updatedUser = await userService.updateFCMToken(user.id, fcmToken);

            return res.status(HTTP_STATUS.OK).json(
                formatSuccess(updatedUser, 'FCM token updated successfully')
            );
        } catch (error) {
            next(error);
        }
    }
}

export default new UserController();
