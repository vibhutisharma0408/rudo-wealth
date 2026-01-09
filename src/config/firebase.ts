import * as admin from 'firebase-admin';
import logger from '../utils/logger';

let firebaseInitialized = false;

export const initializeFirebase = (): typeof admin => {
    if (firebaseInitialized) {
        return admin;
    }

    try {
        // Check if service account path is provided
        if (process.env.FIREBASE_SERVICE_ACCOUNT_PATH) {
            const serviceAccount = require(process.env.FIREBASE_SERVICE_ACCOUNT_PATH);
            admin.initializeApp({
                credential: admin.credential.cert(serviceAccount)
            });
        } else if (process.env.FIREBASE_PRIVATE_KEY && process.env.FIREBASE_CLIENT_EMAIL) {
            // Initialize with environment variables
            admin.initializeApp({
                credential: admin.credential.cert({
                    projectId: process.env.FIREBASE_PROJECT_ID,
                    privateKey: process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n'),
                    clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
                })
            });
        } else {
            // Try default credentials (for local development with Firebase CLI)
            admin.initializeApp({
                credential: admin.credential.applicationDefault()
            });
        }

        firebaseInitialized = true;
        logger.info('Firebase Admin SDK initialized successfully');
        return admin;
    } catch (error) {
        logger.error('Error initializing Firebase Admin SDK:', error);
        throw new Error('Failed to initialize Firebase Admin SDK');
    }
};

/**
 * Verify Firebase ID Token
 * @param {string} idToken - Firebase ID token
 * @returns {Promise<Object>} Decoded token with user info
 */
export const verifyIdToken = async (idToken: string): Promise<admin.auth.DecodedIdToken> => {
    try {
        if (!firebaseInitialized) {
            initializeFirebase();
        }

        const decodedToken = await admin.auth().verifyIdToken(idToken);
        return decodedToken;
    } catch (error) {
        logger.error('Error verifying Firebase token:', error);
        throw error;
    }
};

/**
 * Send FCM notification
 * @param {string} token - FCM token
 * @param {Object} notification - Notification payload
 * @returns {Promise<string>} Message ID
 */
export const sendFCMNotification = async (token: string, notification: { title: string; body: string; data?: Record<string, string> }): Promise<string | null> => {
    try {
        if (!firebaseInitialized) {
            initializeFirebase();
        }

        // Note: FCM_SERVER_KEY is not strictly required if using Admin SDK with service account, 
        // but the original code checked for it. Admin SDK handles messaging directly.
        // However, if the user intends to use legacy HTTP protocol, they might need it.
        // Assuming standard Admin SDK usage here.

        const message: admin.messaging.Message = {
            token: token,
            notification: {
                title: notification.title,
                body: notification.body,
            },
            data: notification.data || {},
        };

        const response = await admin.messaging().send(message);
        logger.info('FCM notification sent successfully:', response);
        return response;
    } catch (error) {
        logger.error('Error sending FCM notification:', error);
        throw error;
    }
};

export { admin };
