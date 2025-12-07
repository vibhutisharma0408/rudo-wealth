/**
 * Balance Routes
 */

const express = require('express');
const router = express.Router();
const balanceController = require('../controllers/balanceController');
const { authenticate } = require('../middleware/auth');

// All routes require authentication
router.use(authenticate);

router.get('/', balanceController.getUserBalances.bind(balanceController));
router.get('/group/:groupId', balanceController.getGroupBalances.bind(balanceController));
router.get('/simplify', balanceController.simplifyDebts.bind(balanceController));

module.exports = router;

