import { Model, DataTypes, Sequelize, Optional } from 'sequelize';
import { User } from './User';
import { Group } from './Group';

interface BalanceAttributes {
    id: string;
    fromUser: string;
    toUser: string;
    amount: number;
    groupId?: string | null;
    updatedAt?: Date;
}

interface BalanceCreationAttributes extends Optional<BalanceAttributes, 'id' | 'amount' | 'groupId'> { }

export class Balance extends Model<BalanceAttributes, BalanceCreationAttributes> implements BalanceAttributes {
    public id!: string;
    public fromUser!: string;
    public toUser!: string;
    public amount!: number;
    public groupId?: string | null;

    public readonly updatedAt!: Date;

    // Associations
    public from?: User;
    public to?: User;
    public group?: Group;
}

export const initBalance = (sequelize: Sequelize) => {
    Balance.init({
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
            allowNull: false,
            defaultValue: 0
        },
        groupId: {
            type: DataTypes.UUID,
            allowNull: true,
            references: {
                model: 'groups',
                key: 'id'
            }
        }
    }, {
        sequelize,
        tableName: 'balances',
        timestamps: true,
        createdAt: false,
        indexes: [
            {
                unique: true,
                fields: ['fromUser', 'toUser', 'groupId']
            }
        ]
    });

    return Balance;
};
