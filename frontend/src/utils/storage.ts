import type { AuthUser } from '../types/auth';

const TOKEN_KEY = 'cvp_aca_session_token';
const USER_KEY = 'cvp_aca_session_user';

/**
 * Estrategia de almacenamiento de sesion:
 * - El JWT se mantiene principalmente en memoria dentro de AuthContext y api/http.ts.
 * - Se respalda en sessionStorage para conservar la sesion activa al recargar la pestana.
 * - Riesgo de seguridad documentado: sessionStorage es accesible por JavaScript en el mismo origen,
 *   por lo que podria quedar expuesto ante un ataque XSS. Como mitigacion, este frontend no usa
 *   dangerouslySetInnerHTML, valida toda entrada antes de enviarla, no almacena contrasenas,
 *   no imprime tokens y se apoya en expiracion JWT corta (1 hora) y cabecera CSP del servidor.
 */
export function saveSession(token: string, user: AuthUser): void {
  try {
    sessionStorage.setItem(TOKEN_KEY, token);
    sessionStorage.setItem(USER_KEY, JSON.stringify(user));
  } catch {
    // Si sessionStorage no esta disponible, la sesion continua solo en memoria.
  }
}

export function loadSession(): { token: string; user: AuthUser } | null {
  try {
    const token = sessionStorage.getItem(TOKEN_KEY);
    const rawUser = sessionStorage.getItem(USER_KEY);
    if (!token || !rawUser) {
      return null;
    }
    const parsed = JSON.parse(rawUser) as Partial<AuthUser>;
    if (
      typeof parsed.idUsuario !== 'number' ||
      typeof parsed.nombre !== 'string' ||
      typeof parsed.correo !== 'string'
    ) {
      clearSession();
      return null;
    }
    return {
      token,
      user: {
        idUsuario: parsed.idUsuario,
        nombre: parsed.nombre,
        correo: parsed.correo
      }
    };
  } catch {
    clearSession();
    return null;
  }
}

export function clearSession(): void {
  try {
    sessionStorage.removeItem(TOKEN_KEY);
    sessionStorage.removeItem(USER_KEY);
  } catch {
    // Ignorar errores de acceso a sessionStorage.
  }
}
