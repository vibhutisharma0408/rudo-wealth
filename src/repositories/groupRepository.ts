import { Group, User, GroupMember } from '../models';
import { GroupRole } from '../config/constants';

interface CreateGroupData {
    name: string;
    description?: string;
    createdBy: string;
    members?: (string | { userId: string })[];
}

class GroupRepository {
    /**
     * Create a new group
     */
    async create(groupData: CreateGroupData): Promise<Group> {
        const group = await Group.create({
            name: groupData.name,
            description: groupData.description,
            createdBy: groupData.createdBy
        });

        // Add creator as admin member
        await GroupMember.create({
            groupId: group.id,
            userId: groupData.createdBy,
            role: 'admin'
        });

        // Add other members if provided
        if (groupData.members && Array.isArray(groupData.members)) {
            for (const member of groupData.members) {
                const uid = typeof member === 'string' ? member : member.userId;
                // Avoid adding creator twice
                if (uid !== groupData.createdBy) {
                    // Check if already added (in case of duplicates in input)
                    const exists = await GroupMember.findOne({ where: { groupId: group.id, userId: uid } });
                    if (!exists) {
                        await GroupMember.create({
                            groupId: group.id,
                            userId: uid,
                            role: 'member'
                        });
                    }
                }
            }
        }

        return group;
    }

    /**
     * Find group by ID
     */
    async findById(groupId: string): Promise<Group | null> {
        return await Group.findByPk(groupId, {
            include: [
                { model: User, as: 'creator', attributes: ['id', 'name', 'email'] },
                {
                    model: User,
                    as: 'members',
                    attributes: ['id', 'name', 'email'],
                    through: { attributes: ['role', 'joinedAt'] }
                }
            ]
        });
    }

    /**
     * Find groups where user is a member
     */
    async findByMember(userId: string): Promise<Group[]> {
        // First find group IDs where user is a member
        const userGroups = await GroupMember.findAll({
            where: { userId },
            attributes: ['groupId']
        });

        const groupIds = userGroups.map(ug => ug.groupId);

        if (groupIds.length === 0) return [];

        return await Group.findAll({
            where: { id: groupIds },
            include: [
                { model: User, as: 'creator', attributes: ['name', 'email'] },
                {
                    model: User,
                    as: 'members',
                    attributes: ['name', 'email'],
                    through: { attributes: ['role'] }
                }
            ],
            order: [['createdAt', 'DESC']]
        });
    }

    /**
     * Check if user is member of group
     */
    async isMember(groupId: string, userId: string): Promise<boolean> {
        const member = await GroupMember.findOne({
            where: { groupId, userId }
        });
        return !!member;
    }

    /**
     * Check if user is admin of group
     */
    async isAdmin(groupId: string, userId: string): Promise<boolean> {
        const member = await GroupMember.findOne({
            where: { groupId, userId, role: 'admin' }
        });
        return !!member;
    }

    /**
     * Add member to group
     */
    async addMember(groupId: string, userId: string): Promise<Group | null> {
        const group = await Group.findByPk(groupId);
        if (!group) return null;

        const existing = await GroupMember.findOne({ where: { groupId, userId } });
        if (!existing) {
            await GroupMember.create({ groupId, userId, role: 'member' });
        }

        return await this.findById(groupId);
    }

    /**
     * Remove member from group
     */
    async removeMember(groupId: string, userId: string): Promise<Group | null> {
        const group = await Group.findByPk(groupId);
        if (!group) return null;

        // Cannot remove the creator
        if (group.createdBy === userId) {
            throw new Error('Cannot remove group creator');
        }

        await GroupMember.destroy({
            where: { groupId, userId }
        });

        return await this.findById(groupId);
    }

    /**
     * Get all members of a group
     */
    async getMembers(groupId: string): Promise<{ creator: User | undefined; members: User[] | undefined } | null> {
        const group = await this.findById(groupId);

        if (!group) return null;

        return {
            creator: group.creator,
            members: group.members
        };
    }
}

export default new GroupRepository();
