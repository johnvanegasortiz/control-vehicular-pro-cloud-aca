import { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function getModuleTitle(pathname: string): string {
  if (pathname.startsWith('/vehiculos/') && pathname.endsWith('/historial')) {
    return 'Historial de Mantenimientos';
  }
  if (pathname.startsWith('/vehiculos')) {
    return 'Gestión de Vehículos';
  }
  if (pathname.startsWith('/mantenimientos')) {
    return 'Gestión de Mantenimientos';
  }
  return 'Dashboard';
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) {
    return 'U';
  }
  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

export function AdminLayout() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  const moduleTitle = getModuleTitle(location.pathname);

  useEffect(() => {
    setMobileOpen(false);
    setUserMenuOpen(false);
  }, [location.pathname]);

  function handleLogout() {
    logout();
    navigate('/login', { replace: true });
  }

  function handleToggleSidebar() {
    if (window.innerWidth < 992) {
      setMobileOpen((prev) => !prev);
    } else {
      setCollapsed((prev) => !prev);
    }
  }

  const sidebarClasses = [
    'app-sidebar',
    collapsed ? 'collapsed' : '',
    mobileOpen ? 'mobile-open' : ''
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className="app-shell">
      {mobileOpen && (
        <div
          className="sidebar-backdrop d-lg-none"
          onClick={() => setMobileOpen(false)}
          aria-hidden="true"
        />
      )}

      <aside className={sidebarClasses} aria-label="Navegación principal">
        <div className="sidebar-brand">
          <span className="sidebar-brand-icon" aria-hidden="true">
            <i className="bi bi-car-front-fill" />
          </span>
          {!collapsed && (
            <div className="overflow-hidden">
              <div className="fw-bold text-white lh-sm text-truncate">
                Control Vehicular
              </div>
              <div className="small text-secondary lh-sm text-truncate">
                Pro Cloud ACA v1.0
              </div>
            </div>
          )}
        </div>

        <nav className="sidebar-nav">
          <NavLink
            to="/dashboard"
            className={({ isActive }) =>
              `sidebar-link ${isActive ? 'active' : ''}`
            }
            title="Dashboard"
          >
            <i className="bi bi-speedometer2" aria-hidden="true" />
            {!collapsed && <span>Dashboard</span>}
          </NavLink>

          <NavLink
            to="/vehiculos"
            className={({ isActive }) =>
              `sidebar-link ${isActive ? 'active' : ''}`
            }
            title="Vehículos"
          >
            <i className="bi bi-truck" aria-hidden="true" />
            {!collapsed && <span>Vehículos</span>}
          </NavLink>

          <NavLink
            to="/mantenimientos"
            className={({ isActive }) =>
              `sidebar-link ${isActive ? 'active' : ''}`
            }
            title="Mantenimientos"
          >
            <i className="bi bi-wrench-adjustable-circle" aria-hidden="true" />
            {!collapsed && <span>Mantenimientos</span>}
          </NavLink>
        </nav>

        <div className="sidebar-footer">
          <button
            type="button"
            className="sidebar-link text-danger-emphasis"
            onClick={handleLogout}
            title="Cerrar sesión"
          >
            <i className="bi bi-box-arrow-right text-danger" aria-hidden="true" />
            {!collapsed && <span className="text-light">Cerrar sesión</span>}
          </button>
        </div>
      </aside>

      <div className={`app-main ${collapsed ? 'sidebar-collapsed' : ''}`}>
        <header className="app-topbar">
          <div className="d-flex align-items-center gap-3 min-w-0">
            <button
              type="button"
              className="btn btn-light border btn-sm"
              onClick={handleToggleSidebar}
              aria-label="Contraer o expandir menú lateral"
              title="Contraer o expandir menú lateral"
            >
              <i className="bi bi-list fs-5 lh-1" aria-hidden="true" />
            </button>
            <h1 className="h5 mb-0 fw-semibold text-truncate">{moduleTitle}</h1>
          </div>

          <div className="position-relative">
            <button
              type="button"
              className="btn btn-light border-0 d-flex align-items-center gap-2 py-1 px-2"
              onClick={() => setUserMenuOpen((prev) => !prev)}
              aria-expanded={userMenuOpen}
              aria-haspopup="menu"
            >
              <span className="user-avatar" aria-hidden="true">
                {getInitials(user?.nombre ?? 'U')}
              </span>
              <span className="d-none d-sm-inline fw-medium text-dark text-truncate" style={{ maxWidth: 180 }}>
                {user?.nombre ?? 'Usuario'}
              </span>
              <i className="bi bi-chevron-down small text-muted" aria-hidden="true" />
            </button>

            {userMenuOpen && (
              <>
                <div
                  className="position-fixed top-0 start-0 w-100 h-100"
                  style={{ zIndex: 1025 }}
                  onClick={() => setUserMenuOpen(false)}
                  aria-hidden="true"
                />
                <div
                  className="dropdown-menu dropdown-menu-end show shadow-sm border mt-2"
                  role="menu"
                  style={{ right: 0, minWidth: 220, zIndex: 1030 }}
                >
                  <div className="px-3 py-2 border-bottom">
                    <div className="fw-semibold text-truncate">{user?.nombre}</div>
                    <div className="small text-muted text-truncate">{user?.correo}</div>
                  </div>
                  <button
                    type="button"
                    className="dropdown-item d-flex align-items-center gap-2 text-danger py-2"
                    onClick={handleLogout}
                    role="menuitem"
                  >
                    <i className="bi bi-box-arrow-right" aria-hidden="true" />
                    Cerrar sesión
                  </button>
                </div>
              </>
            )}
          </div>
        </header>

        <main className="app-content">
          <Outlet />
        </main>

        <footer className="app-footer d-flex flex-wrap justify-content-between gap-2">
          <span>Control Vehicular Pro Cloud ACA v1.0 — Proyecto académico CUN.</span>
          <span className="text-muted">Ingeniería Web</span>
        </footer>
      </div>
    </div>
  );
}
