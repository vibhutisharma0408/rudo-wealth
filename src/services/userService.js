/**
 * User Service
 * Business logic for user operations
 */

const userRepository = require('../repositories/userRepository');
const balanceRepository = require('../repositories/balanceRepository');

class UserService {
  /**
   * Get or create user from Firebase token
   */
  async getOrCreateUser(firebaseUID, userData) {
    return await userRepository.findOrCreateByFirebaseUID(firebaseUID, userData);
  }

  /**
   * Get user profile
   */
  async getUserProfile(userId) {
    const user = await userRepository.findById(userId);
    if (!user) {
      throw new Error('User not found');
    }
    return user;
  }

  /**
   * Update FCM token
   */
  async updateFCMToken(userId, fcmToken) {
    return await userRepository.updateFCMToken(userId, fcmToken);
  }

  /**
   * Get user balances (who owes them and whom they owe)
   */
  async getUserBalances(userId, groupId = null) {
    const balances = await balanceRepository.getUserBalances(userId, groupId);
    
    // Calculate net balance
    const totalOwed = balances.owed.reduce((sum, item) => sum + item.amount, 0);
    const totalOwes = balances.owes.reduce((sum, item) => sum + item.amount, 0);
    const netBalance = totalOwed - totalOwes;

    return {
      ...balances,
      netBalance
    };
  }
}

module.exports = new UserService();

