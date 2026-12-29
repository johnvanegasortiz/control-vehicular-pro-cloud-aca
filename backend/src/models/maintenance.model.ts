
export type MaintenanceStatus =
    | 'Pendiente'
    | 'Completado'
    | 'Cancelado';

export interface Maintenance {
    id_mantenimiento: number;
    id_vehiculo: number;
    tipo: string;
    descripcion: string;
    fecha: string;
    kilometraje: number;
    costo: string;
    estado: MaintenanceStatus;
    fecha_creacion: Date;
}

export interface CreateMaintenanceInput {
    id_vehiculo: number;
    tipo: string;
    descripcion: string;
    fecha?: string;
    kilometraje: number;
    costo: string;
    estado?: MaintenanceStatus;
}

export interface UpdateMaintenanceInput {
    id_vehiculo: number;
    tipo: string;
    descripcion: string;
    fecha: string;
    kilometraje: number;
    costo: string;
    estado: MaintenanceStatus;
}
