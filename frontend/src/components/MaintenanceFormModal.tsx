import { useEffect, useState, type FormEvent } from 'react';
import { ApiClientError } from '../api/http';
import type {
  CreateMaintenancePayload,
  Maintenance,
  MaintenanceStatus,
  UpdateMaintenancePayload
} from '../types/maintenance';
import type { Vehicle } from '../types/vehicle';
import { getTodayISO, normalizeDecimalCost } from '../utils/format';
import { validateMaintenanceForm } from '../utils/validators';
import { AlertBanner } from './AlertBanner';

interface MaintenanceFormModalProps {
  open: boolean;
  maintenance: Maintenance | null;
  vehicles: Vehicle[];
  defaultVehicleId?: number;
  onClose: () => void;
  onSubmit: (
    payload: CreateMaintenancePayload | UpdateMaintenancePayload,
    id?: number
  ) => Promise<void>;
}

const COMMON_TYPES = ['Preventivo', 'Correctivo', 'Revisión técnico-mecánica', 'Cambio de aceite', 'Frenos', 'Llantas'];

export function MaintenanceFormModal({
  open,
  maintenance,
  vehicles,
  defaultVehicleId,
  onClose,
  onSubmit
}: MaintenanceFormModalProps) {
  const isEditing = maintenance !== null;

  const [form, setForm] = useState({
    id_vehiculo: '',
    tipo: '',
    descripcion: '',
    fecha: getTodayISO(),
    kilometraje: '0',
    costo: '',
    estado: 'Pendiente' as MaintenanceStatus
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open) return;
    if (maintenance) {
      setForm({
        id_vehiculo: String(maintenance.id_vehiculo),
        tipo: maintenance.tipo,
        descripcion: maintenance.descripcion,
        fecha: maintenance.fecha,
        kilometraje: String(maintenance.kilometraje),
        costo: maintenance.costo,
        estado: maintenance.estado
      });
    } else {
      const initialVehicleId =
        defaultVehicleId !== undefined
          ? String(defaultVehicleId)
          : vehicles.length === 1
            ? String(vehicles[0].id_vehiculo)
            : '';
      const matchedVehicle = vehicles.find(
        (v) => String(v.id_vehiculo) === initialVehicleId
      );
      setForm({
        id_vehiculo: initialVehicleId,
        tipo: 'Preventivo',
        descripcion: '',
        fecha: getTodayISO(),
        kilometraje: matchedVehicle ? String(matchedVehicle.kilometraje) : '0',
        costo: '',
        estado: 'Pendiente'
      });
    }
    setErrors({});
    setServerError(null);
  }, [open, maintenance, defaultVehicleId, vehicles]);

  useEffect(() => {
    if (!open) return;
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape' && !submitting) {
        onClose();
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, submitting, onClose]);

  if (!open) {
    return null;
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setServerError(null);

    const validationErrors = validateMaintenanceForm(form, isEditing);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setErrors({});
    setSubmitting(true);

    try {
      const normalizedCost = normalizeDecimalCost(form.costo);
      if (isEditing) {
        const payload: UpdateMaintenancePayload = {
          id_vehiculo: Number(form.id_vehiculo),
          tipo: form.tipo.trim(),
          descripcion: form.descripcion.trim(),
          fecha: form.fecha.trim(),
          kilometraje: Number(form.kilometraje),
          costo: normalizedCost,
          estado: form.estado
        };
        await onSubmit(payload, maintenance.id_mantenimiento);
      } else {
        const payload: CreateMaintenancePayload = {
          id_vehiculo: Number(form.id_vehiculo),
          tipo: form.tipo.trim(),
          descripcion: form.descripcion.trim(),
          kilometraje: Number(form.kilometraje),
          costo: normalizedCost,
          estado: form.estado,
          ...(form.fecha.trim() ? { fecha: form.fecha.trim() } : {})
        };
        await onSubmit(payload);
      }
    } catch (error) {
      if (error instanceof ApiClientError) {
        setServerError(error.message);
      } else {
        setServerError('No fue posible guardar el mantenimiento. Intente nuevamente.');
      }
    } finally {
      setSubmitting(false);
    }
  }

  function updateField<K extends keyof typeof form>(key: K, value: (typeof form)[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }
  }

  return (
    <div
      className="cvp-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="maintenance-modal-title"
    >
      <div className="cvp-modal-dialog cvp-modal-md">
        <div className="px-4 py-3 border-bottom d-flex align-items-center justify-content-between">
          <h2 id="maintenance-modal-title" className="h5 mb-0 fw-semibold">
            {isEditing
              ? `Editar mantenimiento #${maintenance.id_mantenimiento}`
              : 'Registrar mantenimiento'}
          </h2>
          <button
            type="button"
            className="btn-close"
            aria-label="Cerrar ventana"
            onClick={onClose}
            disabled={submitting}
          />
        </div>

        <form onSubmit={handleSubmit} noValidate>
          <div className="cvp-modal-body">
            {serverError && (
              <AlertBanner
                type="danger"
                message={serverError}
                onDismiss={() => setServerError(null)}
              />
            )}

            <div className="row g-3">
              <div className="col-12">
                <label htmlFor="mnt-vehiculo" className="form-label fw-medium">
                  Vehículo <span className="text-danger">*</span>
                </label>
                <select
                  id="mnt-vehiculo"
                  className={`form-select ${errors.id_vehiculo ? 'is-invalid' : ''}`}
                  value={form.id_vehiculo}
                  onChange={(e) => updateField('id_vehiculo', e.target.value)}
                  disabled={submitting || vehicles.length === 0}
                >
                  <option value="">Seleccione un vehículo...</option>
                  {vehicles.map((vehicle) => (
                    <option key={vehicle.id_vehiculo} value={vehicle.id_vehiculo}>
                      {vehicle.placa} — {vehicle.marca} {vehicle.linea} ({vehicle.modelo})
                    </option>
                  ))}
                </select>
                {errors.id_vehiculo && (
                  <div className="invalid-feedback">{errors.id_vehiculo}</div>
                )}
              </div>

              <div className="col-sm-6">
                <label htmlFor="mnt-tipo" className="form-label fw-medium">
                  Tipo <span className="text-danger">*</span>
                </label>
                <input
                  id="mnt-tipo"
                  type="text"
                  list="mnt-tipos-sugeridos"
                  className={`form-control ${errors.tipo ? 'is-invalid' : ''}`}
                  placeholder="Ej: Preventivo"
                  maxLength={50}
                  value={form.tipo}
                  onChange={(e) => updateField('tipo', e.target.value)}
                  disabled={submitting}
                />
                <datalist id="mnt-tipos-sugeridos">
                  {COMMON_TYPES.map((item) => (
                    <option key={item} value={item} />
                  ))}
                </datalist>
                {errors.tipo && <div className="invalid-feedback">{errors.tipo}</div>}
              </div>

              <div className="col-sm-6">
                <label htmlFor="mnt-estado" className="form-label fw-medium">
                  Estado <span className="text-danger">*</span>
                </label>
                <select
                  id="mnt-estado"
                  className={`form-select ${errors.estado ? 'is-invalid' : ''}`}
                  value={form.estado}
                  onChange={(e) => updateField('estado', e.target.value as MaintenanceStatus)}
                  disabled={submitting}
                >
                  <option value="Pendiente">Pendiente</option>
                  <option value="Completado">Completado</option>
                  <option value="Cancelado">Cancelado</option>
                </select>
                {errors.estado && <div className="invalid-feedback">{errors.estado}</div>}
              </div>

              <div className="col-sm-4">
                <label htmlFor="mnt-fecha" className="form-label fw-medium">
                  Fecha {isEditing && <span className="text-danger">*</span>}
                </label>
                <input
                  id="mnt-fecha"
                  type="date"
                  className={`form-control ${errors.fecha ? 'is-invalid' : ''}`}
                  value={form.fecha}
                  onChange={(e) => updateField('fecha', e.target.value)}
                  disabled={submitting}
                />
                {errors.fecha && <div className="invalid-feedback">{errors.fecha}</div>}
              </div>

              <div className="col-sm-4">
                <label htmlFor="mnt-kilometraje" className="form-label fw-medium">
                  Kilometraje <span className="text-danger">*</span>
                </label>
                <input
                  id="mnt-kilometraje"
                  type="number"
                  className={`form-control ${errors.kilometraje ? 'is-invalid' : ''}`}
                  min={0}
                  max={2147483647}
                  step={1}
                  value={form.kilometraje}
                  onChange={(e) => updateField('kilometraje', e.target.value)}
                  disabled={submitting}
                />
                {errors.kilometraje && (
                  <div className="invalid-feedback">{errors.kilometraje}</div>
                )}
              </div>

              <div className="col-sm-4">
                <label htmlFor="mnt-costo" className="form-label fw-medium">
                  Costo (COP) <span className="text-danger">*</span>
                </label>
                <input
                  id="mnt-costo"
                  type="text"
                  inputMode="decimal"
                  className={`form-control tabular-nums ${errors.costo ? 'is-invalid' : ''}`}
                  placeholder="Ej: 175000.50"
                  value={form.costo}
                  onChange={(e) => updateField('costo', e.target.value)}
                  disabled={submitting}
                />
                {errors.costo && <div className="invalid-feedback">{errors.costo}</div>}
              </div>

              <div className="col-12">
                <label htmlFor="mnt-descripcion" className="form-label fw-medium">
                  Descripción <span className="text-danger">*</span>
                </label>
                <textarea
                  id="mnt-descripcion"
                  rows={3}
                  maxLength={1000}
                  className={`form-control ${errors.descripcion ? 'is-invalid' : ''}`}
                  placeholder="Describa las actividades realizadas o programadas..."
                  value={form.descripcion}
                  onChange={(e) => updateField('descripcion', e.target.value)}
                  disabled={submitting}
                />
                <div className="d-flex justify-content-between mt-1">
                  {errors.descripcion ? (
                    <div className="text-danger small">{errors.descripcion}</div>
                  ) : (
                    <span className="small text-muted">
                      El kilometraje del mantenimiento es independiente y no modifica el del vehículo.
                    </span>
                  )}
                  <span className="small text-muted tabular-nums">
                    {form.descripcion.length}/1000
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="px-4 py-3 bg-light border-top d-flex justify-content-end gap-2">
            <button
              type="button"
              className="btn btn-outline-secondary"
              onClick={onClose}
              disabled={submitting}
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={submitting || vehicles.length === 0}
            >
              {submitting ? (
                <>
                  <span className="spinner-border spinner-border-sm me-2" aria-hidden="true" />
                  Guardando...
                </>
              ) : isEditing ? (
                'Guardar cambios'
              ) : (
                'Registrar mantenimiento'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
