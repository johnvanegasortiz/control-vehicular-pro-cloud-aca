
import { Pool } from 'pg';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { env } from './env';

const relativeCertificatePath = resolve(
    __dirname,
    '../../certs/prod-ca-2021.crt'
);

const certificatePath = existsSync(relativeCertificatePath)
    ? relativeCertificatePath
    : resolve(process.cwd(), 'certs/prod-ca-2021.crt');

const isServerless = Boolean(process.env.VERCEL);

export const pool = new Pool({
    host: env.database.host,
    port: env.database.port,
    database: env.database.name,
    user: env.database.user,
    password: env.database.password,

    ssl: env.database.ssl
        ? {
            ca: readFileSync(certificatePath, 'utf8'),
            rejectUnauthorized: true
        }
        : false,

    max: isServerless ? 2 : 5,
    idleTimeoutMillis: isServerless ? 10000 : 30000,
    connectionTimeoutMillis: 10000,
    allowExitOnIdle: isServerless
});

pool.on('error', () => {
    console.error(
        'Error inesperado en una conexion PostgreSQL inactiva.'
    );
});

export async function testConnection(): Promise<boolean> {
    const client = await pool.connect();

    try {
        await client.query('SELECT 1');
        return true;
    } finally {
        client.release();
    }
}
