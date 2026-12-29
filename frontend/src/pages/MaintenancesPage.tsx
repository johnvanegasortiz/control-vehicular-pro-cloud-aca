import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ApiClientError } from '../api/http';
import {
  createMaintenanceApi,
  deleteMaintenanceApi,
  getMaintenancesApi,
  updateMaintenanceApi
} from '../api/maintenances.api';
import { getVehiclesApi } from '../api/vehicles.api';
import { AlertBanner } from '../components/AlertBanner';
import { ConfirmModal } from '../components/ConfirmModal';
import { EmptyState } from '../components/EmptyState';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { MaintenanceFormModal } from '../components/MaintenanceFormModal';
import { StatusBadge } from '../components/StatusBadge';
import type {
  CreateMaintenancePayload,
  Maintenance,
  MaintenanceStatus,
  UpdateMaintenancePayload
} from '../types/maintenance';
import type { Vehicle } from '../types/vehicle';
import { formatCOP, formatDateCO, formatMileage } from '../utils/format';

export function MaintenancesPage() {
  const [maintenances, setMaintenances] = useState<Maintenance[]>([]);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [vehicleFilter, setVehicleFilter] = useState<string>('ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | MaintenanceStatus>('ALL');
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'danger';
    message: string;
  } | null>(null);

  const [formOpen, setFormOpen] = useState(false);
  const [editingMaintenance, setEditingMaintenance] = useState<Maintenance | null>(null);
  const [itemToDelete, setItemToDelete] = useState<Maintenance | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadData = useCallback(async (signal?: AbortSignal) => {
    setLoading(true);
    try {
      const [vehiclesRes, maintenancesRes] = await Promise.all([
        getVehiclesApi(signal),
        getMaintenancesApi(signal)
      ]);
      setVehicles(vehiclesRes.data);
      setMaintenances(maintenancesRes.data);
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return;
      setFeedback({
        type: 'danger',
        message:
          error instanceof ApiClientError
            ? error.message
            : 'No fue posible consultar los mantenimientos.'
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    void loadData(controller.signal);
    return () => controller.abort();
  }, [loadData]);

  const vehicleMap = useMemo(() => {
    const map = new Map<number, Vehicle>();
    for (const v of vehicles) {
      map.set(v.id_vehiculo, v);
    }
    return map;
  }, [vehicles]);

  const filteredMaintenances = useMemo(() => {
    const term = search.trim().toLowerCase();
    return maintenances.filter((m) => {
      if (vehicleFilter !== 'ALL' && String(m.id_vehiculo) !== vehicleFilter) {
        return false;
      }
      if (statusFilter !== 'ALL' && m.estado !== statusFilter) {
        return false;
      }
      if (!term) {
        return true;
      }
      const v = vehicleMap.get(m.id_vehiculo);
      return (
        m.tipo.toLowerCase().includes(term) ||
        m.descripcion.toLowerCase().includes(term) ||
        (v?.placa.toLowerCase().includes(term) ?? false) ||
        (v?.marca.toLowerCase().includes(term) ?? false) ||
        (v?.linea.toLowerCase().includes(term) ?? false)
      );
    });
  }, [maintenances, vehicleFilter, statusFilter, search, vehicleMap]);

  async function handleSaveMaintenance(
    payload: CreateMaintenancePayload | UpdateMaintenancePayload,
    id?: number
  ) {
    if (id !== undefined) {
      await updateMaintenanceApi(id, payload as UpdateMaintenancePayload);
      setFeedback({
        type: 'success',
        message: `Mantenimiento #${id} actualizado correctamente.`
      });
    } else {
      await createMaintenanceApi(payload as CreateMaintenancePayload);
      setFeedback({
        type: 'success',
        message: 'Mantenimiento registrado correctamente.'
      });
    }
    setFormOpen(false);
    setEditingMaintenance(null);
    await loadData();
  }

  async function handleConfirmDelete() {
    if (!itemToDelete) return;
    setDeleting(true);
    try {
      await deleteMaintenanceApi(itemToDelete.id_mantenimiento);
      setFeedback({
        type: 'success',
        message: `Mantenimiento #${itemToDelete.id_mantenimiento} eliminado correctamente.`
      });
      setItemToDelete(null);
      await loadData();
    } catch (error) {
      setFeedback({
        type: 'danger',
        message:
          error instanceof ApiClientError
            ? error.message
            : 'No fue posible eliminar el mantenimiento.'
      });
      setItemToDelete(null);
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="container-fluid px-0">
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-4">
        <div>
          <h2 className="h4 fw-bold mb-1">Mantenimientos</h2>
          <p className="text-muted small mb-0">
            Controle intervenciones preventivas, correctivas y costos por vehículo.
          </p>
        </div>
        <button
          type="button"
          className="btn btn-primary"
          disabled={vehicles.length === 0}
          onClick={() => {
            setEditingMaintenance(null);
            setFormOpen(true);
          }}
          title={
            vehicles.length === 0
              ? 'Primero registre al menos un vehículo'
              : 'Registrar mantenimiento'
          }
        >
          <i className="bi bi-plus-lg me-2" aria-hidden="true" />
          Registrar mantenimiento
        </button>
      </div>

      {feedback && (
        <AlertBanner
          type={feedback.type}
          message={feedback.message}
          onDismiss={() => setFeedback(null)}
        />
      )}

      {!loading && vehicles.length === 0 && (
        <AlertBanner
          type="info"
          message="Aún no existen vehículos registrados. Primero debe registrar un vehículo para poder crear mantenimientos."
        />
      )}

      {/* Filtros */}
      <div className="surface-card p-3 mb-3">
        <div className="row g-2 align-items-end">
          <div className="col-lg-4">
            <label htmlFor="mnt-search" className="form-label small fw-medium mb-1">
              Buscar
            </label>
            <div className="input-group">
              <span className="input-group-text bg-light">
                <i className="bi bi-search" aria-hidden="true" />
              </span>
              <input
                id="mnt-search"
                type="search"
                className="form-control"
                placeholder="Tipo, descripción, placa..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>

          <div className="col-sm-6 col-lg-3">
            <label htmlFor="mnt-vehicle-filter" className="form-label small fw-medium mb-1">
              Vehículo
            </label>
            <select
              id="mnt-vehicle-filter"
              className="form-select"
              value={vehicleFilter}
              onChange={(e) => setVehicleFilter(e.target.value)}
            >
              <option value="ALL">Todos los vehículos</option>
              {vehicles.map((v) => (
                <option key={v.id_vehiculo} value={String(v.id_vehiculo)}>
                  {v.placa} — {v.marca} {v.linea}
                </option>
              ))}
            </select>
          </div>

          <div className="col-sm-6 col-lg-3">
            <label htmlFor="mnt-status-filter" className="form-label small fw-medium mb-1">
              Estado
            </label>
            <select
              id="mnt-status-filter"
              className="form-select"
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(e.target.value as 'ALL' | MaintenanceStatus)
              }
            >
              <option value="ALL">Todos los estados</option>
              <option value="Pendiente">Pendiente</option>
              <option value="Completado">Completado</option>
              <option value="Cancelado">Cancelado</option>
            </select>
          </div>

          <div className="col-lg-2 text-lg-end">
            <span className="small text-muted tabular-nums">
              {filteredMaintenances.length} de {maintenances.length}
            </span>
          </div>
        </div>
      </div>

      {/* Tabla */}
      <div className="surface-card overflow-hidden">
        {loading ? (
          <LoadingSpinner message="Consultando mantenimientos..." />
        ) : vehicles.length === 0 ? (
          <EmptyState
            icon="bi-truck"
            title="Registre primero un vehículo"
            description="Para registrar y gestionar mantenimientos es necesario contar con al menos un vehículo en el sistema."
            action={
              <Link to="/vehiculos" className="btn btn-primary">
                <i className="bi bi-plus-lg me-1" aria-hidden="true" />
                Ir a Vehículos
              </Link>
            }
          />
        ) : maintenances.length === 0 ? (
          <EmptyState
            icon="bi-wrench-adjustable-circle"
            title="No hay mantenimientos registrados"
            description="Agregue el primer mantenimiento preventivo o correctivo para llevar el historial de su flota."
            action={
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  setEditingMaintenance(null);
                  setFormOpen(true);
                }}
              >
                <i className="bi bi-plus-lg me-1" aria-hidden="true" />
                Registrar primer mantenimiento
              </button>
            }
          />
        ) : filteredMaintenances.length === 0 ? (
          <EmptyState
            icon="bi-search"
            title="Sin resultados"
            description="No hay mantenimientos que coincidan con los filtros aplicados."
            action={
              <button
                type="button"
                className="btn btn-outline-secondary btn-sm"
                onClick={() => {
                  setSearch('');
                  setVehicleFilter('ALL');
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
                  <th>Fecha</th>
                  <th>Vehículo</th>
                  <th>Tipo</th>
                  <th>Descripción</th>
                  <th className="text-end">Kilometraje</th>
                  <th className="text-end">Costo</th>
                  <th>Estado</th>
                  <th className="text-end">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {filteredMaintenances.map((item) => {
                  const vehicle = vehicleMap.get(item.id_vehiculo);
                  return (
                    <tr key={item.id_mantenimiento}>
                      <td className="text-nowrap tabular-nums">
                        {formatDateCO(item.fecha)}
                      </td>
                      <td>
                        {vehicle ? (
                          <Link
                            to={`/vehiculos/${vehicle.id_vehiculo}/historial`}
                            className="text-decoration-none d-inline-flex flex-column"
                          >
                            <span className="plate-pill">{vehicle.placa}</span>
                            <span className="small text-muted mt-1">
                              {vehicle.marca} {vehicle.linea}
                            </span>
                          </Link>
                        ) : (
                          <span className="text-muted">ID #{item.id_vehiculo}</span>
                        )}
                      </td>
                      <td className="fw-medium">{item.tipo}</td>
                      <td style={{ maxWidth: 260 }}>
                        <div className="text-truncate" title={item.descripcion}>
                          {item.descripcion}
                        </div>
                      </td>
                      <td className="text-end text-nowrap tabular-nums">
                        {formatMileage(item.kilometraje)}
                      </td>
                      <td className="text-end text-nowrap fw-semibold tabular-nums">
                        {formatCOP(item.costo)}
                      </td>
                      <td>
                        <StatusBadge status={item.estado} />
                      </td>
                      <td className="text-end text-nowrap">
                        <div className="btn-group btn-group-sm" role="group">
                          <button
                            type="button"
                            className="btn btn-outline-primary"
                            onClick={() => {
                              setEditingMaintenance(item);
                              setFormOpen(true);
                            }}
                            title="Editar o reasignar mantenimiento"
                            aria-label={`Editar mantenimiento #${item.id_mantenimiento}`}
                          >
                            <i className="bi bi-pencil" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            className="btn btn-outline-danger"
                            onClick={() => setItemToDelete(item)}
                            title="Eliminar mantenimiento"
                            aria-label={`Eliminar mantenimiento #${item.id_mantenimiento}`}
                          >
                            <i className="bi bi-trash" aria-hidden="true" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <MaintenanceFormModal
        open={formOpen}
        maintenance={editingMaintenance}
        vehicles={vehicles}
        defaultVehicleId={
          vehicleFilter !== 'ALL' ? Number(vehicleFilter) : undefined
        }
        onClose={() => {
          setFormOpen(false);
          setEditingMaintenance(null);
        }}
        onSubmit={handleSaveMaintenance}
      />

      <ConfirmModal
        open={itemToDelete !== null}
        title="Confirmar eliminación de mantenimiento"
        message={
          itemToDelete
            ? `¿Está seguro de que desea eliminar el mantenimiento #${itemToDelete.id_mantenimiento} (${itemToDelete.tipo})? Esta acción es irreversible.`
            : ''
        }
        confirmLabel="Eliminar mantenimiento"
        loading={deleting}
        onConfirm={() => void handleConfirmDelete()}
        onCancel={() => setItemToDelete(null)}
      />
    </div>
  );
}
