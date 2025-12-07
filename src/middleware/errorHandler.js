/**
 * Global Error Handler Middleware
 */

const { HTTP_STATUS } = require('../config/constants');
const logger = require('../utils/logger');
const { formatError } = require('../utils/helpers');

/**
 * Global error handler middleware
 */
const errorHandler = (err, req, res, next) => {
  logger.error('Error:', err);

  // Mongoose validation error
  if (err.name === 'ValidationError') {
    const errors = Object.values(err.errors).map(e => e.message);
    return res.status(HTTP_STATUS.BAD_REQUEST).json(
      formatError('Validation error', { details: errors })
    );
  }

  // Mongoose duplicate key error
  if (err.code === 11000) {
    const field = Object.keys(err.keyPattern)[0];
    return res.status(HTTP_STATUS.CONFLICT).json(
      formatError(`${field} already exists`)
    );
  }

  // Mongoose cast error (invalid ObjectId)
  if (err.name === 'CastError') {
    return res.status(HTTP_STATUS.BAD_REQUEST).json(
      formatError('Invalid ID format')
    );
  }

  // Custom application error
  if (err.statusCode) {
    return res.status(err.statusCode).json(
      formatError(err.message, err.details || {})
    );
  }

  // Default error
  return res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json(
    formatError('Internal server error', {
      message: process.env.NODE_ENV === 'production' ? 'Something went wrong' : err.message
    })
  );
};

/**
 * 404 Not Found handler
 */
const notFound = (req, res, next) => {
  const error = new Error(`Not Found - ${req.originalUrl}`);
  error.statusCode = HTTP_STATUS.NOT_FOUND;
  next(error);
};

module.exports = {
  errorHandler,
  notFound
};

