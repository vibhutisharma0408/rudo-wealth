import { Request, Response, NextFunction } from 'express';
import { HTTP_STATUS } from '../config/constants';
import logger from '../utils/logger';
import { formatError } from '../utils/helpers';

/**
 * Global error handler middleware
 */
export const errorHandler = (err: any, req: Request, res: Response, next: NextFunction) => {
    logger.error('Error:', err);

    // Sequelize validation error
    if (err.name === 'SequelizeValidationError') {
        const errors = err.errors.map((e: any) => e.message);
        return res.status(HTTP_STATUS.BAD_REQUEST).json(
            formatError('Validation error', { details: errors })
        );
    }

    // Sequelize unique constraint error
    if (err.name === 'SequelizeUniqueConstraintError') {
        const fields = Object.keys(err.fields).join(', ');
        return res.status(HTTP_STATUS.CONFLICT).json(
            formatError(`${fields} already exists`)
        );
    }

    // Sequelize foreign key constraint error
    if (err.name === 'SequelizeForeignKeyConstraintError') {
        return res.status(HTTP_STATUS.BAD_REQUEST).json(
            formatError('Invalid reference ID')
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
export const notFound = (req: Request, res: Response, next: NextFunction) => {
    const error: any = new Error(`Not Found - ${req.originalUrl}`);
    error.statusCode = HTTP_STATUS.NOT_FOUND;
    next(error);
};
