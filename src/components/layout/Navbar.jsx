import { useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { ArrowUpRight, Menu, X, LayoutDashboard } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import '../../styles/components/Navbar.css';

function Navbar() {
  const [openForLocation, setOpenForLocation] = useState(null);
  const { user, isAuthenticated } = useAuth();
  const location = useLocation();

  const locationKey = `${location.pathname}${location.hash}`;
  const mobileMenuOpen = openForLocation === locationKey;

  const userInitial = user?.name ? user.name.trim().charAt(0).toUpperCase() : 'S';

  const handleCategoriesClick = (e) => {
    setOpenForLocation(null);
    if (location.pathname === '/') {
      const el = document.getElementById('categories');
      if (el) {
        e.preventDefault();
        el.scrollIntoView({ behavior: 'smooth' });
        window.history.replaceState(null, '', '/#categories');
      }
    }
  };

  return (
    <header className="navbar">
      <div className="navbar__inner container">
        <Link to="/" className="navbar__brand" aria-label="Oppora Home — ABESEC Ghaziabad">
          <span className="navbar__logo-mark" aria-hidden="true">
            <ArrowUpRight size={18} strokeWidth={2.5} />
          </span>
          <span className="navbar__brand-copy">
            <span className="navbar__logo-text">oppora.</span>
            <span className="navbar__institution">ABESEC Ghaziabad</span>
          </span>
        </Link>

        <nav className="navbar__nav" aria-label="Main navigation">
          <NavLink
            to="/explore"
            className={({ isActive }) =>
              `navbar__link ${isActive ? 'navbar__link--active' : ''}`
            }
          >
            Explore
          </NavLink>
          <NavLink
            to="/#categories"
            onClick={handleCategoriesClick}
            className={() =>
              `navbar__link ${
                location.pathname === '/' && location.hash === '#categories'
                  ? 'navbar__link--active'
                  : ''
              }`
            }
          >
            Categories
          </NavLink>
          <NavLink
            to="/tracker"
            className={({ isActive }) =>
              `navbar__link ${isActive ? 'navbar__link--active' : ''}`
            }
          >
            My Tracker
          </NavLink>
        </nav>

        <div className="navbar__actions">
          {isAuthenticated ? (
            <>
              <NavLink
                to="/dashboard"
                className={({ isActive }) =>
                  `navbar__dashboard-btn ${isActive ? 'navbar__dashboard-btn--active' : ''}`
                }
              >
                <LayoutDashboard size={16} />
                <span>Dashboard</span>
              </NavLink>
              <Link
                to="/profile"
                className="navbar__avatar"
                title={user?.name || 'Profile'}
                aria-label={`Profile for ${user?.name || 'Student'}`}
              >
                {userInitial}
              </Link>
            </>
          ) : (
            <>
              <Link to="/login" className="navbar__login-link">
                Log in
              </Link>
              <Link to="/signup" className="navbar__cta-btn">
                Get started
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          className="navbar__hamburger"
          onClick={() =>
            setOpenForLocation((prev) => (prev === locationKey ? null : locationKey))
          }
          aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={mobileMenuOpen}
          aria-controls="navbar-mobile-menu"
        >
          {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {mobileMenuOpen && (
        <div id="navbar-mobile-menu" className="navbar__mobile-menu">
          <nav className="navbar__mobile-nav" aria-label="Mobile navigation">
            <NavLink
              to="/explore"
              className={({ isActive }) =>
                `navbar__mobile-link ${isActive ? 'navbar__mobile-link--active' : ''}`
              }
            >
              Explore
            </NavLink>
            <NavLink
              to="/#categories"
              onClick={handleCategoriesClick}
              className={() =>
                `navbar__mobile-link ${
                  location.pathname === '/' && location.hash === '#categories'
                    ? 'navbar__mobile-link--active'
                    : ''
                }`
              }
            >
              Categories
            </NavLink>
            <NavLink
              to="/tracker"
              className={({ isActive }) =>
                `navbar__mobile-link ${isActive ? 'navbar__mobile-link--active' : ''}`
              }
            >
              My Tracker
            </NavLink>
          </nav>

          <div className="navbar__mobile-actions">
            {isAuthenticated ? (
              <Link to="/dashboard" className="navbar__mobile-cta">
                <LayoutDashboard size={16} />
                <span>Go to Dashboard</span>
              </Link>
            ) : (
              <>
                <Link to="/login" className="navbar__mobile-login">
                  Log in
                </Link>
                <Link to="/signup" className="navbar__mobile-cta">
                  Get started
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}

export default Navbar;
