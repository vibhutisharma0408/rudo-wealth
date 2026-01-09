import { Model, DataTypes, Sequelize, Optional } from 'sequelize';
import { User } from './User';

interface ExpenseParticipantAttributes {
    id: string;
    expenseId: string;
    userId: string;
    amount: number;
    percentage?: number | null;
}

interface ExpenseParticipantCreationAttributes extends Optional<ExpenseParticipantAttributes, 'id' | 'percentage'> { }

export class ExpenseParticipant extends Model<ExpenseParticipantAttributes, ExpenseParticipantCreationAttributes> implements ExpenseParticipantAttributes {
    public id!: string;
    public expenseId!: string;
    public userId!: string;
    public amount!: number;
    public percentage?: number | null;

    // Associations
    public user?: User;
}

export const initExpenseParticipant = (sequelize: Sequelize) => {
    ExpenseParticipant.init({
        id: {
            type: DataTypes.UUID,
            defaultValue: DataTypes.UUIDV4,
            primaryKey: true
        },
        expenseId: {
            type: DataTypes.UUID,
            allowNull: false,
            references: {
                model: 'expenses',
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
        amount: {
            type: DataTypes.DECIMAL(10, 2),
            allowNull: false
        },
        percentage: {
            type: DataTypes.DECIMAL(5, 2),
            allowNull: true
        }
    }, {
        sequelize,
        tableName: 'expense_participants',
        timestamps: false
    });

    return ExpenseParticipant;
};
