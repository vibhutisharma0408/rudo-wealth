import { Request, Response, NextFunction } from 'express';
import { ZodSchema, ZodError } from 'zod';
import { HTTP_STATUS } from '../config/constants';
import { formatError } from '../utils/helpers';

export const validateRequest = (schema: ZodSchema) => {
    return async (req: Request, res: Response, next: NextFunction) => {
        try {
            await schema.parseAsync({
                body: req.body,
                query: req.query,
                params: req.params,
            });
            next();
        } catch (error) {
            if (error instanceof ZodError) {
                const zodError = error as ZodError;
                const errors = (zodError as any).errors.map((e: any) => ({
                    field: e.path.join('.'),
                    message: e.message,
                }));
                return res.status(HTTP_STATUS.BAD_REQUEST).json(
                    formatError('Validation Error', { details: errors })
                );
            }
            next(error);
        }
    };
};
