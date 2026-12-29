
import {
    findAllVehicles,
    findVehicleById,
    createVehicle,
    updateVehicle,
    deleteVehicle
} from '../repositories/vehicle.repository';

import type {
    Vehicle,
    CreateVehicleInput,
    UpdateVehicleInput
} from '../models/vehicle.model';

import { AppError } from '../utils/AppError';

function getDatabaseErrorCode(error: unknown): string | undefined {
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

export async function getVehicles(): Promise<Vehicle[]> {
    return findAllVehicles();
}

export async function getVehicleById(
    id: number
): Promise<Vehicle> {
    const vehicle = await findVehicleById(id);

    if (!vehicle) {
        throw new AppError('Vehiculo no encontrado', 404);
    }

    return vehicle;
}

export async function registerVehicle(
    input: CreateVehicleInput
): Promise<Vehicle> {
    try {
        return await createVehicle(input);
    } catch (error) {
        if (getDatabaseErrorCode(error) === '23505') {
            throw new AppError(
                'Ya existe un vehiculo con esta placa',
                409
            );
        }

        throw error;
    }
}

export async function editVehicle(
    id: number,
    input: UpdateVehicleInput
): Promise<Vehicle> {
    try {
        const vehicle = await updateVehicle(id, input);

        if (!vehicle) {
            throw new AppError(
                'Vehiculo no encontrado',
                404
            );
        }

        return vehicle;
    } catch (error) {
        if (getDatabaseErrorCode(error) === '23505') {
            throw new AppError(
                'Ya existe un vehiculo con esta placa',
                409
            );
        }

        throw error;
    }
}

export async function removeVehicle(
    id: number
): Promise<void> {
    try {
        const deleted = await deleteVehicle(id);

        if (!deleted) {
            throw new AppError(
                'Vehiculo no encontrado',
                404
            );
        }
    } catch (error) {
        if (getDatabaseErrorCode(error) === '23503') {
            throw new AppError(
                'No se puede eliminar un vehiculo con mantenimientos asociados',
                409
            );
        }

        throw error;
    }
}
