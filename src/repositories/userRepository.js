/**
 * User Repository
 * Data access layer for User operations
 */

const User = require('../models/User');

class UserRepository {
  /**
   * Find or create user by Firebase UID
   */
  async findOrCreateByFirebaseUID(firebaseUID, userData) {
    let user = await User.findOne({ firebaseUID });
    
    if (!user) {
      user = await User.create({
        firebaseUID,
        email: userData.email,
        name: userData.name || null
      });
    } else {
      // Update user info if it exists
      if (userData.email && user.email !== userData.email) {
        user.email = userData.email;
      }
      if (userData.name && user.name !== userData.name) {
        user.name = userData.name;
      }
      await user.save();
    }
    
    return user;
  }

  /**
   * Find user by Firebase UID
   */
  async findByFirebaseUID(firebaseUID) {
    return await User.findOne({ firebaseUID });
  }

  /**
   * Find user by ID
   */
  async findById(userId) {
    return await User.findById(userId);
  }

  /**
   * Update FCM token
   */
  async updateFCMToken(userId, fcmToken) {
    return await User.findByIdAndUpdate(
      userId,
      { fcmToken },
      { new: true }
    );
  }

  /**
   * Find multiple users by IDs
   */
  async findByIds(userIds) {
    return await User.find({ _id: { $in: userIds } });
  }
}

module.exports = new UserRepository();

