import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode
} from 'react';
import { loginApi, verifyTokenApi } from '../api/auth.api';
import { setAuthToken, setUnauthorizedHandler } from '../api/http';
import type { AuthUser, LoginRequest } from '../types/auth';
import { clearSession, loadSession, saveSession } from '../utils/storage';

interface AuthContextValue {
  user: AuthUser | null;
  isAuthenticated: boolean;
  isInitializing: boolean;
  sessionExpiredMessage: string | null;
  login: (credentials: LoginRequest) => Promise<void>;
  logout: (expiredMessage?: string) => void;
  clearSessionMessage: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isInitializing, setIsInitializing] = useState(true);
  const [sessionExpiredMessage, setSessionExpiredMessage] = useState<string | null>(null);

  const logout = useCallback((expiredMessage?: string) => {
    setAuthToken(null);
    clearSession();
    setUser(null);
    if (expiredMessage) {
      setSessionExpiredMessage(expiredMessage);
    } else {
      setSessionExpiredMessage(null);
    }
  }, []);

  const clearSessionMessage = useCallback(() => {
    setSessionExpiredMessage(null);
  }, []);

  const login = useCallback(async (credentials: LoginRequest) => {
    const response = await loginApi({
      correo: credentials.correo.trim().toLowerCase(),
      password: credentials.password
    });

    const { token, usuario } = response.data;
    setAuthToken(token);
    saveSession(token, usuario);
    setSessionExpiredMessage(null);
    setUser(usuario);
  }, []);

  // Registrar manejador global de respuestas 401
  useEffect(() => {
    setUnauthorizedHandler(() => {
      logout('Su sesión ha expirado. Por favor, inicie sesión nuevamente.');
    });

    return () => {
      setUnauthorizedHandler(null);
    };
  }, [logout]);

  // Verificar sesion almacenada en sessionStorage contra GET /api/auth/verify
  useEffect(() => {
    let active = true;

    async function bootstrapSession() {
      const saved = loadSession();
      if (!saved) {
        if (active) {
          setIsInitializing(false);
        }
        return;
      }

      setAuthToken(saved.token);

      try {
        await verifyTokenApi();
        if (active) {
          setUser(saved.user);
        }
      } catch {
        if (active) {
          setAuthToken(null);
          clearSession();
          setUser(null);
          setSessionExpiredMessage(
            'Su sesión anterior ya no es válida. Inicie sesión nuevamente.'
          );
        }
      } finally {
        if (active) {
          setIsInitializing(false);
        }
      }
    }

    void bootstrapSession();

    return () => {
      active = false;
    };
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isAuthenticated: user !== null,
      isInitializing,
      sessionExpiredMessage,
      login,
      logout,
      clearSessionMessage
    }),
    [user, isInitializing, sessionExpiredMessage, login, logout, clearSessionMessage]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth debe utilizarse dentro de AuthProvider');
  }
  return context;
}
