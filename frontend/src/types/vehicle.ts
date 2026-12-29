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
  fecha_creacion: string;
}

export interface VehiclePayload {
  placa: string;
  marca: string;
  linea: string;
  modelo: number;
  color: string;
  kilometraje: number;
  estado: VehicleStatus;
}
