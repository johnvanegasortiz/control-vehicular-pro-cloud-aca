import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ApiClientError } from '../api/http';
import {
  createVehicleApi,
  deleteVehicleApi,
  getVehiclesApi,
  updateVehicleApi
} from '../api/vehicles.api';
import { AlertBanner } from '../components/AlertBanner';
import { ConfirmModal } from '../components/ConfirmModal';
import { EmptyState } from '../components/EmptyState';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { StatusBadge } from '../components/StatusBadge';
import { VehicleFormModal } from '../components/VehicleFormModal';
import type { Vehicle, VehiclePayload } from '../types/vehicle';
import { formatMileage } from '../utils/format';

export function VehiclesPage() {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'Activo' | 'Inactivo'>('ALL');
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'danger';
    message: string;
  } | null>(null);

  const [formOpen, setFormOpen] = useState(false);
  const [editingVehicle, setEditingVehicle] = useState<Vehicle | null>(null);

  const [vehicleToDelete, setVehicleToDelete] = useState<Vehicle | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadVehicles = useCallback(async (signal?: AbortSignal) => {
    setLoading(true);
    try {
      const response = await getVehiclesApi(signal);
      setVehicles(response.data);
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return;
      setFeedback({
        type: 'danger',
        message:
          error instanceof ApiClientError
            ? error.message
            : 'No fue posible consultar el listado de vehículos.'
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    void loadVehicles(controller.signal);
    return () => controller.abort();
  }, [loadVehicles]);

  const filteredVehicles = useMemo(() => {
    const term = search.trim().toLowerCase();
    return vehicles.filter((v) => {
      if (statusFilter !== 'ALL' && v.estado !== statusFilter) {
        return false;
      }
      if (!term) {
        return true;
      }
      return (
        v.placa.toLowerCase().includes(term) ||
        v.marca.toLowerCase().includes(term) ||
        v.linea.toLowerCase().includes(term)
      );
    });
  }, [vehicles, search, statusFilter]);

  async function handleSaveVehicle(payload: VehiclePayload, id?: number) {
    if (id !== undefined) {
      await updateVehicleApi(id, payload);
      setFeedback({
        type: 'success',
        message: `Vehículo ${payload.placa} actualizado correctamente.`
      });
    } else {
      await createVehicleApi(payload);
      setFeedback({
        type: 'success',
        message: `Vehículo ${payload.placa} registrado correctamente.`
      });
    }
    setFormOpen(false);
    setEditingVehicle(null);
    await loadVehicles();
  }

  async function handleConfirmDelete() {
    if (!vehicleToDelete) return;
    setDeleting(true);
    try {
      await deleteVehicleApi(vehicleToDelete.id_vehiculo);
      setFeedback({
        type: 'success',
        message: `Vehículo ${vehicleToDelete.placa} eliminado correctamente.`
      });
      setVehicleToDelete(null);
      await loadVehicles();
    } catch (error) {
      setFeedback({
        type: 'danger',
        message:
          error instanceof ApiClientError
            ? error.message
            : 'No fue posible eliminar el vehículo.'
      });
      setVehicleToDelete(null);
    } finally {
      setDeleting(false);
    }
  }

  function openCreateModal() {
    setEditingVehicle(null);
    setFormOpen(true);
  }

  function openEditModal(vehicle: Vehicle) {
    setEditingVehicle(vehicle);
    setFormOpen(true);
  }

  return (
    <div className="container-fluid px-0">
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-4">
        <div>
          <h2 className="h4 fw-bold mb-1">Vehículos</h2>
          <p className="text-muted small mb-0">
            Administre el parque automotor y consulte el historial de mantenimiento.
          </p>
        </div>
        <button type="button" className="btn btn-primary" onClick={openCreateModal}>
          <i className="bi bi-plus-lg me-2" aria-hidden="true" />
          Registrar vehículo
        </button>
      </div>

      {feedback && (
        <AlertBanner
          type={feedback.type}
          message={feedback.message}
          onDismiss={() => setFeedback(null)}
        />
      )}

      {/* Filtros */}
      <div className="surface-card p-3 mb-3">
        <div className="row g-2 align-items-end">
          <div className="col-md-6 col-lg-5">
            <label htmlFor="veh-search" className="form-label small fw-medium mb-1">
              Buscar
            </label>
            <div className="input-group">
              <span className="input-group-text bg-light">
                <i className="bi bi-search" aria-hidden="true" />
              </span>
              <input
                id="veh-search"
                type="search"
                className="form-control"
                placeholder="Buscar por placa, marca o línea..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>

          <div className="col-sm-6 col-md-3 col-lg-3">
            <label htmlFor="veh-status-filter" className="form-label small fw-medium mb-1">
              Estado
            </label>
            <select
              id="veh-status-filter"
              className="form-select"
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(e.target.value as 'ALL' | 'Activo' | 'Inactivo')
              }
            >
              <option value="ALL">Todos los estados</option>
              <option value="Activo">Activo</option>
              <option value="Inactivo">Inactivo</option>
            </select>
          </div>

          <div className="col-sm-6 col-md-3 col-lg-4 text-sm-end">
            <span className="small text-muted tabular-nums">
              {filteredVehicles.length} de {vehicles.length} vehículo(s)
            </span>
          </div>
        </div>
      </div>

      {/* Tabla */}
      <div className="surface-card overflow-hidden">
        {loading ? (
          <LoadingSpinner message="Consultando vehículos..." />
        ) : vehicles.length === 0 ? (
          <EmptyState
            icon="bi-truck"
            title="No hay vehículos registrados"
            description="Comience registrando el primer vehículo para habilitar la gestión de mantenimientos."
            action={
              <button type="button" className="btn btn-primary" onClick={openCreateModal}>
                <i className="bi bi-plus-lg me-1" aria-hidden="true" />
                Registrar primer vehículo
              </button>
            }
          />
        ) : filteredVehicles.length === 0 ? (
          <EmptyState
            icon="bi-search"
            title="Sin resultados"
            description="No se encontraron vehículos que coincidan con los criterios de búsqueda."
            action={
              <button
                type="button"
                className="btn btn-outline-secondary btn-sm"
                onClick={() => {
                  setSearch('');
                  setStatusFilter('ALL');
                }}
              >
                Limpiar filtros
              </button>
            }
          />
        ) : (
          <div className="table-responsive">
            <table className="table table-hover table-enterprise mb-0">
              <thead>
                <tr>
                  <th>Placa</th>
                  <th>Marca / Línea</th>
                  <th>Modelo</th>
                  <th>Color</th>
                  <th className="text-end">Kilometraje</th>
                  <th>Estado</th>
                  <th className="text-end">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {filteredVehicles.map((vehicle) => (
                  <tr key={vehicle.id_vehiculo}>
                    <td>
                      <span className="plate-pill">{vehicle.placa}</span>
                    </td>
                    <td>
                      <div className="fw-semibold">{vehicle.marca}</div>
                      <div className="small text-muted">{vehicle.linea}</div>
                    </td>
                    <td className="tabular-nums">{vehicle.modelo}</td>
                    <td>{vehicle.color}</td>
                    <td className="text-end text-nowrap tabular-nums">
                      {formatMileage(vehicle.kilometraje)}
                    </td>
                    <td>
                      <StatusBadge status={vehicle.estado} />
                    </td>
                    <td className="text-end text-nowrap">
                      <div className="btn-group btn-group-sm" role="group">
                        <Link
                          to={`/vehiculos/${vehicle.id_vehiculo}/historial`}
                          className="btn btn-outline-secondary"
                          title="Ver historial de mantenimientos"
                        >
                          <i className="bi bi-clock-history me-1 d-none d-xl-inline" aria-hidden="true" />
                          <span className="d-none d-xl-inline">Historial</span>
                          <i className="bi bi-clock-history d-xl-none" aria-hidden="true" />
                        </Link>
                        <button
                          type="button"
                          className="btn btn-outline-primary"
                          onClick={() => openEditModal(vehicle)}
                          title="Editar vehículo"
                          aria-label={`Editar vehículo ${vehicle.placa}`}
                        >
                          <i className="bi bi-pencil" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          className="btn btn-outline-danger"
                          onClick={() => setVehicleToDelete(vehicle)}
                          title="Eliminar vehículo"
                          aria-label={`Eliminar vehículo ${vehicle.placa}`}
                        >
                          <i className="bi bi-trash" aria-hidden="true" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <VehicleFormModal
        open={formOpen}
        vehicle={editingVehicle}
        onClose={() => {
          setFormOpen(false);
          setEditingVehicle(null);
        }}
        onSubmit={handleSaveVehicle}
      />

      <ConfirmModal
        open={vehicleToDelete !== null}
        title="Confirmar eliminación de vehículo"
        message={
          vehicleToDelete
            ? `¿Está seguro de que desea eliminar el vehículo ${vehicleToDelete.placa} (${vehicleToDelete.marca} ${vehicleToDelete.linea})? Esta acción es irreversible.`
            : ''
        }
        confirmLabel="Eliminar vehículo"
        loading={deleting}
        onConfirm={() => void handleConfirmDelete()}
        onCancel={() => setVehicleToDelete(null)}
      />
    </div>
  );
}
