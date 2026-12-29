import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArcElement,
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Legend,
  LinearScale,
  Tooltip,
  type ChartOptions
} from 'chart.js';
import { Bar, Doughnut } from 'react-chartjs-2';
import { ApiClientError } from '../api/http';
import { getMaintenancesApi } from '../api/maintenances.api';
import { getVehiclesApi } from '../api/vehicles.api';
import { AlertBanner } from '../components/AlertBanner';
import { EmptyState } from '../components/EmptyState';
import { KpiCard } from '../components/KpiCard';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { StatusBadge } from '../components/StatusBadge';
import type { Maintenance } from '../types/maintenance';
import type { Vehicle } from '../types/vehicle';
import {
  centsToCostNumber,
  costStringToCents,
  formatCOP,
  formatDateCO,
  formatMonthLabel
} from '../utils/format';

ChartJS.register(ArcElement, BarElement, CategoryScale, LinearScale, Tooltip, Legend);

const doughnutOptions: ChartOptions<'doughnut'> = {
  responsive: true,
  maintainAspectRatio: false,
  cutout: '64%',
  plugins: {
    legend: {
      position: 'bottom',
      labels: {
        boxWidth: 12,
        padding: 16
      }
    }
  }
};

const barOptions: ChartOptions<'bar'> = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: {
      display: false
    },
    tooltip: {
      callbacks: {
        label: (ctx) => formatCOP(Number(ctx.parsed.y ?? 0))
      }
    }
  },
  scales: {
    y: {
      beginAtZero: true,
      ticks: {
        callback: (value) =>
          `$ ${Number(value).toLocaleString('es-CO', { maximumFractionDigits: 0 })}`
      }
    }
  }
};

export function DashboardPage() {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [maintenances, setMaintenances] = useState<Maintenance[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadData = useCallback(async (signal?: AbortSignal) => {
    setLoading(true);
    setError(null);
    try {
      const [vehiclesRes, maintenancesRes] = await Promise.all([
        getVehiclesApi(signal),
        getMaintenancesApi(signal)
      ]);
      setVehicles(vehiclesRes.data);
      setMaintenances(maintenancesRes.data);
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') return;
      setError(
        err instanceof ApiClientError
          ? err.message
          : 'No fue posible cargar los indicadores del dashboard.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    void loadData(controller.signal);
    return () => controller.abort();
  }, [loadData]);

  const metrics = useMemo(() => {
    const totalVehicles = vehicles.length;
    const activeVehicles = vehicles.filter((v) => v.estado === 'Activo').length;
    const inactiveVehicles = totalVehicles - activeVehicles;

    const totalMaintenances = maintenances.length;
    const pendingMaintenances = maintenances.filter((m) => m.estado === 'Pendiente').length;
    const completedMaintenances = maintenances.filter((m) => m.estado === 'Completado').length;
    const canceledMaintenances = maintenances.filter((m) => m.estado === 'Cancelado').length;

    const totalCostCents = maintenances.reduce(
      (sum, item) => sum + costStringToCents(item.costo),
      0n
    );

    const monthlyMap = new Map<string, bigint>();
    for (const item of maintenances) {
      const key = item.fecha.slice(0, 7);
      monthlyMap.set(key, (monthlyMap.get(key) ?? 0n) + costStringToCents(item.costo));
    }

    const sortedMonths = Array.from(monthlyMap.keys()).sort();

    const vehicleMap = new Map<number, Vehicle>();
    for (const vehicle of vehicles) {
      vehicleMap.set(vehicle.id_vehiculo, vehicle);
    }

    const latestMaintenances = [...maintenances]
      .sort((a, b) => {
        if (b.fecha !== a.fecha) return b.fecha.localeCompare(a.fecha);
        return b.id_mantenimiento - a.id_mantenimiento;
      })
      .slice(0, 6);

    return {
      totalVehicles,
      activeVehicles,
      inactiveVehicles,
      totalMaintenances,
      pendingMaintenances,
      completedMaintenances,
      canceledMaintenances,
      totalCostCents,
      monthlyLabels: sortedMonths.map(formatMonthLabel),
      monthlyValues: sortedMonths.map((key) =>
        centsToCostNumber(monthlyMap.get(key) ?? 0n)
      ),
      vehicleMap,
      latestMaintenances
    };
  }, [vehicles, maintenances]);

  if (loading) {
    return <LoadingSpinner message="Cargando indicadores reales de la flota..." />;
  }

  return (
    <div className="container-fluid px-0">
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-4">
        <div>
          <h2 className="h4 fw-bold mb-1">Resumen general</h2>
          <p className="text-muted small mb-0">
            Indicadores calculados en tiempo real desde la API REST.
          </p>
        </div>
        <button
          type="button"
          className="btn btn-outline-primary btn-sm"
          onClick={() => void loadData()}
        >
          <i className="bi bi-arrow-clockwise me-1" aria-hidden="true" />
          Actualizar datos
        </button>
      </div>

      {error && (
        <AlertBanner type="danger" message={error} onDismiss={() => setError(null)} />
      )}

      {/* Tarjetas KPI */}
      <div className="row g-3 mb-4">
        <div className="col-sm-6 col-xl-4">
          <KpiCard
            label="Total de vehículos"
            value={metrics.totalVehicles}
            icon="bi-truck"
            variant="navy"
          />
        </div>
        <div className="col-sm-6 col-xl-4">
          <KpiCard
            label="Vehículos activos"
            value={metrics.activeVehicles}
            icon="bi-check2-circle"
            variant="success"
          />
        </div>
        <div className="col-sm-6 col-xl-4">
          <KpiCard
            label="Total de mantenimientos"
            value={metrics.totalMaintenances}
            icon="bi-wrench-adjustable"
            variant="primary"
          />
        </div>
        <div className="col-sm-6 col-xl-4">
          <KpiCard
            label="Mantenimientos pendientes"
            value={metrics.pendingMaintenances}
            icon="bi-clock-history"
            variant="warning"
          />
        </div>
        <div className="col-sm-6 col-xl-4">
          <KpiCard
            label="Mantenimientos completados"
            value={metrics.completedMaintenances}
            icon="bi-patch-check"
            variant="success"
          />
        </div>
        <div className="col-sm-6 col-xl-4">
          <KpiCard
            label="Costo total de mantenimientos"
            value={formatCOP(metrics.totalCostCents)}
            icon="bi-cash-stack"
            variant="danger"
          />
        </div>
      </div>

      {/* Gráficos */}
      <div className="row g-3 mb-4">
        <div className="col-md-6 col-xl-4">
          <div className="surface-card p-3 p-md-4 h-100">
            <h3 className="h6 fw-semibold mb-3">Vehículos por estado</h3>
            {metrics.totalVehicles === 0 ? (
              <EmptyState
                icon="bi-pie-chart"
                title="Sin vehículos registrados"
                description="Cuando registre vehículos, verá su distribución por estado."
              />
            ) : (
              <div className="chart-container">
                <Doughnut
                  data={{
                    labels: ['Activos', 'Inactivos'],
                    datasets: [
                      {
                        data: [metrics.activeVehicles, metrics.inactiveVehicles],
                        backgroundColor: ['#16A34A', '#94A3B8'],
                        borderWidth: 2,
                        borderColor: '#FFFFFF'
                      }
                    ]
                  }}
                  options={doughnutOptions}
                />
              </div>
            )}
          </div>
        </div>

        <div className="col-md-6 col-xl-4">
          <div className="surface-card p-3 p-md-4 h-100">
            <h3 className="h6 fw-semibold mb-3">Mantenimientos por estado</h3>
            {metrics.totalMaintenances === 0 ? (
              <EmptyState
                icon="bi-pie-chart"
                title="Sin mantenimientos"
                description="Cuando registre mantenimientos, verá su estado aquí."
              />
            ) : (
              <div className="chart-container">
                <Doughnut
                  data={{
                    labels: ['Pendiente', 'Completado', 'Cancelado'],
                    datasets: [
                      {
                        data: [
                          metrics.pendingMaintenances,
                          metrics.completedMaintenances,
                          metrics.canceledMaintenances
                        ],
                        backgroundColor: ['#D97706', '#16A34A', '#DC2626'],
                        borderWidth: 2,
                        borderColor: '#FFFFFF'
                      }
                    ]
                  }}
                  options={doughnutOptions}
                />
              </div>
            )}
          </div>
        </div>

        <div className="col-12 col-xl-4">
          <div className="surface-card p-3 p-md-4 h-100">
            <h3 className="h6 fw-semibold mb-3">Costos por mes (COP)</h3>
            {metrics.monthlyLabels.length === 0 ? (
              <EmptyState
                icon="bi-bar-chart"
                title="Sin datos mensuales"
                description="Los costos mensuales se mostrarán al registrar mantenimientos."
              />
            ) : (
              <div className="chart-container">
                <Bar
                  data={{
                    labels: metrics.monthlyLabels,
                    datasets: [
                      {
                        label: 'Costo (COP)',
                        data: metrics.monthlyValues,
                        backgroundColor: '#2563EB',
                        borderRadius: 6
                      }
                    ]
                  }}
                  options={barOptions}
                />
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Tabla de últimos mantenimientos */}
      <div className="surface-card overflow-hidden">
        <div className="px-4 py-3 border-bottom d-flex flex-wrap align-items-center justify-content-between gap-2">
          <h3 className="h6 fw-semibold mb-0">Últimos mantenimientos</h3>
          <Link to="/mantenimientos" className="btn btn-sm btn-outline-primary">
            Ver todos
          </Link>
        </div>

        {metrics.latestMaintenances.length === 0 ? (
          <EmptyState
            icon="bi-clipboard-data"
            title="Aún no hay mantenimientos registrados"
            description="Registre primero un vehículo y luego agregue sus mantenimientos para visualizar la actividad reciente."
            action={
              <Link to="/vehiculos" className="btn btn-primary btn-sm">
                <i className="bi bi-plus-lg me-1" aria-hidden="true" />
                Ir a vehículos
              </Link>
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
                  <th className="text-end">Costo</th>
                  <th>Estado</th>
                </tr>
              </thead>
              <tbody>
                {metrics.latestMaintenances.map((item) => {
                  const vehicle = metrics.vehicleMap.get(item.id_vehiculo);
                  return (
                    <tr key={item.id_mantenimiento}>
                      <td className="text-nowrap tabular-nums">{formatDateCO(item.fecha)}</td>
                      <td>
                        {vehicle ? (
                          <Link
                            to={`/vehiculos/${vehicle.id_vehiculo}/historial`}
                            className="text-decoration-none"
                          >
                            <span className="plate-pill">{vehicle.placa}</span>
                          </Link>
                        ) : (
                          <span className="text-muted">ID #{item.id_vehiculo}</span>
                        )}
                      </td>
                      <td className="fw-medium">{item.tipo}</td>
                      <td className="text-truncate" style={{ maxWidth: 280 }}>
                        {item.descripcion}
                      </td>
                      <td className="text-end text-nowrap fw-semibold tabular-nums">
                        {formatCOP(item.costo)}
                      </td>
                      <td>
                        <StatusBadge status={item.estado} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
