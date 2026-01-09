import userRepository from '../repositories/userRepository';
import balanceRepository from '../repositories/balanceRepository';
import { User } from '../models';

class UserService {
    /**
     * Get or create user from Firebase token
     */
    async getOrCreateUser(firebaseUID: string, userData: { email: string; name?: string }): Promise<User> {
        return await userRepository.findOrCreateByFirebaseUID(firebaseUID, userData);
    }

    /**
     * Get user profile
     */
    async getUserProfile(userId: string): Promise<User> {
        const user = await userRepository.findById(userId);
        if (!user) {
            throw new Error('User not found');
        }
        return user;
    }

    /**
     * Update FCM token
     */
    async updateFCMToken(userId: string, fcmToken: string): Promise<User | null> {
        return await userRepository.updateFCMToken(userId, fcmToken);
    }

    /**
     * Get user balances (who owes them and whom they owe)
     */
    async getUserBalances(userId: string, groupId: string | null = null): Promise<any> {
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

export default new UserService();
