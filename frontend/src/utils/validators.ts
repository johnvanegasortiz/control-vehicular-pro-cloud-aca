const MAX_POSTGRES_INT = 2147483647;

export interface ValidationResult<T> {
  valid: boolean;
  errors: Record<string, string>;
  data?: T;
}

export function isValidIsoDate(value: string): boolean {
  if (value.length !== 10 || !/^\d{4}-\d{2}-\d{2}$/.test(value) || value.startsWith('0000')) {
    return false;
  }
  const date = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

export function validateLoginForm(
  correoRaw: string,
  password: string
): Record<string, string> {
  const errors: Record<string, string> = {};
  const correo = correoRaw.trim().toLowerCase();

  if (!correo) {
    errors.correo = 'El correo electrónico es obligatorio.';
  } else if (correo.length > 150 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)) {
    errors.correo = 'Ingrese un correo electrónico válido.';
  }

  if (!password) {
    errors.password = 'La contraseña es obligatoria.';
  } else if (password.length < 8) {
    errors.password = 'La contraseña debe tener al menos 8 caracteres.';
  } else if (new TextEncoder().encode(password).length > 72) {
    errors.password = 'La contraseña no debe superar 72 bytes.';
  }

  return errors;
}

export interface VehicleFormFields {
  placa: string;
  marca: string;
  linea: string;
  modelo: string;
  color: string;
  kilometraje: string;
  estado: 'Activo' | 'Inactivo';
}

export function validateVehicleForm(fields: VehicleFormFields): Record<string, string> {
  const errors: Record<string, string> = {};
  const placa = fields.placa.trim().toUpperCase();
  const marca = fields.marca.trim();
  const linea = fields.linea.trim();
  const color = fields.color.trim();
  const maxYear = new Date().getFullYear() + 1;

  if (placa.length < 3 || placa.length > 10 || !/^[A-Z0-9]+$/.test(placa)) {
    errors.placa = 'La placa debe tener entre 3 y 10 caracteres alfanuméricos sin espacios.';
  }
  if (!marca || marca.length > 50) {
    errors.marca = 'La marca es obligatoria (máximo 50 caracteres).';
  }
  if (!linea || linea.length > 50) {
    errors.linea = 'La línea es obligatoria (máximo 50 caracteres).';
  }
  const modeloNum = Number(fields.modelo);
  if (
    fields.modelo.trim() === '' ||
    !Number.isInteger(modeloNum) ||
    modeloNum < 1900 ||
    modeloNum > maxYear
  ) {
    errors.modelo = `El modelo debe ser un entero entre 1900 y ${maxYear}.`;
  }
  if (!color || color.length > 30) {
    errors.color = 'El color es obligatorio (máximo 30 caracteres).';
  }
  const kmNum = Number(fields.kilometraje);
  if (
    fields.kilometraje.trim() === '' ||
    !Number.isInteger(kmNum) ||
    kmNum < 0 ||
    kmNum > MAX_POSTGRES_INT
  ) {
    errors.kilometraje = `El kilometraje debe ser un entero entre 0 y ${MAX_POSTGRES_INT}.`;
  }
  if (fields.estado !== 'Activo' && fields.estado !== 'Inactivo') {
    errors.estado = 'Seleccione un estado válido.';
  }

  return errors;
}

export interface MaintenanceFormFields {
  id_vehiculo: string;
  tipo: string;
  descripcion: string;
  fecha: string;
  kilometraje: string;
  costo: string;
  estado: 'Pendiente' | 'Completado' | 'Cancelado';
}

export function validateMaintenanceForm(
  fields: MaintenanceFormFields,
  isEditing: boolean
): Record<string, string> {
  const errors: Record<string, string> = {};
  const idVehiculo = Number(fields.id_vehiculo);
  const tipo = fields.tipo.trim();
  const descripcion = fields.descripcion.trim();
  const fecha = fields.fecha.trim();
  const kmNum = Number(fields.kilometraje);
  const costo = fields.costo.trim().replace(',', '.');

  if (
    fields.id_vehiculo.trim() === '' ||
    !Number.isInteger(idVehiculo) ||
    idVehiculo < 1 ||
    idVehiculo > MAX_POSTGRES_INT
  ) {
    errors.id_vehiculo = 'Seleccione un vehículo válido.';
  }
  if (!tipo || tipo.length > 50) {
    errors.tipo = 'El tipo de mantenimiento es obligatorio (máximo 50 caracteres).';
  }
  if (!descripcion || descripcion.length > 1000) {
    errors.descripcion = 'La descripción es obligatoria (máximo 1000 caracteres).';
  }
  if (isEditing && !fecha) {
    errors.fecha = 'La fecha es obligatoria para actualizar el mantenimiento.';
  } else if (fecha && !isValidIsoDate(fecha)) {
    errors.fecha = 'La fecha debe ser válida y tener formato YYYY-MM-DD.';
  }
  if (
    fields.kilometraje.trim() === '' ||
    !Number.isInteger(kmNum) ||
    kmNum < 0 ||
    kmNum > MAX_POSTGRES_INT
  ) {
    errors.kilometraje = `El kilometraje debe ser un entero entre 0 y ${MAX_POSTGRES_INT}.`;
  }
  if (!/^\d{1,12}(?:\.\d{1,2})?$/.test(costo)) {
    errors.costo = 'Ingrese un costo decimal no negativo (máx. 12 enteros y 2 decimales).';
  }
  if (!['Pendiente', 'Completado', 'Cancelado'].includes(fields.estado)) {
    errors.estado = 'Seleccione un estado válido.';
  }

  return errors;
}
