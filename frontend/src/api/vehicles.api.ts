import type { ApiMessageResponse, ApiSuccessResponse } from '../types/api';
import type { Vehicle, VehiclePayload } from '../types/vehicle';
import { apiRequest } from './http';

export function getVehiclesApi(
  signal?: AbortSignal
): Promise<ApiSuccessResponse<Vehicle[]>> {
  return apiRequest<ApiSuccessResponse<Vehicle[]>>('/vehiculos', { signal });
}

export function getVehicleByIdApi(
  id: number,
  signal?: AbortSignal
): Promise<ApiSuccessResponse<Vehicle>> {
  return apiRequest<ApiSuccessResponse<Vehicle>>(`/vehiculos/${id}`, { signal });
}

export function createVehicleApi(
  payload: VehiclePayload
): Promise<ApiSuccessResponse<Vehicle>> {
  return apiRequest<ApiSuccessResponse<Vehicle>>('/vehiculos', {
    method: 'POST',
    body: payload
  });
}

export function updateVehicleApi(
  id: number,
  payload: VehiclePayload
): Promise<ApiSuccessResponse<Vehicle>> {
  return apiRequest<ApiSuccessResponse<Vehicle>>(`/vehiculos/${id}`, {
    method: 'PUT',
    body: payload
  });
}

export function deleteVehicleApi(id: number): Promise<ApiMessageResponse> {
  return apiRequest<ApiMessageResponse>(`/vehiculos/${id}`, {
    method: 'DELETE'
  });
}
