
import { pool } from '../config/database';

import type {
    Maintenance,
    CreateMaintenanceInput,
    UpdateMaintenanceInput
} from '../models/maintenance.model';

const MAINTENANCE_COLUMNS = `
    id_mantenimiento,
    id_vehiculo,
    tipo,
    descripcion,
    TO_CHAR(fecha, 'YYYY-MM-DD') AS fecha,
    kilometraje,
    costo::text AS costo,
    estado,
    fecha_creacion
`;

export async function findAllMaintenances(): Promise<Maintenance[]> {

    const result = await pool.query<Maintenance>(`
        SELECT ${MAINTENANCE_COLUMNS}
        FROM control_vehicular_aca.mantenimientos
        ORDER BY id_mantenimiento ASC
    `);

    return result.rows;
}

export async function findMaintenanceById(
    id: number
): Promise<Maintenance | null> {

    const result = await pool.query<Maintenance>(
        `
        SELECT ${MAINTENANCE_COLUMNS}
        FROM control_vehicular_aca.mantenimientos
        WHERE id_mantenimiento = $1
        LIMIT 1
        `,
        [id]
    );

    return result.rows[0] ?? null;
}

export async function findMaintenancesByVehicleId(
    idVehiculo: number
): Promise<Maintenance[]> {

    const result = await pool.query<Maintenance>(
        `
        SELECT ${MAINTENANCE_COLUMNS}
        FROM control_vehicular_aca.mantenimientos
        WHERE id_vehiculo = $1
        ORDER BY fecha DESC, id_mantenimiento DESC
        `,
        [idVehiculo]
    );

    return result.rows;
}

export async function createMaintenance(
    input: CreateMaintenanceInput
): Promise<Maintenance> {

    const result = await pool.query<Maintenance>(
        `
        INSERT INTO control_vehicular_aca.mantenimientos (
            id_vehiculo,
            tipo,
            descripcion,
            fecha,
            kilometraje,
            costo,
            estado
        )
        VALUES (
            $1,
            $2,
            $3,
            COALESCE($4::date, CURRENT_DATE),
            $5,
            $6::numeric,
            COALESCE($7::varchar, 'Pendiente')
        )
        RETURNING ${MAINTENANCE_COLUMNS}
        `,
        [
            input.id_vehiculo,
            input.tipo,
            input.descripcion,
            input.fecha ?? null,
            input.kilometraje,
            input.costo,
            input.estado ?? null
        ]
    );

    return result.rows[0];
}

export async function updateMaintenance(
    id: number,
    input: UpdateMaintenanceInput
): Promise<Maintenance | null> {

    const result = await pool.query<Maintenance>(
        `
        UPDATE control_vehicular_aca.mantenimientos
        SET
            id_vehiculo = $1,
            tipo = $2,
            descripcion = $3,
            fecha = $4::date,
            kilometraje = $5,
            costo = $6::numeric,
            estado = $7
        WHERE id_mantenimiento = $8
        RETURNING ${MAINTENANCE_COLUMNS}
        `,
        [
            input.id_vehiculo,
            input.tipo,
            input.descripcion,
            input.fecha,
            input.kilometraje,
            input.costo,
            input.estado,
            id
        ]
    );

    return result.rows[0] ?? null;
}

export async function deleteMaintenance(
    id: number
): Promise<boolean> {

    const result = await pool.query(
        `
        DELETE FROM control_vehicular_aca.mantenimientos
        WHERE id_mantenimiento = $1
        `,
        [id]
    );

    return (result.rowCount ?? 0) > 0;
}
