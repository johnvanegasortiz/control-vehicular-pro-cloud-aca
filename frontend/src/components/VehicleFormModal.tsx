import { useEffect, useState, type FormEvent } from 'react';
import { ApiClientError } from '../api/http';
import type { Vehicle, VehiclePayload, VehicleStatus } from '../types/vehicle';
import { validateVehicleForm } from '../utils/validators';
import { AlertBanner } from './AlertBanner';

interface VehicleFormModalProps {
  open: boolean;
  vehicle: Vehicle | null;
  onClose: () => void;
  onSubmit: (payload: VehiclePayload, id?: number) => Promise<void>;
}

const INITIAL_FORM = {
  placa: '',
  marca: '',
  linea: '',
  modelo: String(new Date().getFullYear()),
  color: '',
  kilometraje: '0',
  estado: 'Activo' as VehicleStatus
};

export function VehicleFormModal({
  open,
  vehicle,
  onClose,
  onSubmit
}: VehicleFormModalProps) {
  const isEditing = vehicle !== null;

  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open) return;
    if (vehicle) {
      setForm({
        placa: vehicle.placa,
        marca: vehicle.marca,
        linea: vehicle.linea,
        modelo: String(vehicle.modelo),
        color: vehicle.color,
        kilometraje: String(vehicle.kilometraje),
        estado: vehicle.estado
      });
    } else {
      setForm(INITIAL_FORM);
    }
    setErrors({});
    setServerError(null);
  }, [open, vehicle]);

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

    const validationErrors = validateVehicleForm(form);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setErrors({});
    setSubmitting(true);

    try {
      const payload: VehiclePayload = {
        placa: form.placa.trim().toUpperCase(),
        marca: form.marca.trim(),
        linea: form.linea.trim(),
        modelo: Number(form.modelo),
        color: form.color.trim(),
        kilometraje: Number(form.kilometraje),
        estado: form.estado
      };

      await onSubmit(payload, vehicle?.id_vehiculo);
    } catch (error) {
      if (error instanceof ApiClientError) {
        setServerError(error.message);
      } else {
        setServerError('No fue posible guardar el vehículo. Intente nuevamente.');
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
      aria-labelledby="vehicle-modal-title"
    >
      <div className="cvp-modal-dialog cvp-modal-md">
        <div className="px-4 py-3 border-bottom d-flex align-items-center justify-content-between">
          <h2 id="vehicle-modal-title" className="h5 mb-0 fw-semibold">
            {isEditing ? `Editar vehículo (${vehicle.placa})` : 'Registrar vehículo'}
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
              <div className="col-sm-6">
                <label htmlFor="veh-placa" className="form-label fw-medium">
                  Placa <span className="text-danger">*</span>
                </label>
                <input
                  id="veh-placa"
                  type="text"
                  className={`form-control text-uppercase ${errors.placa ? 'is-invalid' : ''}`}
                  placeholder="Ej: ABC123"
                  maxLength={10}
                  value={form.placa}
                  onChange={(e) => updateField('placa', e.target.value.toUpperCase())}
                  disabled={submitting}
                  autoFocus
                />
                {errors.placa && <div className="invalid-feedback">{errors.placa}</div>}
              </div>

              <div className="col-sm-6">
                <label htmlFor="veh-estado" className="form-label fw-medium">
                  Estado <span className="text-danger">*</span>
                </label>
                <select
                  id="veh-estado"
                  className={`form-select ${errors.estado ? 'is-invalid' : ''}`}
                  value={form.estado}
                  onChange={(e) => updateField('estado', e.target.value as VehicleStatus)}
                  disabled={submitting}
                >
                  <option value="Activo">Activo</option>
                  <option value="Inactivo">Inactivo</option>
                </select>
                {errors.estado && <div className="invalid-feedback">{errors.estado}</div>}
              </div>

              <div className="col-sm-6">
                <label htmlFor="veh-marca" className="form-label fw-medium">
                  Marca <span className="text-danger">*</span>
                </label>
                <input
                  id="veh-marca"
                  type="text"
                  className={`form-control ${errors.marca ? 'is-invalid' : ''}`}
                  placeholder="Ej: Renault"
                  maxLength={50}
                  value={form.marca}
                  onChange={(e) => updateField('marca', e.target.value)}
                  disabled={submitting}
                />
                {errors.marca && <div className="invalid-feedback">{errors.marca}</div>}
              </div>

              <div className="col-sm-6">
                <label htmlFor="veh-linea" className="form-label fw-medium">
                  Línea <span className="text-danger">*</span>
                </label>
                <input
                  id="veh-linea"
                  type="text"
                  className={`form-control ${errors.linea ? 'is-invalid' : ''}`}
                  placeholder="Ej: Logan"
                  maxLength={50}
                  value={form.linea}
                  onChange={(e) => updateField('linea', e.target.value)}
                  disabled={submitting}
                />
                {errors.linea && <div className="invalid-feedback">{errors.linea}</div>}
              </div>

              <div className="col-sm-4">
                <label htmlFor="veh-modelo" className="form-label fw-medium">
                  Modelo (año) <span className="text-danger">*</span>
                </label>
                <input
                  id="veh-modelo"
                  type="number"
                  className={`form-control ${errors.modelo ? 'is-invalid' : ''}`}
                  min={1900}
                  max={new Date().getFullYear() + 1}
                  step={1}
                  value={form.modelo}
                  onChange={(e) => updateField('modelo', e.target.value)}
                  disabled={submitting}
                />
                {errors.modelo && <div className="invalid-feedback">{errors.modelo}</div>}
              </div>

              <div className="col-sm-4">
                <label htmlFor="veh-color" className="form-label fw-medium">
                  Color <span className="text-danger">*</span>
                </label>
                <input
                  id="veh-color"
                  type="text"
                  className={`form-control ${errors.color ? 'is-invalid' : ''}`}
                  placeholder="Ej: Blanco"
                  maxLength={30}
                  value={form.color}
                  onChange={(e) => updateField('color', e.target.value)}
                  disabled={submitting}
                />
                {errors.color && <div className="invalid-feedback">{errors.color}</div>}
              </div>

              <div className="col-sm-4">
                <label htmlFor="veh-kilometraje" className="form-label fw-medium">
                  Kilometraje <span className="text-danger">*</span>
                </label>
                <input
                  id="veh-kilometraje"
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
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? (
                <>
                  <span className="spinner-border spinner-border-sm me-2" aria-hidden="true" />
                  Guardando...
                </>
              ) : isEditing ? (
                'Guardar cambios'
              ) : (
                'Registrar vehículo'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
