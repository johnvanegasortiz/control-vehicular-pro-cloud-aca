import type { ReactNode } from 'react';

interface EmptyStateProps {
  icon: string;
  title: string;
  description: string;
  action?: ReactNode;
}

export function EmptyState({ icon, title, description, action }: EmptyStateProps) {
  return (
    <div className="text-center py-5 px-3">
      <div
        className="d-inline-flex align-items-center justify-content-center rounded-circle bg-light text-muted mb-3"
        style={{ width: 64, height: 64, fontSize: '1.75rem' }}
        aria-hidden="true"
      >
        <i className={`bi ${icon}`} />
      </div>
      <h3 className="h6 fw-semibold mb-1">{title}</h3>
      <p className="text-muted small mb-3 mx-auto" style={{ maxWidth: 420 }}>
        {description}
      </p>
      {action}
    </div>
  );
}
