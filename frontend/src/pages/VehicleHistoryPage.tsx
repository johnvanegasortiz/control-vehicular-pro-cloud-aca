import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ApiClientError } from '../api/http';
import {
  createMaintenanceApi,
  deleteMaintenanceApi,
  getMaintenancesByVehicleIdApi,
  updateMaintenanceApi
} from '../api/maintenances.api';
import { getVehicleByIdApi, getVehiclesApi } from '../api/vehicles.api';
import { AlertBanner } from '../components/AlertBanner';
import { ConfirmModal } from '../components/ConfirmModal';
import { EmptyState } from '../components/EmptyState';
import { KpiCard } from '../components/KpiCard';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { MaintenanceFormModal } from '../components/MaintenanceFormModal';
import { StatusBadge } from '../components/StatusBadge';
import type {
  CreateMaintenancePayload,
  Maintenance,
  UpdateMaintenancePayload
} from '../types/maintenance';
import type { Vehicle } from '../types/vehicle';
import { costStringToCents, formatCOP, formatDateCO, formatMileage } from '../utils/format';

export function VehicleHistoryPage() {
  const { id } = useParams<{ id: string }>();
  const vehicleId = Number(id);
  const isValidId = Number.isInteger(vehicleId) && vehicleId > 0;

  const [vehicle, setVehicle] = useState<Vehicle | null>(null);
  const [allVehicles, setAllVehicles] = useState<Vehicle[]>([]);
  const [history, setHistory] = useState<Maintenance[]>([]);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'danger';
    message: string;
  } | null>(null);

  const [formOpen, setFormOpen] = useState(false);
  const [editingMaintenance, setEditingMaintenance] = useState<Maintenance | null>(null);
  const [itemToDelete, setItemToDelete] = useState<Maintenance | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadData = useCallback(
    async (signal?: AbortSignal) => {
      if (!isValidId) {
        setLoading(false);
        setFeedback({
          type: 'danger',
          message: 'El identificador del vehículo no es válido.'
        });
        return;
      }

      setLoading(true);
      try {
        const [vehicleRes, historyRes, vehiclesRes] = await Promise.all([
          getVehicleByIdApi(vehicleId, signal),
          getMaintenancesByVehicleIdApi(vehicleId, signal),
          getVehiclesApi(signal)
        ]);
        setVehicle(vehicleRes.data);
        setHistory(historyRes.data);
        setAllVehicles(vehiclesRes.data);
      } catch (error) {
        if (error instanceof DOMException && error.name === 'AbortError') return;
        setFeedback({
          type: 'danger',
          message:
            error instanceof ApiClientError
              ? error.message
              : 'No fue posible consultar el historial del vehículo.'
        });
      } finally {
        setLoading(false);
      }
    },
    [vehicleId, isValidId]
  );

  useEffect(() => {
    const controller = new AbortController();
    void loadData(controller.signal);
    return () => controller.abort();
  }, [loadData]);

  const summary = useMemo(() => {
    const totalCostCents = history.reduce(
      (sum, item) => sum + costStringToCents(item.costo),
      0n
    );
    const pending = history.filter((item) => item.estado === 'Pendiente').length;
    const completed = history.filter((item) => item.estado === 'Completado').length;
    return { total: history.length, pending, completed, totalCostCents };
  }, [history]);

  async function handleSaveMaintenance(
    payload: CreateMaintenancePayload | UpdateMaintenancePayload,
    idMnt?: number
  ) {
    if (idMnt !== undefined) {
      await updateMaintenanceApi(idMnt, payload as UpdateMaintenancePayload);
      setFeedback({
        type: 'success',
        message: `Mantenimiento #${idMnt} actualizado correctamente.`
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

  if (loading) {
    return <LoadingSpinner message="Consultando historial del vehículo..." />;
  }

  return (
    <div className="container-fluid px-0">
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-4">
        <div className="d-flex align-items-center gap-2">
          <Link to="/vehiculos" className="btn btn-outline-secondary btn-sm">
            <i className="bi bi-arrow-left me-1" aria-hidden="true" />
            Volver
          </Link>
          <div>
            <h2 className="h4 fw-bold mb-0">
              Historial de mantenimientos
            </h2>
          </div>
        </div>
        {vehicle && (
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              setEditingMaintenance(null);
              setFormOpen(true);
            }}
          >
            <i className="bi bi-plus-lg me-2" aria-hidden="true" />
            Registrar mantenimiento
          </button>
        )}
      </div>

      {feedback && (
        <AlertBanner
          type={feedback.type}
          message={feedback.message}
          onDismiss={() => setFeedback(null)}
        />
      )}

      {!vehicle ? (
        <div className="surface-card">
          <EmptyState
            icon="bi-exclamation-circle"
            title="Vehículo no disponible"
            description="No se pudo cargar la información del vehículo solicitado."
            action={
              <Link to="/vehiculos" className="btn btn-primary btn-sm">
                Ir al listado de vehículos
              </Link>
            }
          />
        </div>
      ) : (
        <>
          {/* Ficha del vehículo */}
          <div className="surface-card p-3 p-md-4 mb-4">
            <div className="d-flex flex-wrap align-items-center justify-content-between gap-3">
              <div className="d-flex flex-wrap align-items-center gap-3">
                <span className="plate-pill fs-5 px-3 py-2">{vehicle.placa}</span>
                <div>
                  <div className="h5 mb-0 fw-bold">
                    {vehicle.marca} {vehicle.linea}
                  </div>
                  <div className="small text-muted">
                    Modelo {vehicle.modelo} · Color {vehicle.color} · Kilometraje actual:{' '}
                    <strong className="tabular-nums">
                      {formatMileage(vehicle.kilometraje)}
                    </strong>
                  </div>
                </div>
              </div>
              <StatusBadge status={vehicle.estado} />
            </div>
          </div>

          {/* Resumen KPI */}
          <div className="row g-3 mb-4">
            <div className="col-sm-6 col-xl-3">
              <KpiCard
                label="Total registros"
                value={summary.total}
                icon="bi-list-check"
                variant="primary"
              />
            </div>
            <div className="col-sm-6 col-xl-3">
              <KpiCard
                label="Pendientes"
                value={summary.pending}
                icon="bi-clock-history"
                variant="warning"
              />
            </div>
            <div className="col-sm-6 col-xl-3">
              <KpiCard
                label="Completados"
                value={summary.completed}
                icon="bi-check2-circle"
                variant="success"
              />
            </div>
            <div className="col-sm-6 col-xl-3">
              <KpiCard
                label="Costo acumulado"
                value={formatCOP(summary.totalCostCents)}
                icon="bi-cash-stack"
                variant="danger"
              />
            </div>
          </div>

          {/* Tabla de historial */}
          <div className="surface-card overflow-hidden">
            {history.length === 0 ? (
              <EmptyState
                icon="bi-wrench"
                title="Sin mantenimientos para este vehículo"
                description={`El vehículo ${vehicle.placa} aún no registra mantenimientos.`}
                action={
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() => {
                      setEditingMaintenance(null);
                      setFormOpen(true);
                    }}
                  >
                    <i className="bi bi-plus-lg me-1" aria-hidden="true" />
                    Agregar primer mantenimiento
                  </button>
                }
              />
            ) : (
              <div className="table-responsive">
                <table className="table table-hover table-enterprise mb-0">
                  <thead>
                    <tr>
                      <th>Fecha</th>
                      <th>Tipo</th>
                      <th>Descripción</th>
                      <th className="text-end">Kilometraje</th>
                      <th className="text-end">Costo</th>
                      <th>Estado</th>
                      <th className="text-end">Acciones</th>
                    </tr>
                  </thead>
                  <tbody>
                    {history.map((item) => (
                      <tr key={item.id_mantenimiento}>
                        <td className="text-nowrap tabular-nums">
                          {formatDateCO(item.fecha)}
                        </td>
                        <td className="fw-medium">{item.tipo}</td>
                        <td style={{ maxWidth: 320 }}>{item.descripcion}</td>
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
                              title="Editar mantenimiento"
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
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}

      <MaintenanceFormModal
        open={formOpen}
        maintenance={editingMaintenance}
        vehicles={allVehicles}
        defaultVehicleId={vehicle?.id_vehiculo}
        onClose={() => {
          setFormOpen(false);
          setEditingMaintenance(null);
        }}
        onSubmit={handleSaveMaintenance}
      />

      <ConfirmModal
        open={itemToDelete !== null}
        title="Confirmar eliminación"
        message={
          itemToDelete
            ? `¿Está seguro de que desea eliminar el mantenimiento #${itemToDelete.id_mantenimiento} (${itemToDelete.tipo})?`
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
