
import { Pool } from 'pg';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { env } from './env';

const certificatePath = resolve(
    __dirname,
    '../../certs/prod-ca-2021.crt'
);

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

    max: 5,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 10000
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
