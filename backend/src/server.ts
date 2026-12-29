
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';

import { env } from './config/env';
import { testConnection } from './config/database';

const app = express();

// Seguridad
app.disable('x-powered-by');
app.use(helmet());

app.use(cors({
    origin: env.corsOrigin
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

// Iniciar servidor local
app.listen(env.port, '127.0.0.1', () => {
    console.log('========================================');
    console.log('CONTROL VEHICULAR PRO CLOUD ACA');
    console.log('========================================');
    console.log(`Entorno: ${env.nodeEnv}`);
    console.log(`Puerto: ${env.port}`);
    console.log(`Servidor: http://localhost:${env.port}`);
    console.log('========================================');
});

