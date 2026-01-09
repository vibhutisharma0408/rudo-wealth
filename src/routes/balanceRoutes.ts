import express from 'express';
import balanceController from '../controllers/balanceController';
import { authenticate } from '../middleware/auth';

const router = express.Router();

// All routes require authentication
router.use(authenticate);

router.get('/', balanceController.getUserBalances.bind(balanceController));
router.get('/group/:groupId', balanceController.getGroupBalances.bind(balanceController));
router.get('/simplify', balanceController.simplifyDebts.bind(balanceController));

export default router;
