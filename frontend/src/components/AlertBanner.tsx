export type AlertType = 'success' | 'danger' | 'warning' | 'info';

interface AlertBannerProps {
  type: AlertType;
  message: string;
  onDismiss?: () => void;
}

const ALERT_ICON: Record<AlertType, string> = {
  success: 'bi-check-circle-fill',
  danger: 'bi-exclamation-triangle-fill',
  warning: 'bi-exclamation-circle-fill',
  info: 'bi-info-circle-fill'
};

export function AlertBanner({ type, message, onDismiss }: AlertBannerProps) {
  return (
    <div
      className={`alert alert-${type} d-flex align-items-start justify-content-between gap-2 py-2 px-3 mb-3`}
      role={type === 'danger' ? 'alert' : 'status'}
      aria-live={type === 'danger' ? 'assertive' : 'polite'}
    >
      <div className="d-flex align-items-start gap-2">
        <i className={`bi ${ALERT_ICON[type]} mt-1 flex-shrink-0`} aria-hidden="true" />
        <span className="small">{message}</span>
      </div>
      {onDismiss && (
        <button
          type="button"
          className="btn-close flex-shrink-0"
          aria-label="Cerrar mensaje"
          onClick={onDismiss}
        />
      )}
    </div>
  );
}
