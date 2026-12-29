
import dotenv from 'dotenv';

dotenv.config({ quiet: true });

function getRequiredEnv(name: string): string {
    const value = process.env[name];

    if (!value || value.trim() === '') {
        throw new Error(
            `Variable de entorno obligatoria no configurada: ${name}`
        );
    }

    return value;
}

function getPort(name: string): number {
    const value = Number(getRequiredEnv(name));

    if (!Number.isInteger(value) || value < 1 || value > 65535) {
        throw new Error(`Puerto invalido: ${name}`);
    }

    return value;
}

function getBoolean(name: string): boolean {
    const value = getRequiredEnv(name).toLowerCase();

    if (value !== 'true' && value !== 'false') {
        throw new Error(`Valor booleano invalido: ${name}`);
    }

    return value === 'true';
}

export const env = {
    nodeEnv: getRequiredEnv('NODE_ENV'),
    port: getPort('PORT'),

    database: {
        host: getRequiredEnv('DB_HOST'),
        port: getPort('DB_PORT'),
        name: getRequiredEnv('DB_NAME'),
        user: getRequiredEnv('DB_USER'),
        password: getRequiredEnv('DB_PASSWORD'),
        ssl: getBoolean('DB_SSL'),
        schema: getRequiredEnv('DB_SCHEMA')
    },

    corsOrigin: getRequiredEnv('CORS_ORIGIN')
};
