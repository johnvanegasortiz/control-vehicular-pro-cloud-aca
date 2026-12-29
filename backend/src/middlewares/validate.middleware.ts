
import type {
    Request,
    Response,
    NextFunction,
    RequestHandler
} from 'express';

import { z } from 'zod';
import { AppError } from '../utils/AppError';

export function validateBody(
    schema: z.ZodType
): RequestHandler {

    return (
        req: Request,
        _res: Response,
        next: NextFunction
    ): void => {

        const result = schema.safeParse(req.body);

        if (!result.success) {

            const message = result.error.issues
                .map((issue) => {
                    const field = issue.path.join('.');

                    return field
                        ? `${field}: ${issue.message}`
                        : issue.message;
                })
                .join('; ');

            next(new AppError(message, 400));
            return;
        }

        req.body = result.data;

        next();
    };
}
