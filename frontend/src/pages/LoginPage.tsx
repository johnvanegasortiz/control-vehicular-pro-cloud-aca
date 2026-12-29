import { useEffect, useState, type FormEvent } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { getHealthApi } from '../api/health.api';
import { ApiClientError } from '../api/http';
import { AlertBanner } from '../components/AlertBanner';
import { useAuth } from '../context/AuthContext';
import { validateLoginForm } from '../utils/validators';

export function LoginPage() {
  const { isAuthenticated, isInitializing, login, sessionExpiredMessage, clearSessionMessage } =
    useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [correo, setCorreo] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [apiOnline, setApiOnline] = useState<boolean | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    getHealthApi(controller.signal)
      .then((health) => {
        setApiOnline(health.estado === 'OK' && health.baseDatos === 'Conectada');
      })
      .catch((err) => {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        setApiOnline(false);
      });
    return () => controller.abort();
  }, []);

  if (!isInitializing && isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setSubmitError(null);
    clearSessionMessage();

    const validationErrors = validateLoginForm(correo, password);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setErrors({});
    setSubmitting(true);

    try {
      await login({
        correo: correo.trim().toLowerCase(),
        password
      });
      const redirectTo =
        (location.state as { from?: string } | null)?.from || '/dashboard';
      navigate(redirectTo, { replace: true });
    } catch (error) {
      if (error instanceof ApiClientError) {
        if (error.status === 429) {
          setSubmitError(
            'Ha excedido el límite de intentos de inicio de sesión. Espere unos minutos e intente nuevamente.'
          );
        } else if (error.isNetworkError) {
          setSubmitError(error.message);
        } else {
          setSubmitError(error.message);
        }
      } else {
        setSubmitError('Ocurrió un error inesperado al iniciar sesión.');
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="p-4 p-sm-5">
          <div className="text-center mb-4">
            <span className="login-brand-badge mb-3" aria-hidden="true">
              <i className="bi bi-car-front-fill" />
            </span>
            <h1 className="h4 fw-bold mb-1" style={{ color: 'var(--cvp-navy)' }}>
              Control Vehicular Pro Cloud
            </h1>
            <p className="text-muted small mb-2">
              ACA v1.0 · Panel Administrativo de Flota y Mantenimientos
            </p>
            {apiOnline !== null && (
              <span
                className={`status-badge ${
                  apiOnline ? 'status-badge-success' : 'status-badge-danger'
                }`}
              >
                <i
                  className={`bi ${apiOnline ? 'bi-cloud-check-fill' : 'bi-cloud-slash-fill'}`}
                  aria-hidden="true"
                />
                {apiOnline ? 'API y BD conectadas' : 'Sin conexión con la API'}
              </span>
            )}
          </div>

          {sessionExpiredMessage && (
            <AlertBanner
              type="warning"
              message={sessionExpiredMessage}
              onDismiss={clearSessionMessage}
            />
          )}

          {submitError && (
            <AlertBanner
              type="danger"
              message={submitError}
              onDismiss={() => setSubmitError(null)}
            />
          )}

          <form onSubmit={handleSubmit} noValidate>
            <div className="mb-3">
              <label htmlFor="login-correo" className="form-label fw-medium">
                Correo electrónico
              </label>
              <div className="input-group has-validation">
                <span className="input-group-text bg-light text-muted">
                  <i className="bi bi-envelope" aria-hidden="true" />
                </span>
                <input
                  id="login-correo"
                  type="email"
                  autoComplete="email"
                  className={`form-control ${errors.correo ? 'is-invalid' : ''}`}
                  placeholder="usuario@dominio.com"
                  value={correo}
                  onChange={(e) => {
                    setCorreo(e.target.value);
                    if (errors.correo) {
                      setErrors((prev) => ({ ...prev, correo: '' }));
                    }
                  }}
                  disabled={submitting}
                  autoFocus
                />
                {errors.correo && <div className="invalid-feedback">{errors.correo}</div>}
              </div>
            </div>

            <div className="mb-4">
              <label htmlFor="login-password" className="form-label fw-medium">
                Contraseña
              </label>
              <div className="input-group has-validation">
                <span className="input-group-text bg-light text-muted">
                  <i className="bi bi-lock" aria-hidden="true" />
                </span>
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  className={`form-control ${errors.password ? 'is-invalid' : ''}`}
                  placeholder="Ingrese su contraseña"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (errors.password) {
                      setErrors((prev) => ({ ...prev, password: '' }));
                    }
                  }}
                  disabled={submitting}
                />
                <button
                  type="button"
                  className="btn btn-outline-secondary"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                  title={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                  disabled={submitting}
                >
                  <i
                    className={`bi ${showPassword ? 'bi-eye-slash' : 'bi-eye'}`}
                    aria-hidden="true"
                  />
                </button>
                {errors.password && <div className="invalid-feedback">{errors.password}</div>}
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-primary w-100 py-2 fw-semibold"
              disabled={submitting}
            >
              {submitting ? (
                <>
                  <span className="spinner-border spinner-border-sm me-2" aria-hidden="true" />
                  Iniciando sesión...
                </>
              ) : (
                <>
                  <i className="bi bi-box-arrow-in-right me-2" aria-hidden="true" />
                  Iniciar sesión
                </>
              )}
            </button>
          </form>
        </div>

        <div className="bg-light border-top px-4 py-3 text-center small text-muted">
          Proyecto académico CUN · Ingeniería Web
        </div>
      </div>
    </div>
  );
}
