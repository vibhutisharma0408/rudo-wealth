import { Model, DataTypes, Sequelize, Optional } from 'sequelize';
import { SPLIT_TYPES, SplitType } from '../config/constants';
import { User } from './User';
import { Group } from './Group';
import { ExpenseParticipant } from './ExpenseParticipant';

interface ExpenseAttributes {
    id: string;
    description: string;
    amount: number;
    paidBy: string;
    splitType: SplitType;
    groupId?: string | null;
    createdBy: string;
    createdAt?: Date;
    updatedAt?: Date;
}

interface ExpenseCreationAttributes extends Optional<ExpenseAttributes, 'id' | 'groupId'> { }

export class Expense extends Model<ExpenseAttributes, ExpenseCreationAttributes> implements ExpenseAttributes {
    public id!: string;
    public description!: string;
    public amount!: number;
    public paidBy!: string;
    public splitType!: SplitType;
    public groupId?: string | null;
    public createdBy!: string;

    public readonly createdAt!: Date;
    public readonly updatedAt!: Date;

    // Associations
    public payer?: User;
    public creator?: User;
    public group?: Group;
    public participants?: ExpenseParticipant[];
}

export const initExpense = (sequelize: Sequelize) => {
    Expense.init({
        id: {
            type: DataTypes.UUID,
            defaultValue: DataTypes.UUIDV4,
            primaryKey: true
        },
        description: {
            type: DataTypes.STRING,
            allowNull: false
        },
        amount: {
            type: DataTypes.DECIMAL(10, 2),
            allowNull: false
        },
        paidBy: {
            type: DataTypes.UUID,
            allowNull: false,
            references: {
                model: 'users',
                key: 'id'
            }
        },
        splitType: {
            type: DataTypes.ENUM(...Object.values(SPLIT_TYPES)),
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
        tableName: 'expenses',
        timestamps: true
    });

    return Expense;
};
