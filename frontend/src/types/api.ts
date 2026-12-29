export interface ApiSuccessResponse<T> {
  success: true;
  message: string;
  data: T;
}

export interface ApiMessageResponse {
  success: true;
  message: string;
}

export interface ApiErrorResponse {
  success: false;
  message: string;
}

export interface HealthResponse {
  sistema: string;
  estado: string;
  servidor: string;
  baseDatos: string;
  fecha: string;
}
