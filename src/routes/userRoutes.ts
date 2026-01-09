import express from 'express';
import userController from '../controllers/userController';
import { authenticate } from '../middleware/auth';
import { validateRequest } from '../middleware/validateRequest';
import { updateUserSchema } from '../middleware/validationSchemas';

const router = express.Router();

// All routes require authentication
router.use(authenticate);

router.get('/me', userController.getProfile.bind(userController));
router.get('/me/balances', userController.getBalances.bind(userController));
router.post('/me/fcm-token', validateRequest(updateUserSchema), userController.updateFCMToken.bind(userController));

export default router;
