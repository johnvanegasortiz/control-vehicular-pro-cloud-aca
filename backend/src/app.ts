import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';

import { env } from './config/env';
import { testConnection } from './config/database';

import { errorHandler } from './middlewares/error.middleware';
import { notFoundHandler } from './middlewares/notFound.middleware';

import authRouter from './routes/auth.routes';
import vehicleRouter from './routes/vehicle.routes';
import maintenanceRouter from './routes/maintenance.routes';

const app = express();

// Confiar en el proxy de Vercel para que express-rate-limit identifique la IP real
if (process.env.VERCEL) {
    app.set('trust proxy', 1);
}

// Seguridad
app.disable('x-powered-by');
app.use(helmet());

app.use(cors({
    origin: (origin, callback) => {
        if (!origin) {
            callback(null, true);
            return;
        }

        const normalizedOrigin = origin.replace(/\/+$/, '');
        if (env.corsOrigins.includes(normalizedOrigin)) {
            callback(null, true);
            return;
        }

        callback(null, false);
    }
}));

// Procesamiento de solicitudes
app.use(express.json({ limit: '1mb' }));

// Registro de solicitudes HTTP
app.use(morgan('dev'));

// Ruta principal
app.get('/', (_req, res) => {
    res.status(200).json({
        sistema: 'Control Vehicular Pro Cloud ACA',
        version: '1.0.0',
        estado: 'Operativo',
        mensaje: 'API REST funcionando correctamente'
    });
});

// Endpoint de salud
app.get('/api/health', async (_req, res) => {
    try {
        await testConnection();

        res.status(200).json({
            sistema: 'Control Vehicular Pro Cloud ACA',
            estado: 'OK',
            servidor: 'Operativo',
            baseDatos: 'Conectada',
            fecha: new Date().toISOString()
        });

    } catch {
        console.error('Error en la verificacion de PostgreSQL.');

        res.status(503).json({
            sistema: 'Control Vehicular Pro Cloud ACA',
            estado: 'ERROR',
            servidor: 'Operativo',
            baseDatos: 'No disponible',
            fecha: new Date().toISOString()
        });
    }
});

// Rutas de autenticacion
app.use('/api/auth', authRouter);

// Rutas de vehiculos
app.use('/api/vehiculos', vehicleRouter);

// Rutas de mantenimientos
app.use('/api/mantenimientos', maintenanceRouter);

// Middleware de rutas inexistentes
app.use(notFoundHandler);

// Middleware centralizado de errores
app.use(errorHandler);

export { app };
export default app;
