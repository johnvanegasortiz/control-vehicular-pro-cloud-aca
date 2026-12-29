import type { MaintenanceStatus } from '../types/maintenance';
import type { VehicleStatus } from '../types/vehicle';

interface StatusBadgeProps {
  status: VehicleStatus | MaintenanceStatus;
}

const STATUS_STYLE: Record<
  VehicleStatus | MaintenanceStatus,
  { className: string; icon: string }
> = {
  Activo: {
    className: 'status-badge status-badge-success',
    icon: 'bi-check-circle-fill'
  },
  Inactivo: {
    className: 'status-badge status-badge-neutral',
    icon: 'bi-pause-circle-fill'
  },
  Pendiente: {
    className: 'status-badge status-badge-warning',
    icon: 'bi-clock-fill'
  },
  Completado: {
    className: 'status-badge status-badge-success',
    icon: 'bi-check-circle-fill'
  },
  Cancelado: {
    className: 'status-badge status-badge-danger',
    icon: 'bi-x-circle-fill'
  }
};

export function StatusBadge({ status }: StatusBadgeProps) {
  const config = STATUS_STYLE[status];

  return (
    <span className={config.className}>
      <i className={`bi ${config.icon}`} aria-hidden="true" />
      {status}
    </span>
  );
}
