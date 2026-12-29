
import type {
    Request,
    Response,
    NextFunction
} from 'express';

import { login } from '../services/auth.service';
import type { LoginInput } from '../schemas/auth.schema';

export async function loginController(
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> {

    res.setHeader('Cache-Control', 'no-store');

    try {

        const input = req.body as LoginInput;

        const result = await login(input);

        res.status(200).json({
            success: true,
            message: 'Inicio de sesion exitoso',
            data: result
        });

    } catch (error) {

        next(error);

    }
}
