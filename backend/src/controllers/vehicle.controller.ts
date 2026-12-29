
import type { Request, Response, NextFunction } from 'express';

import {
    getVehicles,
    getVehicleById,
    registerVehicle,
    editVehicle,
    removeVehicle
} from '../services/vehicle.service';

import {
    vehicleIdSchema
} from '../schemas/vehicle.schema';

import type {
    CreateVehicleSchemaInput,
    UpdateVehicleSchemaInput
} from '../schemas/vehicle.schema';

import { AppError } from '../utils/AppError';

// Validar y convertir el identificador del vehiculo
function parseVehicleId(value: unknown): number {
    const result = vehicleIdSchema.safeParse(value);

    if (!result.success) {
        throw new AppError(
            'El identificador del vehiculo es invalido',
            400
        );
    }

    return result.data;
}

// GET - Consultar todos los vehiculos
export async function getVehiclesController(
    _req: Request,
    res: Response,
    next: NextFunction
): Promise<void> {
    res.setHeader('Cache-Control', 'no-store');

    try {
        const vehiculos = await getVehicles();

        res.status(200).json({
            success: true,
            message: 'Vehiculos consultados correctamente',
            data: vehiculos
        });
    } catch (error) {
        next(error);
    }
}

// GET - Consultar un vehiculo por identificador
export async function getVehicleByIdController(
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> {
    res.setHeader('Cache-Control', 'no-store');

    try {
        const id = parseVehicleId(req.params.id);

        const vehiculo = await getVehicleById(id);

        res.status(200).json({
            success: true,
            message: 'Vehiculo consultado correctamente',
            data: vehiculo
        });
    } catch (error) {
        next(error);
    }
}

// POST - Registrar un vehiculo
export async function createVehicleController(
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> {
    res.setHeader('Cache-Control', 'no-store');

    try {
        const input = req.body as CreateVehicleSchemaInput;

        const vehiculo = await registerVehicle(input);

        res.status(201).json({
            success: true,
            message: 'Vehiculo registrado correctamente',
            data: vehiculo
        });
    } catch (error) {
        next(error);
    }
}

// PUT - Actualizar un vehiculo
export async function updateVehicleController(
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> {
    res.setHeader('Cache-Control', 'no-store');

    try {
        const id = parseVehicleId(req.params.id);

        const input = req.body as UpdateVehicleSchemaInput;

        const vehiculo = await editVehicle(id, input);

        res.status(200).json({
            success: true,
            message: 'Vehiculo actualizado correctamente',
            data: vehiculo
        });
    } catch (error) {
        next(error);
    }
}

// DELETE - Eliminar un vehiculo
export async function deleteVehicleController(
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> {
    res.setHeader('Cache-Control', 'no-store');

    try {
        const id = parseVehicleId(req.params.id);

        await removeVehicle(id);

        res.status(200).json({
            success: true,
            message: 'Vehiculo eliminado correctamente'
        });
    } catch (error) {
        next(error);
    }
}
