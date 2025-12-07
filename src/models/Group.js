/**
 * Group Model
 * Stores group information and members
 */

const mongoose = require('mongoose');

const memberSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  role: {
    type: String,
    enum: ['admin', 'member'],
    default: 'member'
  },
  joinedAt: {
    type: Date,
    default: Date.now
  }
}, { _id: false });

const groupSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    trim: true
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  members: [memberSchema],
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Indexes for faster queries
groupSchema.index({ createdBy: 1 });
groupSchema.index({ 'members.userId': 1 });

// Ensure creator is always an admin
groupSchema.pre('save', function(next) {
  const creatorMember = this.members.find(
    m => m.userId.toString() === this.createdBy.toString()
  );
  if (creatorMember) {
    creatorMember.role = 'admin';
  }
  next();
});

module.exports = mongoose.model('Group', groupSchema);

