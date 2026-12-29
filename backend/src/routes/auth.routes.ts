
import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';

import { loginController } from '../controllers/auth.controller';
import { validateBody } from '../middlewares/validate.middleware';
import { authenticate } from '../middlewares/auth.middleware';
import { loginSchema } from '../schemas/auth.schema';

const router = Router();

// Limitar intentos de inicio de sesion
const loginLimiter = rateLimit({

    windowMs: 15 * 60 * 1000,

    limit: 5,

    standardHeaders: 'draft-8',

    legacyHeaders: false,

    skipSuccessfulRequests: true,

    handler: (_req, res) => {

        res.setHeader('Cache-Control', 'no-store');

        res.status(429).json({
            success: false,
            message: 'Demasiados intentos. Intente nuevamente mas tarde'
        });

    }

});

// Ruta publica de autenticacion
router.post(
    '/login',
    loginLimiter,
    validateBody(loginSchema),
    loginController
);

// Ruta protegida para verificar autenticacion
router.get(
    '/verify',
    authenticate,
    (_req, res) => {

        res.status(200).json({
            success: true,
            message: 'Token valido',
            data: {
                idUsuario: res.locals.usuario.idUsuario
            }
        });

    }
);

export default router;
