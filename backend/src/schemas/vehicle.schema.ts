
import { z } from 'zod';

const placaSchema = z
    .string()
    .trim()
    .toUpperCase()
    .min(3, 'La placa debe contener al menos 3 caracteres')
    .max(10, 'La placa no debe superar 10 caracteres')
    .regex(
        /^[A-Z0-9]+$/,
        'La placa solo puede contener letras y numeros'
    );

const marcaSchema = z
    .string()
    .trim()
    .min(1, 'La marca es obligatoria')
    .max(50, 'La marca no debe superar 50 caracteres');

const lineaSchema = z
    .string()
    .trim()
    .min(1, 'La linea es obligatoria')
    .max(50, 'La linea no debe superar 50 caracteres');

const modeloSchema = z
    .number()
    .int('El modelo debe ser un numero entero')
    .min(1900, 'El modelo no puede ser inferior a 1900')
    .refine(
        (value) => value <= new Date().getFullYear() + 1,
        {
            message: 'El modelo supera el anio maximo permitido'
        }
    );

const colorSchema = z
    .string()
    .trim()
    .min(1, 'El color es obligatorio')
    .max(30, 'El color no debe superar 30 caracteres');

const kilometrajeSchema = z
    .number()
    .int('El kilometraje debe ser un numero entero')
    .min(0, 'El kilometraje no puede ser negativo')
    .max(2147483647, 'El kilometraje supera el limite permitido');

const estadoSchema = z.enum(['Activo', 'Inactivo']);

export const createVehicleSchema = z.strictObject({
    placa: placaSchema,
    marca: marcaSchema,
    linea: lineaSchema,
    modelo: modeloSchema,
    color: colorSchema,
    kilometraje: kilometrajeSchema.default(0),
    estado: estadoSchema.default('Activo')
});

export const updateVehicleSchema = z.strictObject({
    placa: placaSchema,
    marca: marcaSchema,
    linea: lineaSchema,
    modelo: modeloSchema,
    color: colorSchema,
    kilometraje: kilometrajeSchema,
    estado: estadoSchema
});

export const vehicleIdSchema = z
    .string()
    .regex(/^[1-9]\d*$/, 'El identificador del vehiculo es invalido')
    .transform((value) => Number(value))
    .pipe(
        z.number()
            .int()
            .min(1)
            .max(2147483647)
    );

export type CreateVehicleSchemaInput = z.infer<
    typeof createVehicleSchema
>;

export type UpdateVehicleSchemaInput = z.infer<
    typeof updateVehicleSchema
>;
