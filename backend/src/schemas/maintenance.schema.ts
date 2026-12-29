
import { z } from 'zod';

// ======================================================
// CONSTANTES DE VALIDACION
// ======================================================

const MAX_INTEGER = 2147483647;

// ======================================================
// VALIDACION DE IDENTIFICADORES
// ======================================================

const positiveIntegerSchema = z
    .number()
    .int()
    .min(1)
    .max(MAX_INTEGER);

// ======================================================
// VALIDACION DEL TIPO DE MANTENIMIENTO
// ======================================================

const maintenanceTypeSchema = z
    .string()
    .trim()
    .min(1)
    .max(50);

// ======================================================
// VALIDACION DE LA DESCRIPCION
// ======================================================

const maintenanceDescriptionSchema = z
    .string()
    .trim()
    .min(1)
    .max(1000);

// ======================================================
// VALIDACION DE FECHA
// ======================================================

const maintenanceDateSchema = z
    .string()
    .refine(
        (value) => {

            if (
                value.length !== 10 ||
                !/^\d{4}-\d{2}-\d{2}$/.test(value) ||
                value.startsWith('0000')
            ) {
                return false;
            }

            const date = new Date(
                `${value}T00:00:00.000Z`
            );

            return (
                !Number.isNaN(date.getTime()) &&
                date.toISOString().slice(0, 10) === value
            );

        },
        {
            message:
                'La fecha debe ser valida y tener formato YYYY-MM-DD'
        }
    );

// ======================================================
// VALIDACION DEL KILOMETRAJE
// ======================================================

const maintenanceMileageSchema = z
    .number()
    .int()
    .min(0)
    .max(MAX_INTEGER);

// ======================================================
// VALIDACION DEL COSTO
// ======================================================

const maintenanceCostSchema = z
    .string()
    .trim()
    .regex(
        /^\d{1,12}(?:\.\d{1,2})?$/,
        'El costo debe ser un decimal no negativo con maximo 12 digitos enteros y 2 decimales'
    )
    .transform((value) => {

        const [integerPart, decimalPart = ''] =
            value.split('.');

        const normalizedInteger =
            integerPart.replace(/^0+(?=\d)/, '');

        return (
            normalizedInteger +
            '.' +
            decimalPart.padEnd(2, '0')
        );

    });

// ======================================================
// VALIDACION DEL ESTADO
// ======================================================

const maintenanceStatusSchema = z.enum([
    'Pendiente',
    'Completado',
    'Cancelado'
]);

// ======================================================
// ESQUEMA PARA REGISTRAR MANTENIMIENTOS - POST
// ======================================================

export const createMaintenanceSchema = z.strictObject({

    id_vehiculo: positiveIntegerSchema,

    tipo: maintenanceTypeSchema,

    descripcion: maintenanceDescriptionSchema,

    fecha: maintenanceDateSchema.optional(),

    kilometraje: maintenanceMileageSchema,

    costo: maintenanceCostSchema,

    estado: maintenanceStatusSchema.default('Pendiente')

});

// ======================================================
// ESQUEMA PARA ACTUALIZAR MANTENIMIENTOS - PUT
// ======================================================

export const updateMaintenanceSchema = z.strictObject({

    id_vehiculo: positiveIntegerSchema,

    tipo: maintenanceTypeSchema,

    descripcion: maintenanceDescriptionSchema,

    fecha: maintenanceDateSchema,

    kilometraje: maintenanceMileageSchema,

    costo: maintenanceCostSchema,

    estado: maintenanceStatusSchema

});

// ======================================================
// VALIDACION DEL ID EN PARAMETROS DE RUTA
// ======================================================

export const maintenanceIdSchema = z
    .string()
    .regex(
        /^[1-9]\d*$/,
        'El identificador debe ser un entero positivo'
    )
    .refine(
        (value) => !/\s/.test(value),
        'El identificador no debe contener espacios'
    )
    .transform((value) => Number(value))
    .pipe(positiveIntegerSchema);

// ======================================================
// TIPOS INFERIDOS DESDE ZOD
// ======================================================

export type CreateMaintenanceSchemaInput =
    z.infer<typeof createMaintenanceSchema>;

export type UpdateMaintenanceSchemaInput =
    z.infer<typeof updateMaintenanceSchema>;
