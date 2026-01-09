import groupRepository from '../repositories/groupRepository';
import userRepository from '../repositories/userRepository';
import notificationService from './notificationService';
import { Group, User } from '../models';

class GroupService {
    /**
     * Create a new group
     */
    async createGroup(creatorId: string, groupData: { name: string; description?: string }): Promise<Group | null> {
        // Verify creator exists
        const creator = await userRepository.findById(creatorId);
        if (!creator) {
            throw new Error('Creator not found');
        }

        const group = await groupRepository.create({
            name: groupData.name,
            description: groupData.description || '',
            createdBy: creatorId,
            members: [{ userId: creatorId }]
        });

        return await groupRepository.findById(group.id);
    }

    /**
     * Add member to group
     */
    async addMember(groupId: string, userId: string, requesterId: string): Promise<Group | null> {
        // Verify requester is admin
        const isAdmin = await groupRepository.isAdmin(groupId, requesterId);
        if (!isAdmin) {
            throw new Error('Only group admins can add members');
        }

        // Verify user exists
        const user = await userRepository.findById(userId);
        if (!user) {
            throw new Error('User not found');
        }

        // Check if group exists
        const group = await groupRepository.findById(groupId);
        if (!group) {
            throw new Error('Group not found');
        }

        // Add member
        const updatedGroup = await groupRepository.addMember(groupId, userId);

        // Send notification
        await notificationService.sendGroupAddedNotification(userId, group);

        return updatedGroup;
    }

    /**
     * Remove member from group
     */
    async removeMember(groupId: string, userId: string, requesterId: string): Promise<Group | null> {
        // Verify requester is admin
        const isAdmin = await groupRepository.isAdmin(groupId, requesterId);
        if (!isAdmin) {
            throw new Error('Only group admins can remove members');
        }

        // Check if group exists
        const group = await groupRepository.findById(groupId);
        if (!group) {
            throw new Error('Group not found');
        }

        // Remove member
        return await groupRepository.removeMember(groupId, userId);
    }

    /**
     * Get user's groups
     */
    async getUserGroups(userId: string): Promise<Group[]> {
        return await groupRepository.findByMember(userId);
    }

    /**
     * Get group details
     */
    async getGroupDetails(groupId: string, userId: string): Promise<Group | null> {
        // Verify user is member
        const isMember = await groupRepository.isMember(groupId, userId);
        if (!isMember) {
            throw new Error('You are not a member of this group');
        }

        return await groupRepository.findById(groupId);
    }

    /**
     * Get group members
     */
    async getGroupMembers(groupId: string, userId: string): Promise<{ creator: User | undefined; members: User[] | undefined } | null> {
        // Verify user is member
        const isMember = await groupRepository.isMember(groupId, userId);
        if (!isMember) {
            throw new Error('You are not a member of this group');
        }

        return await groupRepository.getMembers(groupId);
    }
}

export default new GroupService();
