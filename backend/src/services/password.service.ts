
import bcrypt from 'bcryptjs';
import { AppError } from '../utils/AppError';

const SALT_ROUNDS = 12;

export async function hashPassword(
    password: string
): Promise<string> {

    if (
        password.length < 8 ||
        bcrypt.truncates(password)
    ) {
        throw new AppError(
            'La contrasena debe tener al menos 8 caracteres y no superar 72 bytes',
            400
        );
    }

    return bcrypt.hash(password, SALT_ROUNDS);
}

export async function verifyPassword(
    password: string,
    passwordHash: string
): Promise<boolean> {

    if (
        password.length === 0 ||
        bcrypt.truncates(password)
    ) {
        return false;
    }

    return bcrypt.compare(password, passwordHash);
}
