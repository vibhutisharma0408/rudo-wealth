/**
 * User Routes
 */

const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const { authenticate } = require('../middleware/auth');

// All routes require authentication
router.use(authenticate);

router.get('/me', userController.getProfile.bind(userController));
router.get('/me/balances', userController.getBalances.bind(userController));
router.post('/me/fcm-token', userController.updateFCMToken.bind(userController));

module.exports = router;

