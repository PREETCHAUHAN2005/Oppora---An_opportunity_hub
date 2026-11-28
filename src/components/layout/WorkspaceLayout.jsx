import { useState } from 'react';
import { Navigate, Outlet, Link, useLocation } from 'react-router-dom';
import { Menu } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import Sidebar from './Sidebar';
import '../../styles/components/WorkspaceLayout.css';

function WorkspaceLayout() {
  const { isAuthenticated, loading } = useAuth();
  const [openForPath, setOpenForPath] = useState(null);
  const location = useLocation();

  const sidebarOpen = openForPath === location.pathname;

  if (loading) {
    return (
      <div className="workspace-layout__loading" role="status" aria-label="Loading workspace">
        <div className="workspace-layout__spinner" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return (
    <div className="workspace-layout">
      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setOpenForPath(null)}
      />

      <div className="workspace-layout__body">
        <header className="workspace-layout__mobile-bar">
          <button
            type="button"
            className="workspace-layout__menu-btn"
            onClick={() => setOpenForPath(location.pathname)}
            aria-label="Open workspace navigation"
            aria-expanded={sidebarOpen}
          >
            <Menu size={22} />
          </button>

          <Link to="/dashboard" className="workspace-layout__mobile-brand">
            oppora.
          </Link>
        </header>

        <main className="workspace-layout__main">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default WorkspaceLayout;
