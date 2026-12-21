import { NavLink, Outlet } from 'react-router-dom';
import {
  Home,
  LayoutDashboard,
  Calculator,
  GitCompareArrows,
  History,
  MessageSquareText,
  Zap,
} from 'lucide-react';
import './AppLayout.css';

function AppLayout() {
  const links = [
    { to: '/', label: 'Home', icon: Home },
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/analyzer', label: 'Cost Analyzer', icon: Calculator },
    { to: '/comparison', label: 'Model Comparison', icon: GitCompareArrows },
    { to: '/history', label: 'Usage History', icon: History },
    { to: '/request-demo', label: 'Request Demo', icon: MessageSquareText },
  ];

  return (
    <div className="app-shell">
      <header className="app-navbar">
        <NavLink to="/" className="app-logo">
          <span className="app-logo-icon"><Zap size={20} /></span>
          Token<span>Pilot</span>
        </NavLink>

        <nav className="app-nav-links">
          {links.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) =>
                `app-nav-link ${isActive ? 'active' : ''}`
              }
            >
              <Icon size={16} />
              {label}
            </NavLink>
          ))}
        </nav>
      </header>

      <div className="app-content">
        <Outlet />
      </div>
    </div>
  );
}

export default AppLayout;