/**
 * Group Routes
 */

const express = require('express');
const router = express.Router();
const groupController = require('../controllers/groupController');
const { authenticate } = require('../middleware/auth');

// All routes require authentication
router.use(authenticate);

router.post('/', groupController.createGroup.bind(groupController));
router.get('/', groupController.getUserGroups.bind(groupController));
router.get('/:groupId', groupController.getGroupDetails.bind(groupController));
router.get('/:groupId/members', groupController.getGroupMembers.bind(groupController));
router.post('/:groupId/members', groupController.addMember.bind(groupController));
router.delete('/:groupId/members/:memberId', groupController.removeMember.bind(groupController));

module.exports = router;

