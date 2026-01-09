import { sequelize } from '../config/database';

import { initUser, User } from './User';
import { initGroup, Group } from './Group';
import { initGroupMember, GroupMember } from './GroupMember';
import { initExpense, Expense } from './Expense';
import { initExpenseParticipant, ExpenseParticipant } from './ExpenseParticipant';
import { initBalance, Balance } from './Balance';
import { initSettlement, Settlement } from './Settlement';

// Initialize models
initUser(sequelize);
initGroup(sequelize);
initGroupMember(sequelize);
initExpense(sequelize);
initExpenseParticipant(sequelize);
initBalance(sequelize);
initSettlement(sequelize);

// Associations

// User - Group (Many-to-Many via GroupMember)
User.belongsToMany(Group, { through: GroupMember, foreignKey: 'userId', as: 'groups' });
Group.belongsToMany(User, { through: GroupMember, foreignKey: 'groupId', as: 'members' });

// Group - CreatedBy
Group.belongsTo(User, { as: 'creator', foreignKey: 'createdBy' });
User.hasMany(Group, { as: 'createdGroups', foreignKey: 'createdBy' });

// Expense - User (PaidBy)
Expense.belongsTo(User, { as: 'payer', foreignKey: 'paidBy' });
User.hasMany(Expense, { as: 'paidExpenses', foreignKey: 'paidBy' });

// Expense - User (CreatedBy)
Expense.belongsTo(User, { as: 'creator', foreignKey: 'createdBy' });
User.hasMany(Expense, { as: 'createdExpenses', foreignKey: 'createdBy' });

// Expense - Group
Expense.belongsTo(Group, { foreignKey: 'groupId', as: 'group' });
Group.hasMany(Expense, { foreignKey: 'groupId', as: 'expenses' });

// Expense - Participants (One-to-Many)
Expense.hasMany(ExpenseParticipant, { foreignKey: 'expenseId', as: 'participants' });
ExpenseParticipant.belongsTo(Expense, { foreignKey: 'expenseId' });
ExpenseParticipant.belongsTo(User, { foreignKey: 'userId', as: 'user' });

// Balance
Balance.belongsTo(User, { as: 'from', foreignKey: 'fromUser' });
Balance.belongsTo(User, { as: 'to', foreignKey: 'toUser' });
Balance.belongsTo(Group, { foreignKey: 'groupId' });

// Settlement
Settlement.belongsTo(User, { as: 'from', foreignKey: 'fromUser' });
Settlement.belongsTo(User, { as: 'to', foreignKey: 'toUser' });
Settlement.belongsTo(Group, { foreignKey: 'groupId' });
Settlement.belongsTo(User, { as: 'creator', foreignKey: 'createdBy' });

export {
    sequelize,
    User,
    Group,
    GroupMember,
    Expense,
    ExpenseParticipant,
    Balance,
    Settlement
};
