
import { randomBytes } from 'node:crypto';

import { findUserByEmail } from '../repositories/user.repository';
import { hashPassword, verifyPassword } from './password.service';
import { generateToken } from './token.service';
import { AppError } from '../utils/AppError';
import { env } from '../config/env';

import type { LoginInput } from '../schemas/auth.schema';

export interface LoginResult {
    token: string;
    tokenType: 'Bearer';
    expiresIn: number;
    usuario: {
        idUsuario: number;
        nombre: string;
        correo: string;
    };
}

let dummyHashPromise: Promise<string> | undefined;

function getDummyHash(): Promise<string> {
    dummyHashPromise ??= hashPassword(
        randomBytes(32).toString('hex')
    );

    return dummyHashPromise;
}

export async function login(
    input: LoginInput
): Promise<LoginResult> {

    const dummyHash = await getDummyHash();

    const usuario = await findUserByEmail(
        input.correo
    );

    const passwordValida = await verifyPassword(
        input.password,
        usuario?.password_hash ?? dummyHash
    );

    if (!usuario || !passwordValida) {
        throw new AppError(
            'Credenciales invalidas',
            401
        );
    }

    const token = generateToken(
        usuario.id_usuario
    );

    return {
        token,
        tokenType: 'Bearer',
        expiresIn: env.jwt.expiresIn,
        usuario: {
            idUsuario: usuario.id_usuario,
            nombre: usuario.nombre,
            correo: usuario.correo
        }
    };
}
