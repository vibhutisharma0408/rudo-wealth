import { Request, Response, NextFunction } from 'express';
import { verifyIdToken } from '../config/firebase';
import { HTTP_STATUS, ERROR_MESSAGES } from '../config/constants';
import logger from '../utils/logger';

/**
 * Middleware to verify Firebase ID token
 */
export const authenticate = async (req: Request, res: Response, next: NextFunction) => {
    try {
        // Get token from Authorization header
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(HTTP_STATUS.UNAUTHORIZED).json({
                success: false,
                error: ERROR_MESSAGES.UNAUTHORIZED,
                message: 'No token provided. Please include a Bearer token in the Authorization header.'
            });
        }

        const idToken = authHeader.split('Bearer ')[1];

        if (!idToken) {
            return res.status(HTTP_STATUS.UNAUTHORIZED).json({
                success: false,
                error: ERROR_MESSAGES.UNAUTHORIZED,
                message: 'Invalid token format.'
            });
        }

        // Verify the token
        const decodedToken = await verifyIdToken(idToken);

        // Attach user info to request
        (req as any).user = {
            uid: decodedToken.uid,
            email: decodedToken.email,
            name: decodedToken.name || null
        };

        logger.debug(`Authenticated user: ${(req as any).user.uid}`);
        next();
    } catch (error: any) {
        logger.error('Authentication error:', error);

        if (error.code === 'auth/id-token-expired') {
            return res.status(HTTP_STATUS.UNAUTHORIZED).json({
                success: false,
                error: ERROR_MESSAGES.UNAUTHORIZED,
                message: 'Token has expired. Please login again.'
            });
        }

        if (error.code === 'auth/id-token-revoked' || error.code === 'auth/argument-error') {
            return res.status(HTTP_STATUS.UNAUTHORIZED).json({
                success: false,
                error: ERROR_MESSAGES.UNAUTHORIZED,
                message: 'Invalid token. Please login again.'
            });
        }

        return res.status(HTTP_STATUS.UNAUTHORIZED).json({
            success: false,
            error: ERROR_MESSAGES.UNAUTHORIZED,
            message: 'Authentication failed.'
        });
    }
};
