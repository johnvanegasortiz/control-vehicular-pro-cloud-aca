
import { pool } from '../config/database';

import type {
    Vehicle,
    CreateVehicleInput,
    UpdateVehicleInput
} from '../models/vehicle.model';

// Columnas autorizadas para las consultas.
const VEHICLE_COLUMNS = `
    id_vehiculo,
    placa,
    marca,
    linea,
    modelo,
    color,
    kilometraje,
    estado,
    fecha_creacion
`;

// 1. Listar todos los vehículos.
export async function findAllVehicles(): Promise<Vehicle[]> {
    const query = `
        SELECT ${VEHICLE_COLUMNS}
        FROM control_vehicular_aca.vehiculos
        ORDER BY id_vehiculo ASC
    `;

    const result = await pool.query<Vehicle>(query);

    return result.rows;
}

// 2. Buscar un vehículo por identificador.
export async function findVehicleById(
    id: number
): Promise<Vehicle | null> {
    const query = `
        SELECT ${VEHICLE_COLUMNS}
        FROM control_vehicular_aca.vehiculos
        WHERE id_vehiculo = $1
        LIMIT 1
    `;

    const result = await pool.query<Vehicle>(query, [id]);

    return result.rows[0] ?? null;
}

// 3. Buscar un vehículo por placa.
export async function findVehicleByPlate(
    placa: string
): Promise<Vehicle | null> {
    const query = `
        SELECT ${VEHICLE_COLUMNS}
        FROM control_vehicular_aca.vehiculos
        WHERE placa = $1
        LIMIT 1
    `;

    const result = await pool.query<Vehicle>(query, [placa]);

    return result.rows[0] ?? null;
}

// 4. Registrar un vehículo.
export async function createVehicle(
    input: CreateVehicleInput
): Promise<Vehicle> {
    const query = `
        INSERT INTO control_vehicular_aca.vehiculos (
            placa,
            marca,
            linea,
            modelo,
            color,
            kilometraje,
            estado
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7)
        RETURNING ${VEHICLE_COLUMNS}
    `;

    const values = [
        input.placa,
        input.marca,
        input.linea,
        input.modelo,
        input.color,
        input.kilometraje ?? 0,
        input.estado ?? 'Activo'
    ];

    const result = await pool.query<Vehicle>(query, values);

    return result.rows[0];
}

// 5. Actualizar un vehículo existente.
export async function updateVehicle(
    id: number,
    input: UpdateVehicleInput
): Promise<Vehicle | null> {
    const query = `
        UPDATE control_vehicular_aca.vehiculos
        SET
            placa = $1,
            marca = $2,
            linea = $3,
            modelo = $4,
            color = $5,
            kilometraje = $6,
            estado = $7
        WHERE id_vehiculo = $8
        RETURNING ${VEHICLE_COLUMNS}
    `;

    const values = [
        input.placa,
        input.marca,
        input.linea,
        input.modelo,
        input.color,
        input.kilometraje,
        input.estado,
        id
    ];

    const result = await pool.query<Vehicle>(query, values);

    return result.rows[0] ?? null;
}

// 6. Eliminar un vehículo existente.
export async function deleteVehicle(
    id: number
): Promise<boolean> {
    const query = `
        DELETE FROM control_vehicular_aca.vehiculos
        WHERE id_vehiculo = $1
    `;

    const result = await pool.query(query, [id]);

    return (result.rowCount ?? 0) > 0;
}
