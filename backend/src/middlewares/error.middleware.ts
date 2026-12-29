
import type { Request, Response, NextFunction } from 'express';
import { AppError } from '../utils/AppError';

export function errorHandler(
    error: unknown,
    _req: Request,
    res: Response,
    next: NextFunction
): void {

    if (res.headersSent) {
        next(error);
        return;
    }

    if (
        error instanceof AppError &&
        Number.isInteger(error.statusCode) &&
        error.statusCode >= 400 &&
        error.statusCode < 500
    ) {
        res.status(error.statusCode).json({
            success: false,
            message: error.message
        });

        return;
    }

    if (
        error instanceof SyntaxError &&
        'status' in error &&
        error.status === 400
    ) {
        res.status(400).json({
            success: false,
            message: 'Formato JSON invalido'
        });

        return;
    }

    console.error('Error interno de la API.');

    res.status(500).json({
        success: false,
        message: 'Error interno del servidor'
    });
}
