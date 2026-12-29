import type { ApiSuccessResponse } from '../types/api';
import type { LoginData, LoginRequest, VerifyData } from '../types/auth';
import { apiRequest } from './http';

export function loginApi(
  credentials: LoginRequest
): Promise<ApiSuccessResponse<LoginData>> {
  return apiRequest<ApiSuccessResponse<LoginData>>('/auth/login', {
    method: 'POST',
    body: credentials,
    auth: false,
    skipUnauthorizedRedirect: true
  });
}

export function verifyTokenApi(): Promise<ApiSuccessResponse<VerifyData>> {
  return apiRequest<ApiSuccessResponse<VerifyData>>('/auth/verify', {
    method: 'GET',
    auth: true,
    skipUnauthorizedRedirect: true
  });
}
