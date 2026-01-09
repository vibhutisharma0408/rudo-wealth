import { z } from 'zod';
import { SPLIT_TYPES } from '../config/constants';

// User Schemas
export const updateUserSchema = z.object({
    body: z.object({
        fcmToken: z.string().min(1, 'FCM Token is required'),
    }),
});

// Group Schemas
export const createGroupSchema = z.object({
    body: z.object({
        name: z.string().min(1, 'Group name is required').max(100, 'Group name is too long'),
        description: z.string().optional(),
    }),
});

export const addMemberSchema = z.object({
    body: z.object({
        memberId: z.string().uuid('Invalid Member ID format'),
    }),
});

// Expense Schemas
const participantSchema = z.object({
    userId: z.string().uuid('Invalid User ID'),
    amount: z.number().min(0, 'Amount must be positive'),
    percentage: z.number().min(0).max(100).optional(),
});

export const createExpenseSchema = z.object({
    body: z.object({
        description: z.string().min(1, 'Description is required'),
        amount: z.number().positive('Amount must be greater than 0'),
        paidBy: z.string().uuid('Invalid Payer ID'),
        splitType: z.enum([SPLIT_TYPES.EQUAL, SPLIT_TYPES.EXACT, SPLIT_TYPES.PERCENT]),
        participants: z.array(participantSchema).min(1, 'At least one participant is required'),
        groupId: z.string().uuid('Invalid Group ID').optional().nullable(),
    }),
});

export const updateExpenseSchema = z.object({
    body: z.object({
        description: z.string().optional(),
        amount: z.number().positive().optional(),
        paidBy: z.string().uuid().optional(),
        splitType: z.enum([SPLIT_TYPES.EQUAL, SPLIT_TYPES.EXACT, SPLIT_TYPES.PERCENT]).optional(),
        participants: z.array(participantSchema).optional(),
        groupId: z.string().uuid().optional().nullable(),
    }),
});

// Settlement Schemas
export const createSettlementSchema = z.object({
    body: z.object({
        fromUser: z.string().uuid('Invalid From User ID'),
        toUser: z.string().uuid('Invalid To User ID'),
        amount: z.number().positive('Amount must be greater than 0'),
        groupId: z.string().uuid('Invalid Group ID').optional().nullable(),
        description: z.string().optional(),
    }),
});
