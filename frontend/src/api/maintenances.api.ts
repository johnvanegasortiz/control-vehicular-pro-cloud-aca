import type { ApiMessageResponse, ApiSuccessResponse } from '../types/api';
import type {
  CreateMaintenancePayload,
  Maintenance,
  UpdateMaintenancePayload
} from '../types/maintenance';
import { apiRequest } from './http';

export function getMaintenancesApi(
  signal?: AbortSignal
): Promise<ApiSuccessResponse<Maintenance[]>> {
  return apiRequest<ApiSuccessResponse<Maintenance[]>>('/mantenimientos', {
    signal
  });
}

export function getMaintenanceByIdApi(
  id: number,
  signal?: AbortSignal
): Promise<ApiSuccessResponse<Maintenance>> {
  return apiRequest<ApiSuccessResponse<Maintenance>>(`/mantenimientos/${id}`, {
    signal
  });
}

export function getMaintenancesByVehicleIdApi(
  idVehiculo: number,
  signal?: AbortSignal
): Promise<ApiSuccessResponse<Maintenance[]>> {
  return apiRequest<ApiSuccessResponse<Maintenance[]>>(
    `/mantenimientos/vehiculo/${idVehiculo}`,
    { signal }
  );
}

export function createMaintenanceApi(
  payload: CreateMaintenancePayload
): Promise<ApiSuccessResponse<Maintenance>> {
  return apiRequest<ApiSuccessResponse<Maintenance>>('/mantenimientos', {
    method: 'POST',
    body: payload
  });
}

export function updateMaintenanceApi(
  id: number,
  payload: UpdateMaintenancePayload
): Promise<ApiSuccessResponse<Maintenance>> {
  return apiRequest<ApiSuccessResponse<Maintenance>>(`/mantenimientos/${id}`, {
    method: 'PUT',
    body: payload
  });
}

export function deleteMaintenanceApi(id: number): Promise<ApiMessageResponse> {
  return apiRequest<ApiMessageResponse>(`/mantenimientos/${id}`, {
    method: 'DELETE'
  });
}
