import { User } from '../models';

class UserRepository {
    /**
     * Find or create user by Firebase UID
     */
    async findOrCreateByFirebaseUID(firebaseUID: string, userData: { email: string; name?: string }): Promise<User> {
        let user = await User.findOne({ where: { firebaseUID } });

        if (!user) {
            user = await User.create({
                firebaseUID,
                email: userData.email,
                name: userData.name
            });
        } else {
            // Update user info if it exists
            let changed = false;
            if (userData.email && user.email !== userData.email) {
                user.email = userData.email;
                changed = true;
            }
            if (userData.name && user.name !== userData.name) {
                user.name = userData.name;
                changed = true;
            }
            if (changed) {
                await user.save();
            }
        }

        return user;
    }

    /**
     * Find user by Firebase UID
     */
    async findByFirebaseUID(firebaseUID: string): Promise<User | null> {
        return await User.findOne({ where: { firebaseUID } });
    }

    /**
     * Find user by ID
     */
    async findById(userId: string): Promise<User | null> {
        return await User.findByPk(userId);
    }

    /**
     * Update FCM token
     */
    async updateFCMToken(userId: string, fcmToken: string): Promise<User | null> {
        const user = await User.findByPk(userId);
        if (user) {
            user.fcmToken = fcmToken;
            await user.save();
        }
        return user;
    }

    /**
     * Find multiple users by IDs
     */
    async findByIds(userIds: string[]): Promise<User[]> {
        return await User.findAll({
            where: {
                id: userIds
            }
        });
    }
}

export default new UserRepository();
