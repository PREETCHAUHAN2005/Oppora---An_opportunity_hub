import { NavLink, Link, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Compass,
  Bookmark,
  KanbanSquare,
  CalendarDays,
  User,
  Settings,
  LogOut,
  X
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useOpportunities } from '../../context/OpportunityContext';
import '../../styles/components/Sidebar.css';

function Sidebar({ isOpen = false, onClose }) {
  const { user, logout } = useAuth();
  const { stats } = useOpportunities();
  const navigate = useNavigate();

  const userName = user?.name || 'Demo Student';
  const userInitial = userName.trim().charAt(0).toUpperCase();

  const navItems = [
    { label: 'Overview', to: '/dashboard', icon: LayoutDashboard },
    { label: 'Explore', to: '/explore', icon: Compass },
    { label: 'Saved', to: '/saved', icon: Bookmark, badge: stats?.savedCount || 0 },
    { label: 'Tracker', to: '/tracker', icon: KanbanSquare, badge: stats?.total || 0 },
    { label: 'Calendar', to: '/calendar', icon: CalendarDays },
    { label: 'Profile', to: '/profile', icon: User },
    { label: 'Settings', to: '/settings', icon: Settings }
  ];

  const handleLogout = () => {
    logout();
    if (onClose) onClose();
    navigate('/', { replace: true });
  };

  return (
    <>
      {isOpen && (
        <div
          className="sidebar__overlay"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        className={`sidebar ${isOpen ? 'sidebar--open' : ''}`}
        aria-label="Workspace sidebar"
      >
        <div className="sidebar__header">
          <Link
            to="/"
            className="sidebar__wordmark"
            onClick={onClose}
            aria-label="Oppora Home"
          >
            oppora.
          </Link>

          {onClose && (
            <button
              type="button"
              className="sidebar__close-btn"
              onClick={onClose}
              aria-label="Close sidebar"
            >
              <X size={20} />
            </button>
          )}
        </div>

        <div className="sidebar__section">
          <span className="sidebar__section-label">WORKSPACE</span>
          <nav className="sidebar__nav" aria-label="Workspace navigation">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={onClose}
                  className={({ isActive }) =>
                    `sidebar__nav-item ${isActive ? 'sidebar__nav-item--active' : ''}`
                  }
                >
                  <Icon size={18} className="sidebar__nav-icon" />
                  <span className="sidebar__nav-label">{item.label}</span>
                  {typeof item.badge === 'number' && item.badge > 0 && (
                    <span className="sidebar__nav-badge">{item.badge}</span>
                  )}
                </NavLink>
              );
            })}
          </nav>
        </div>

        <div className="sidebar__footer">
          <div className="sidebar__user">
            <div className="sidebar__user-avatar" aria-hidden="true">
              {userInitial}
            </div>
            <div className="sidebar__user-info">
              <span className="sidebar__user-name">{userName}</span>
              <span className="sidebar__user-workspace">Personal workspace</span>
            </div>
          </div>

          <button
            type="button"
            className="sidebar__logout-btn"
            onClick={handleLogout}
          >
            <LogOut size={16} />
            <span>Logout</span>
          </button>
        </div>
      </aside>
    </>
  );
}

export default Sidebar;
