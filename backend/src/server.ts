import { app } from './app';
import { env } from './config/env';

// Iniciar servidor exclusivamente en ejecucion local directa
if (!process.env.VERCEL && require.main === module) {
    app.listen(env.port, '127.0.0.1', () => {
        console.log('========================================');
        console.log('CONTROL VEHICULAR PRO CLOUD ACA');
        console.log('========================================');
        console.log(`Entorno: ${env.nodeEnv}`);
        console.log(`Puerto: ${env.port}`);
        console.log(`Servidor: http://localhost:${env.port}`);
        console.log('========================================');
    });
}

export { app };
export default app;
