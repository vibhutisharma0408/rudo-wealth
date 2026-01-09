import express from 'express';
import groupController from '../controllers/groupController';
import { authenticate } from '../middleware/auth';
import { validateRequest } from '../middleware/validateRequest';
import { createGroupSchema, addMemberSchema } from '../middleware/validationSchemas';

const router = express.Router();

// All routes require authentication
router.use(authenticate);

router.post('/', validateRequest(createGroupSchema), groupController.createGroup.bind(groupController));
router.get('/', groupController.getUserGroups.bind(groupController));
router.get('/:groupId', groupController.getGroupDetails.bind(groupController));
router.get('/:groupId/members', groupController.getGroupMembers.bind(groupController));
router.post('/:groupId/members', validateRequest(addMemberSchema), groupController.addMember.bind(groupController));
router.delete('/:groupId/members/:memberId', groupController.removeMember.bind(groupController));

export default router;
