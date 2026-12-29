
import { pool } from '../config/database';

export interface UserRecord {
    id_usuario: number;
    nombre: string;
    correo: string;
    password_hash: string;
}

export async function findUserByEmail(
    correo: string
): Promise<UserRecord | null> {

    const query = `
    SELECT
      id_usuario,
      nombre,
      correo,
      password_hash
    FROM control_vehicular_aca.usuarios
    WHERE correo = $1
    LIMIT 1
  `;

    const result = await pool.query<UserRecord>(
        query,
        [correo]
    );

    return result.rows[0] ?? null;
}
