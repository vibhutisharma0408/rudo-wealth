/**
 * Settlement Routes
 */

const express = require('express');
const router = express.Router();
const settlementController = require('../controllers/settlementController');
const { authenticate } = require('../middleware/auth');

// All routes require authentication
router.use(authenticate);

router.post('/', settlementController.recordSettlement.bind(settlementController));
router.get('/', settlementController.getUserSettlements.bind(settlementController));
router.get('/group/:groupId', settlementController.getGroupSettlements.bind(settlementController));

module.exports = router;

