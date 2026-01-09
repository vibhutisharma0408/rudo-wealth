import express from 'express';
import settlementController from '../controllers/settlementController';
import { authenticate } from '../middleware/auth';
import { validateRequest } from '../middleware/validateRequest';
import { createSettlementSchema } from '../middleware/validationSchemas';

const router = express.Router();

// All routes require authentication
router.use(authenticate);

router.post('/', validateRequest(createSettlementSchema), settlementController.recordSettlement.bind(settlementController));
router.get('/', settlementController.getUserSettlements.bind(settlementController));
router.get('/group/:groupId', settlementController.getGroupSettlements.bind(settlementController));

export default router;
