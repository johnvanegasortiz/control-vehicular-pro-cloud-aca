import type { HealthResponse } from '../types/api';
import { apiRequest } from './http';

export function getHealthApi(signal?: AbortSignal): Promise<HealthResponse> {
  return apiRequest<HealthResponse>('/health', {
    method: 'GET',
    auth: false,
    skipUnauthorizedRedirect: true,
    signal
  });
}
