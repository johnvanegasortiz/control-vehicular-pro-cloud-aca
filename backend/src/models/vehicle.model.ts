
export type VehicleStatus = 'Activo' | 'Inactivo';

export interface Vehicle {
    id_vehiculo: number;
    placa: string;
    marca: string;
    linea: string;
    modelo: number;
    color: string;
    kilometraje: number;
    estado: VehicleStatus;
    fecha_creacion: Date;
}

export interface CreateVehicleInput {
    placa: string;
    marca: string;
    linea: string;
    modelo: number;
    color: string;
    kilometraje?: number;
    estado?: VehicleStatus;
}

export interface UpdateVehicleInput {
    placa: string;
    marca: string;
    linea: string;
    modelo: number;
    color: string;
    kilometraje: number;
    estado: VehicleStatus;
}
