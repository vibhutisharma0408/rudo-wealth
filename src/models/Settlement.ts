import { Model, DataTypes, Sequelize, Optional } from 'sequelize';
import { User } from './User';
import { Group } from './Group';

interface SettlementAttributes {
    id: string;
    fromUser: string;
    toUser: string;
    amount: number;
    groupId?: string | null;
    description?: string;
    createdBy: string;
    createdAt?: Date;
}

interface SettlementCreationAttributes extends Optional<SettlementAttributes, 'id' | 'groupId' | 'description'> { }

export class Settlement extends Model<SettlementAttributes, SettlementCreationAttributes> implements SettlementAttributes {
    public id!: string;
    public fromUser!: string;
    public toUser!: string;
    public amount!: number;
    public groupId?: string | null;
    public description?: string;
    public createdBy!: string;

    public readonly createdAt!: Date;

    // Associations
    public from?: User;
    public to?: User;
    public group?: Group;
    public creator?: User;
}

export const initSettlement = (sequelize: Sequelize) => {
    Settlement.init({
        id: {
            type: DataTypes.UUID,
            defaultValue: DataTypes.UUIDV4,
            primaryKey: true
        },
        fromUser: {
            type: DataTypes.UUID,
            allowNull: false,
            references: {
                model: 'users',
                key: 'id'
            }
        },
        toUser: {
            type: DataTypes.UUID,
            allowNull: false,
            references: {
                model: 'users',
                key: 'id'
            }
        },
        amount: {
            type: DataTypes.DECIMAL(10, 2),
            allowNull: false
        },
        groupId: {
            type: DataTypes.UUID,
            allowNull: true,
            references: {
                model: 'groups',
                key: 'id'
            }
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
        tableName: 'settlements',
        timestamps: true,
        updatedAt: false
    });

    return Settlement;
};
