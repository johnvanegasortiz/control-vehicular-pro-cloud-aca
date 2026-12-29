
import type {
    Request,
    Response,
    NextFunction
} from 'express';

import { verifyToken } from '../services/token.service';
import { AppError } from '../utils/AppError';

export function authenticate(
    req: Request,
    res: Response,
    next: NextFunction
): void {

    res.setHeader('Cache-Control', 'no-store');

    try {

        const authorization = req.headers.authorization;

        if (!authorization) {
            throw new AppError(
                'Token de autenticacion requerido',
                401
            );
        }

        const match = /^Bearer ([^\s]+)$/i.exec(
            authorization
        );

        if (!match) {
            throw new AppError(
                'Formato de autenticacion invalido',
                401
            );
        }

        const token = match[1];

        const usuario = verifyToken(token);

        res.locals.usuario = usuario;

        next();

    } catch (error) {

        next(error);

    }
}
