/**
 * Balance Model
 * Tracks balances between users (who owes whom)
 */

const mongoose = require('mongoose');

const balanceSchema = new mongoose.Schema({
  fromUser: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  toUser: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  amount: {
    type: Number,
    required: true,
    default: 0
  },
  groupId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Group',
    default: null
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: false
});

// Compound index to ensure unique balance per user pair per group
// This compound index can also be used for queries on fromUser (leftmost prefix)
balanceSchema.index({ fromUser: 1, toUser: 1, groupId: 1 }, { unique: true });

// Indexes for faster queries
// Note: fromUser is covered by the compound index above, so we don't need a separate index
balanceSchema.index({ toUser: 1 });
balanceSchema.index({ groupId: 1 });

module.exports = mongoose.model('Balance', balanceSchema);

