import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

const links = [
  { to: '/dashboard', label: 'Overview', roles: ['resident', 'staff', 'admin'] },
  { to: '/services', label: 'Home services', roles: ['resident', 'staff', 'admin'] },
  { to: '/bookings', label: 'Bookings', roles: ['resident', 'admin'] },
  { to: '/gate-verify', label: 'Gate pass desk', roles: ['staff', 'admin'] },
  { to: '/notices', label: 'Notices', roles: ['resident', 'staff', 'admin'] },
];

export default function AppLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const roleLabel = user.role[0].toUpperCase() + user.role.slice(1);

  function handleLogout() {
    logout();
    navigate('/login', { replace: true });
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <NavLink to="/dashboard" className="brand">
          <span className="brand-mark">S</span>
          <span>Society<span className="brand-light">Ease</span></span>
        </NavLink>
        <div className="sidebar-section">WORKSPACE</div>
        <nav className="sidebar-nav" aria-label="Main navigation">
          {links.filter((link) => link.roles.includes(user.role)).map((link) => (
            <NavLink key={link.to} to={link.to} className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              <span className="nav-indicator" />
              {link.label}
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="society-card">
            <span className="society-dot" />
            <div><strong>My Society</strong><small>Community portal</small></div>
          </div>
          <button className="logout-button" onClick={handleLogout}>↪ <span>Sign out</span></button>
        </div>
      </aside>
      <main className="main-panel">
        <header className="topbar">
          <div className="topbar-crumb">Society portal <span>/</span> <b>{roleLabel}</b></div>
          <div className="user-menu">
            <div className="user-avatar">{user.name?.slice(0, 1).toUpperCase()}</div>
            <div className="user-meta"><strong>{user.name}</strong><small>{roleLabel}</small></div>
          </div>
        </header>
        <div className="page-content"><Outlet /></div>
      </main>
    </div>
  );
}
