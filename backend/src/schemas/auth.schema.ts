
import { z } from 'zod';

export const loginSchema = z.strictObject({

    correo: z.string()
        .trim()
        .toLowerCase()
        .max(150, 'El correo supera la longitud permitida')
        .email('El correo electronico no es valido'),

    password: z.string()
        .min(8, 'La contrasena debe tener al menos 8 caracteres')
        .refine(
            (value) => Buffer.byteLength(value, 'utf8') <= 72,
            {
                message: 'La contrasena no debe superar 72 bytes'
            }
        )

});

export type LoginInput = z.infer<typeof loginSchema>;
