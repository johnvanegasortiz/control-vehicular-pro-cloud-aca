
import jwt from 'jsonwebtoken';

import { env } from '../config/env';
import { AppError } from '../utils/AppError';

export interface AuthTokenPayload {
    idUsuario: number;
}

export function generateToken(
    idUsuario: number
): string {

    if (
        !Number.isSafeInteger(idUsuario) ||
        idUsuario <= 0
    ) {
        throw new AppError('Identificador de usuario invalido', 400);
    }

    return jwt.sign(
        {},
        Buffer.from(env.jwt.secret, 'hex'),
        {
            algorithm: env.jwt.algorithm,
            expiresIn: env.jwt.expiresIn,
            issuer: env.jwt.issuer,
            audience: env.jwt.audience,
            subject: String(idUsuario)
        }
    );
}

export function verifyToken(
    token: string
): AuthTokenPayload {

    try {

        const decoded = jwt.verify(
            token,
            Buffer.from(env.jwt.secret, 'hex'),
            {
                algorithms: [env.jwt.algorithm],
                issuer: env.jwt.issuer,
                audience: env.jwt.audience
            }
        );

        if (
            typeof decoded === 'string' ||
            typeof decoded.sub !== 'string' ||
            !/^[1-9]\d*$/.test(decoded.sub) ||
            typeof decoded.exp !== 'number'
        ) {
            throw new Error('Contenido del token invalido');
        }

        const idUsuario = Number(decoded.sub);

        if (!Number.isSafeInteger(idUsuario)) {
            throw new Error('Identificador invalido');
        }

        return {
            idUsuario
        };

    } catch {

        throw new AppError(
            'Token invalido o expirado',
            401
        );
    }
}
