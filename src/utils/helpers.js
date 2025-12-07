/**
 * Helper Utility Functions
 */

/**
 * Calculate equal split amounts
 * @param {number} totalAmount - Total expense amount
 * @param {number} participantCount - Number of participants
 * @returns {number} Amount per participant
 */
const calculateEqualSplit = (totalAmount, participantCount) => {
  if (participantCount === 0) return 0;
  return Math.round((totalAmount / participantCount) * 100) / 100; // Round to 2 decimal places
};

/**
 * Validate exact split amounts sum to total
 * @param {number} totalAmount - Total expense amount
 * @param {Array<number>} exactAmounts - Array of exact amounts
 * @returns {boolean} Whether amounts are valid
 */
const validateExactSplit = (totalAmount, exactAmounts) => {
  const sum = exactAmounts.reduce((acc, amount) => acc + amount, 0);
  return Math.abs(sum - totalAmount) < 0.01; // Allow small floating point differences
};

/**
 * Validate percent split amounts sum to 100
 * @param {Array<number>} percentages - Array of percentages
 * @returns {boolean} Whether percentages are valid
 */
const validatePercentSplit = (percentages) => {
  const sum = percentages.reduce((acc, percent) => acc + percent, 0);
  return Math.abs(sum - 100) < 0.01; // Allow small floating point differences
};

/**
 * Calculate amounts from percentages
 * @param {number} totalAmount - Total expense amount
 * @param {Array<number>} percentages - Array of percentages
 * @returns {Array<number>} Calculated amounts
 */
const calculatePercentSplit = (totalAmount, percentages) => {
  return percentages.map(percent => {
    return Math.round((totalAmount * percent / 100) * 100) / 100;
  });
};

/**
 * Format error response
 * @param {string} message - Error message
 * @param {Object} details - Additional error details
 * @returns {Object} Formatted error object
 */
const formatError = (message, details = {}) => {
  return {
    success: false,
    error: message,
    ...details
  };
};

/**
 * Format success response
 * @param {Object} data - Response data
 * @param {string} message - Success message
 * @returns {Object} Formatted success object
 */
const formatSuccess = (data, message = 'Success') => {
  return {
    success: true,
    message,
    data
  };
};

module.exports = {
  calculateEqualSplit,
  validateExactSplit,
  validatePercentSplit,
  calculatePercentSplit,
  formatError,
  formatSuccess
};

