
import {
    findAllMaintenances,
    findMaintenanceById,
    findMaintenancesByVehicleId,
    createMaintenance,
    updateMaintenance,
    deleteMaintenance
} from '../repositories/maintenance.repository';

import {
    findVehicleById
} from '../repositories/vehicle.repository';

import type {
    Maintenance,
    CreateMaintenanceInput,
    UpdateMaintenanceInput
} from '../models/maintenance.model';

import { AppError } from '../utils/AppError';

// ======================================================
// IDENTIFICACION DE ERRORES DE POSTGRESQL
// ======================================================

function getDatabaseErrorCode(
    error: unknown
): string | undefined {

    if (
        typeof error === 'object' &&
        error !== null &&
        'code' in error &&
        typeof error.code === 'string'
    ) {
        return error.code;
    }

    return undefined;

}

// ======================================================
// VERIFICACION DE EXISTENCIA DEL VEHICULO
// ======================================================

async function ensureVehicleExists(
    idVehiculo: number
): Promise<void> {

    const vehicle = await findVehicleById(idVehiculo);

    if (!vehicle) {

        throw new AppError(
            'Vehiculo no encontrado',
            404
        );

    }

}

// ======================================================
// CONSULTAR TODOS LOS MANTENIMIENTOS
// ======================================================

export async function getMaintenances():
    Promise<Maintenance[]> {

    return await findAllMaintenances();

}

// ======================================================
// CONSULTAR MANTENIMIENTO POR ID
// ======================================================

export async function getMaintenanceById(
    id: number
): Promise<Maintenance> {

    const maintenance = await findMaintenanceById(id);

    if (!maintenance) {

        throw new AppError(
            'Mantenimiento no encontrado',
            404
        );

    }

    return maintenance;

}

// ======================================================
// CONSULTAR HISTORIAL POR VEHICULO
// ======================================================

export async function getMaintenancesByVehicleId(
    idVehiculo: number
): Promise<Maintenance[]> {

    await ensureVehicleExists(idVehiculo);

    return await findMaintenancesByVehicleId(idVehiculo);

}

// ======================================================
// REGISTRAR MANTENIMIENTO
// ======================================================

export async function registerMaintenance(
    input: CreateMaintenanceInput
): Promise<Maintenance> {

    await ensureVehicleExists(input.id_vehiculo);

    try {

        return await createMaintenance(input);

    } catch (error) {

        if (getDatabaseErrorCode(error) === '23503') {

            throw new AppError(
                'Conflicto con el vehiculo asociado al mantenimiento',
                409
            );

        }

        throw error;

    }

}

// ======================================================
// ACTUALIZAR MANTENIMIENTO
// ======================================================

export async function editMaintenance(
    id: number,
    input: UpdateMaintenanceInput
): Promise<Maintenance> {

    await getMaintenanceById(id);

    await ensureVehicleExists(input.id_vehiculo);

    try {

        const maintenance = await updateMaintenance(
            id,
            input
        );

        if (!maintenance) {

            throw new AppError(
                'Mantenimiento no encontrado',
                404
            );

        }

        return maintenance;

    } catch (error) {

        if (getDatabaseErrorCode(error) === '23503') {

            throw new AppError(
                'Conflicto con el vehiculo asociado al mantenimiento',
                409
            );

        }

        throw error;

    }

}

// ======================================================
// ELIMINAR MANTENIMIENTO
// ======================================================

export async function removeMaintenance(
    id: number
): Promise<void> {

    try {

        const deleted = await deleteMaintenance(id);

        if (!deleted) {

            throw new AppError(
                'Mantenimiento no encontrado',
                404
            );

        }

    } catch (error) {

        if (getDatabaseErrorCode(error) === '23503') {

            throw new AppError(
                'No se puede eliminar el mantenimiento por registros asociados',
                409
            );

        }

        throw error;

    }

}
