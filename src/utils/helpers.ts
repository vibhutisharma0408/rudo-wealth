/**
 * Helper Utility Functions
 */

/**
 * Calculate equal split amounts
 * @param {number} totalAmount - Total expense amount
 * @param {number} participantCount - Number of participants
 * @returns {number} Amount per participant
 */
export const calculateEqualSplit = (totalAmount: number, participantCount: number): number => {
    if (participantCount === 0) return 0;
    return Math.round((totalAmount / participantCount) * 100) / 100; // Round to 2 decimal places
};

/**
 * Validate exact split amounts sum to total
 * @param {number} totalAmount - Total expense amount
 * @param {Array<number>} exactAmounts - Array of exact amounts
 * @returns {boolean} Whether amounts are valid
 */
export const validateExactSplit = (totalAmount: number, exactAmounts: number[]): boolean => {
    const sum = exactAmounts.reduce((acc, amount) => acc + amount, 0);
    return Math.abs(sum - totalAmount) < 0.01; // Allow small floating point differences
};

/**
 * Validate percent split amounts sum to 100
 * @param {Array<number>} percentages - Array of percentages
 * @returns {boolean} Whether percentages are valid
 */
export const validatePercentSplit = (percentages: number[]): boolean => {
    const sum = percentages.reduce((acc, percent) => acc + percent, 0);
    return Math.abs(sum - 100) < 0.01; // Allow small floating point differences
};

/**
 * Calculate amounts from percentages
 * @param {number} totalAmount - Total expense amount
 * @param {Array<number>} percentages - Array of percentages
 * @returns {Array<number>} Calculated amounts
 */
export const calculatePercentSplit = (totalAmount: number, percentages: number[]): number[] => {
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
export const formatError = (message: string, details: any = {}): any => {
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
export const formatSuccess = (data: any, message: string = 'Success'): any => {
    return {
        success: true,
        message,
        data
    };
};
