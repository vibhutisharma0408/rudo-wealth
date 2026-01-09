import { Model, DataTypes, Sequelize, Optional } from 'sequelize';
import { User } from './User';

interface GroupAttributes {
    id: string;
    name: string;
    description?: string;
    createdBy: string;
    createdAt?: Date;
    updatedAt?: Date;
}

interface GroupCreationAttributes extends Optional<GroupAttributes, 'id'> { }

export class Group extends Model<GroupAttributes, GroupCreationAttributes> implements GroupAttributes {
    public id!: string;
    public name!: string;
    public description?: string;
    public createdBy!: string;

    public readonly createdAt!: Date;
    public readonly updatedAt!: Date;

    // Associations
    public creator?: User;
    public members?: User[];
}

export const initGroup = (sequelize: Sequelize) => {
    Group.init({
        id: {
            type: DataTypes.UUID,
            defaultValue: DataTypes.UUIDV4,
            primaryKey: true
        },
        name: {
            type: DataTypes.STRING,
            allowNull: false
        },
        description: {
            type: DataTypes.STRING
        },
        createdBy: {
            type: DataTypes.UUID,
            allowNull: false,
            references: {
                model: 'users',
                key: 'id'
            }
        }
    }, {
        sequelize,
        tableName: 'groups',
        timestamps: true
    });

    return Group;
};
