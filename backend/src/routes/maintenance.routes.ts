// ======================================================
// CONTROL VEHICULAR PRO CLOUD ACA
// Rutas REST del modulo de mantenimientos
// ======================================================

import { Router } from 'express';

import {
    getMaintenancesController,
    getMaintenanceByIdController,
    getMaintenancesByVehicleIdController,
    createMaintenanceController,
    updateMaintenanceController,
    deleteMaintenanceController
} from '../controllers/maintenance.controller';

import { authenticate } from '../middlewares/auth.middleware';
import { validateBody } from '../middlewares/validate.middleware';

import {
    createMaintenanceSchema,
    updateMaintenanceSchema
} from '../schemas/maintenance.schema';

const router = Router();

// Todas las rutas requieren autenticacion JWT
router.use(authenticate);

// GET - Consultar todos los mantenimientos
router.get(
    '/',
    getMaintenancesController
);

// GET - Consultar historial de mantenimientos por vehiculo
// Nota: declarar antes de /:id para evitar captura erronea de la ruta
router.get(
    '/vehiculo/:idVehiculo',
    getMaintenancesByVehicleIdController
);

// GET - Consultar un mantenimiento por ID
router.get(
    '/:id',
    getMaintenanceByIdController
);

// POST - Registrar un mantenimiento
router.post(
    '/',
    validateBody(createMaintenanceSchema),
    createMaintenanceController
);

// PUT - Actualizar un mantenimiento
router.put(
    '/:id',
    validateBody(updateMaintenanceSchema),
    updateMaintenanceController
);

// DELETE - Eliminar un mantenimiento
router.delete(
    '/:id',
    deleteMaintenanceController
);

export default router;
