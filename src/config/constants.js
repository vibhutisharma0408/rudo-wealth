/**
 * Application Constants
 */

module.exports = {
  // Expense Split Types
  SPLIT_TYPES: {
    EQUAL: 'EQUAL',
    EXACT: 'EXACT',
    PERCENT: 'PERCENT'
  },

  // User Roles in Groups
  GROUP_ROLES: {
    ADMIN: 'admin',
    MEMBER: 'member'
  },

  // HTTP Status Codes
  HTTP_STATUS: {
    OK: 200,
    CREATED: 201,
    BAD_REQUEST: 400,
    UNAUTHORIZED: 401,
    FORBIDDEN: 403,
    NOT_FOUND: 404,
    CONFLICT: 409,
    INTERNAL_SERVER_ERROR: 500
  },

  // Error Messages
  ERROR_MESSAGES: {
    UNAUTHORIZED: 'Unauthorized. Please provide a valid Firebase token.',
    FORBIDDEN: 'Forbidden. You do not have permission to perform this action.',
    NOT_FOUND: 'Resource not found.',
    VALIDATION_ERROR: 'Validation error.',
    INTERNAL_ERROR: 'Internal server error.'
  },

  // Notification Types
  NOTIFICATION_TYPES: {
    GROUP_ADDED: 'GROUP_ADDED',
    EXPENSE_CREATED: 'EXPENSE_CREATED',
    SETTLEMENT_RECORDED: 'SETTLEMENT_RECORDED',
    DEBT_SIMPLIFIED: 'DEBT_SIMPLIFIED'
  }
};

