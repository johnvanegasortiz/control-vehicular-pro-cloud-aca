export type KpiVariant = 'primary' | 'success' | 'warning' | 'danger' | 'navy';

interface KpiCardProps {
  label: string;
  value: string | number;
  icon: string;
  variant: KpiVariant;
  subtitle?: string;
}

export function KpiCard({ label, value, icon, variant, subtitle }: KpiCardProps) {
  return (
    <div className="kpi-card d-flex align-items-start justify-content-between gap-3">
      <div className="min-w-0">
        <div className="small fw-medium text-muted mb-1">{label}</div>
        <div className="kpi-value text-truncate" title={String(value)}>
          {value}
        </div>
        {subtitle && (
          <div className="small text-muted mt-1">{subtitle}</div>
        )}
      </div>
      <span className={`kpi-icon kpi-icon-${variant}`} aria-hidden="true">
        <i className={`bi ${icon}`} />
      </span>
    </div>
  );
}
