/**
 * Firebase Admin SDK Configuration
 */

const admin = require('firebase-admin');
const logger = require('../utils/logger');

let firebaseInitialized = false;

const initializeFirebase = () => {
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
const verifyIdToken = async (idToken) => {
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
const sendFCMNotification = async (token, notification) => {
  try {
    if (!firebaseInitialized) {
      initializeFirebase();
    }

    if (!process.env.FCM_SERVER_KEY) {
      logger.warn('FCM_SERVER_KEY not configured. Skipping notification.');
      return null;
    }

    const message = {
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

module.exports = {
  initializeFirebase,
  verifyIdToken,
  sendFCMNotification,
  admin: firebaseInitialized ? admin : null
};

