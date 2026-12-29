import type { ApiErrorResponse } from '../types/api';

const configuredApiUrl = import.meta.env.VITE_API_URL?.trim();

if (!configuredApiUrl && import.meta.env.PROD) {
  throw new Error(
    'VITE_API_URL no está configurada para el entorno de producción.'
  );
}

export const API_BASE_URL = (
  configuredApiUrl || 'http://127.0.0.1:3000/api'
).replace(/\/+$/, '');

// Token JWT almacenado principalmente en memoria
let inMemoryToken: string | null = null;
let unauthorizedHandler: (() => void) | null = null;

export function setAuthToken(token: string | null): void {
  inMemoryToken = token;
}

export function getAuthToken(): string | null {
  return inMemoryToken;
}

export function setUnauthorizedHandler(handler: (() => void) | null): void {
  unauthorizedHandler = handler;
}

export class ApiClientError extends Error {
  public readonly status: number;
  public readonly isNetworkError: boolean;

  constructor(message: string, status: number, isNetworkError = false) {
    super(message);
    this.name = 'ApiClientError';
    this.status = status;
    this.isNetworkError = isNetworkError;
  }
}

function getFallbackMessage(status: number): string {
  switch (status) {
    case 400:
      return 'Los datos enviados no son válidos. Revise la información.';
    case 401:
      return 'Su sesión ha expirado o las credenciales no son válidas.';
    case 404:
      return 'El recurso solicitado no fue encontrado.';
    case 409:
      return 'Existe un conflicto con los datos actuales o registros asociados.';
    case 429:
      return 'Demasiados intentos. Por favor, intente nuevamente más tarde.';
    case 500:
    case 502:
    case 503:
      return 'Error interno del servidor. Intente nuevamente en unos momentos.';
    default:
      return 'No se pudo completar la solicitud.';
  }
}

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE';
  body?: unknown;
  auth?: boolean;
  skipUnauthorizedRedirect?: boolean;
  signal?: AbortSignal;
}

export async function apiRequest<T>(
  path: string,
  options: RequestOptions = {}
): Promise<T> {
  const {
    method = 'GET',
    body,
    auth = true,
    skipUnauthorizedRedirect = false,
    signal
  } = options;

  const headers: Record<string, string> = {
    Accept: 'application/json'
  };

  if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }

  if (auth && inMemoryToken) {
    headers.Authorization = `Bearer ${inMemoryToken}`;
  }

  const url = `${API_BASE_URL}${path.startsWith('/') ? path : `/${path}`}`;

  let response: Response;
  try {
    response = await fetch(url, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') {
      throw error;
    }
    throw new ApiClientError(
      'No fue posible conectar con el servidor. Verifique que el backend esté activo.',
      0,
      true
    );
  }

  let parsedBody: unknown = null;
  const contentType = response.headers.get('content-type') ?? '';
  if (contentType.includes('application/json')) {
    try {
      parsedBody = await response.json();
    } catch {
      parsedBody = null;
    }
  }

  if (!response.ok) {
    const serverMessage =
      parsedBody !== null &&
      typeof parsedBody === 'object' &&
      'message' in parsedBody &&
      typeof (parsedBody as Partial<ApiErrorResponse>).message === 'string' &&
      (parsedBody as ApiErrorResponse).message.trim() !== ''
        ? (parsedBody as ApiErrorResponse).message
        : getFallbackMessage(response.status);

    if (response.status === 401 && auth && !skipUnauthorizedRedirect && unauthorizedHandler) {
      unauthorizedHandler();
    }

    throw new ApiClientError(serverMessage, response.status);
  }

  return parsedBody as T;
}
