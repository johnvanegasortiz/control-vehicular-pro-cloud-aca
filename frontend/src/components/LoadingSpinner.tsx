interface LoadingSpinnerProps {
  message?: string;
}

export function LoadingSpinner({ message = 'Cargando información...' }: LoadingSpinnerProps) {
  return (
    <div
      className="d-flex flex-column align-items-center justify-content-center py-5 text-muted"
      role="status"
      aria-live="polite"
    >
      <div className="spinner-border text-primary mb-3" aria-hidden="true" />
      <span className="small fw-medium">{message}</span>
    </div>
  );
}
