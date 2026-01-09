import { Model, DataTypes, Sequelize, Optional } from 'sequelize';
import { GroupRole } from '../config/constants';

interface GroupMemberAttributes {
    id: string;
    groupId: string;
    userId: string;
    role: GroupRole;
    joinedAt?: Date;
}

interface GroupMemberCreationAttributes extends Optional<GroupMemberAttributes, 'id' | 'role' | 'joinedAt'> { }

export class GroupMember extends Model<GroupMemberAttributes, GroupMemberCreationAttributes> implements GroupMemberAttributes {
    public id!: string;
    public groupId!: string;
    public userId!: string;
    public role!: GroupRole;
    public joinedAt!: Date;
}

export const initGroupMember = (sequelize: Sequelize) => {
    GroupMember.init({
        id: {
            type: DataTypes.UUID,
            defaultValue: DataTypes.UUIDV4,
            primaryKey: true
        },
        groupId: {
            type: DataTypes.UUID,
            allowNull: false,
            references: {
                model: 'groups',
                key: 'id'
            }
        },
        userId: {
            type: DataTypes.UUID,
            allowNull: false,
            references: {
                model: 'users',
                key: 'id'
            }
        },
        role: {
            type: DataTypes.ENUM('admin', 'member'),
            defaultValue: 'member'
        },
        joinedAt: {
            type: DataTypes.DATE,
            defaultValue: DataTypes.NOW
        }
    }, {
        sequelize,
        tableName: 'group_members',
        timestamps: false
    });

    return GroupMember;
};
