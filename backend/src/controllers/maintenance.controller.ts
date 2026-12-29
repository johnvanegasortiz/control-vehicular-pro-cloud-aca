import type { Request, Response, NextFunction } from 'express';

import {
    getMaintenances,
    getMaintenanceById,
    getMaintenancesByVehicleId,
    registerMaintenance,
    editMaintenance,
    removeMaintenance
} from '../services/maintenance.service';

import {
    maintenanceIdSchema
} from '../schemas/maintenance.schema';

import type {
    CreateMaintenanceSchemaInput,
    UpdateMaintenanceSchemaInput
} from '../schemas/maintenance.schema';

import { AppError } from '../utils/AppError';

// Validar y convertir un identificador entero positivo de ruta
function parsePositiveId(value: unknown, entityLabel: string): number {
    const result = maintenanceIdSchema.safeParse(value);

    if (!result.success) {
        throw new AppError(
            `El identificador del ${entityLabel} es invalido`,
            400
        );
    }

    return result.data;
}

// GET - Consultar todos los mantenimientos
export async function getMaintenancesController(
    _req: Request,
    res: Response,
    next: NextFunction
): Promise<void> {
    res.setHeader('Cache-Control', 'no-store');

    try {
        const mantenimientos = await getMaintenances();

        res.status(200).json({
            success: true,
            message: 'Mantenimientos consultados correctamente',
            data: mantenimientos
        });
    } catch (error) {
        next(error);
    }
}

// GET - Consultar un mantenimiento por identificador
export async function getMaintenanceByIdController(
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> {
    res.setHeader('Cache-Control', 'no-store');

    try {
        const id = parsePositiveId(req.params.id, 'mantenimiento');

        const mantenimiento = await getMaintenanceById(id);

        res.status(200).json({
            success: true,
            message: 'Mantenimiento consultado correctamente',
            data: mantenimiento
        });
    } catch (error) {
        next(error);
    }
}

// GET - Consultar el historial de mantenimientos por vehiculo
export async function getMaintenancesByVehicleIdController(
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> {
    res.setHeader('Cache-Control', 'no-store');

    try {
        const idVehiculo = parsePositiveId(
            req.params.idVehiculo,
            'vehiculo'
        );

        const mantenimientos = await getMaintenancesByVehicleId(
            idVehiculo
        );

        res.status(200).json({
            success: true,
            message: 'Historial de mantenimientos consultado correctamente',
            data: mantenimientos
        });
    } catch (error) {
        next(error);
    }
}

// POST - Registrar un mantenimiento
export async function createMaintenanceController(
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> {
    res.setHeader('Cache-Control', 'no-store');

    try {
        const input = req.body as CreateMaintenanceSchemaInput;

        const mantenimiento = await registerMaintenance(input);

        res.status(201).json({
            success: true,
            message: 'Mantenimiento registrado correctamente',
            data: mantenimiento
        });
    } catch (error) {
        next(error);
    }
}

// PUT - Actualizar un mantenimiento
export async function updateMaintenanceController(
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> {
    res.setHeader('Cache-Control', 'no-store');

    try {
        const id = parsePositiveId(req.params.id, 'mantenimiento');

        const input = req.body as UpdateMaintenanceSchemaInput;

        const mantenimiento = await editMaintenance(id, input);

        res.status(200).json({
            success: true,
            message: 'Mantenimiento actualizado correctamente',
            data: mantenimiento
        });
    } catch (error) {
        next(error);
    }
}

// DELETE - Eliminar un mantenimiento
export async function deleteMaintenanceController(
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> {
    res.setHeader('Cache-Control', 'no-store');

    try {
        const id = parsePositiveId(req.params.id, 'mantenimiento');

        await removeMaintenance(id);

        res.status(200).json({
            success: true,
            message: 'Mantenimiento eliminado correctamente'
        });
    } catch (error) {
        next(error);
    }
}
