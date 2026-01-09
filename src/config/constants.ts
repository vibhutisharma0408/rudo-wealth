/**
 * Application Constants
 */

export const SPLIT_TYPES = {
    EQUAL: 'EQUAL',
    EXACT: 'EXACT',
    PERCENT: 'PERCENT'
} as const;

export type SplitType = typeof SPLIT_TYPES[keyof typeof SPLIT_TYPES];

export const GROUP_ROLES = {
    ADMIN: 'admin',
    MEMBER: 'member'
} as const;

export type GroupRole = typeof GROUP_ROLES[keyof typeof GROUP_ROLES];

export const HTTP_STATUS = {
    OK: 200,
    CREATED: 201,
    BAD_REQUEST: 400,
    UNAUTHORIZED: 401,
    FORBIDDEN: 403,
    NOT_FOUND: 404,
    CONFLICT: 409,
    INTERNAL_SERVER_ERROR: 500
} as const;

export const ERROR_MESSAGES = {
    UNAUTHORIZED: 'Unauthorized. Please provide a valid Firebase token.',
    FORBIDDEN: 'Forbidden. You do not have permission to perform this action.',
    NOT_FOUND: 'Resource not found.',
    VALIDATION_ERROR: 'Validation error.',
    INTERNAL_ERROR: 'Internal server error.'
} as const;

export const NOTIFICATION_TYPES = {
    GROUP_ADDED: 'GROUP_ADDED',
    EXPENSE_CREATED: 'EXPENSE_CREATED',
    SETTLEMENT_RECORDED: 'SETTLEMENT_RECORDED',
    DEBT_SIMPLIFIED: 'DEBT_SIMPLIFIED'
} as const;
