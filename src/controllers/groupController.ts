import { Request, Response, NextFunction } from 'express';
import groupService from '../services/groupService';
import userService from '../services/userService';
import { formatSuccess, formatError } from '../utils/helpers';
import { HTTP_STATUS } from '../config/constants';

class GroupController {
    /**
     * Create a new group
     * POST /api/v1/groups
     */
    async createGroup(req: Request, res: Response, next: NextFunction) {
        try {
            const userId = (req as any).user.uid;
            const user = await userService.getOrCreateUser(userId, {
                email: (req as any).user.email,
                name: (req as any).user.name
            });

            const { name, description } = req.body;

            if (!name || name.trim() === '') {
                return res.status(HTTP_STATUS.BAD_REQUEST).json(
                    formatError('Group name is required')
                );
            }

            const group = await groupService.createGroup(user.id, {
                name: name.trim(),
                description: description || ''
            });

            return res.status(HTTP_STATUS.CREATED).json(
                formatSuccess(group, 'Group created successfully')
            );
        } catch (error) {
            next(error);
        }
    }

    /**
     * Get user's groups
     * GET /api/v1/groups
     */
    async getUserGroups(req: Request, res: Response, next: NextFunction) {
        try {
            const userId = (req as any).user.uid;
            const user = await userService.getOrCreateUser(userId, {
                email: (req as any).user.email,
                name: (req as any).user.name
            });

            const groups = await groupService.getUserGroups(user.id);

            return res.status(HTTP_STATUS.OK).json(
                formatSuccess(groups, 'Groups retrieved successfully')
            );
        } catch (error) {
            next(error);
        }
    }

    /**
     * Get group details
     * GET /api/v1/groups/:groupId
     */
    async getGroupDetails(req: Request, res: Response, next: NextFunction) {
        try {
            const userId = (req as any).user.uid;
            const user = await userService.getOrCreateUser(userId, {
                email: (req as any).user.email,
                name: (req as any).user.name
            });

            const { groupId } = req.params;
            const group = await groupService.getGroupDetails(groupId, user.id);

            return res.status(HTTP_STATUS.OK).json(
                formatSuccess(group, 'Group details retrieved successfully')
            );
        } catch (error) {
            next(error);
        }
    }

    /**
     * Add member to group
     * POST /api/v1/groups/:groupId/members
     */
    async addMember(req: Request, res: Response, next: NextFunction) {
        try {
            const userId = (req as any).user.uid;
            const user = await userService.getOrCreateUser(userId, {
                email: (req as any).user.email,
                name: (req as any).user.name
            });

            const { groupId } = req.params;
            const { memberId } = req.body;

            if (!memberId) {
                return res.status(HTTP_STATUS.BAD_REQUEST).json(
                    formatError('Member ID is required')
                );
            }

            const group = await groupService.addMember(groupId, memberId, user.id);

            return res.status(HTTP_STATUS.OK).json(
                formatSuccess(group, 'Member added successfully')
            );
        } catch (error) {
            next(error);
        }
    }

    /**
     * Remove member from group
     * DELETE /api/v1/groups/:groupId/members/:memberId
     */
    async removeMember(req: Request, res: Response, next: NextFunction) {
        try {
            const userId = (req as any).user.uid;
            const user = await userService.getOrCreateUser(userId, {
                email: (req as any).user.email,
                name: (req as any).user.name
            });

            const { groupId, memberId } = req.params;

            const group = await groupService.removeMember(groupId, memberId, user.id);

            return res.status(HTTP_STATUS.OK).json(
                formatSuccess(group, 'Member removed successfully')
            );
        } catch (error) {
            next(error);
        }
    }

    /**
     * Get group members
     * GET /api/v1/groups/:groupId/members
     */
    async getGroupMembers(req: Request, res: Response, next: NextFunction) {
        try {
            const userId = (req as any).user.uid;
            const user = await userService.getOrCreateUser(userId, {
                email: (req as any).user.email,
                name: (req as any).user.name
            });

            const { groupId } = req.params;
            const members = await groupService.getGroupMembers(groupId, user.id);

            return res.status(HTTP_STATUS.OK).json(
                formatSuccess(members, 'Group members retrieved successfully')
            );
        } catch (error) {
            next(error);
        }
    }
}

export default new GroupController();
