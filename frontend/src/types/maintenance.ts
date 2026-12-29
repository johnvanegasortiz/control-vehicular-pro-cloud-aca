export type MaintenanceStatus = 'Pendiente' | 'Completado' | 'Cancelado';

export interface Maintenance {
  id_mantenimiento: number;
  id_vehiculo: number;
  tipo: string;
  descripcion: string;
  fecha: string;
  kilometraje: number;
  costo: string;
  estado: MaintenanceStatus;
  fecha_creacion: string;
}

export interface CreateMaintenancePayload {
  id_vehiculo: number;
  tipo: string;
  descripcion: string;
  fecha?: string;
  kilometraje: number;
  costo: string;
  estado: MaintenanceStatus;
}

export interface UpdateMaintenancePayload {
  id_vehiculo: number;
  tipo: string;
  descripcion: string;
  fecha: string;
  kilometraje: number;
  costo: string;
  estado: MaintenanceStatus;
}
