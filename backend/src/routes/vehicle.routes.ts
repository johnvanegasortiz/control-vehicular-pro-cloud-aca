
// ======================================================
// CONTROL VEHICULAR PRO CLOUD ACA
// Rutas REST del modulo de vehiculos
// ======================================================

import { Router } from 'express';

import {
    getVehiclesController,
    getVehicleByIdController,
    createVehicleController,
    updateVehicleController,
    deleteVehicleController
} from '../controllers/vehicle.controller';

import { authenticate } from '../middlewares/auth.middleware';
import { validateBody } from '../middlewares/validate.middleware';

import {
    createVehicleSchema,
    updateVehicleSchema
} from '../schemas/vehicle.schema';

const router = Router();

// Todas las rutas requieren autenticacion JWT
router.use(authenticate);

// GET - Consultar todos los vehiculos
router.get(
    '/',
    getVehiclesController
);

// GET - Consultar un vehiculo por ID
router.get(
    '/:id',
    getVehicleByIdController
);

// POST - Registrar un vehiculo
router.post(
    '/',
    validateBody(createVehicleSchema),
    createVehicleController
);

// PUT - Actualizar un vehiculo
router.put(
    '/:id',
    validateBody(updateVehicleSchema),
    updateVehicleController
);

// DELETE - Eliminar un vehiculo
router.delete(
    '/:id',
    deleteVehicleController
);

export default router;
