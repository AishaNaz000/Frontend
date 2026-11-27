import { NavLink, Outlet } from 'react-router-dom';
import { useAuth, useTheme } from '../ctx';

export default function Shell() {
  const { user, logout } = useAuth();
  const { theme, setTheme } = useTheme();
  const links = [['/app', 'Overview', '◫'], ['/app/settings', 'Account settings', '⚙'], ...(user.role === 'admin' ? [['/app/admin', 'Administration', '⌘'] ] : [])];
  const initials = (user?.name || 'Student').trim().split(/\s+/).slice(0, 2).map(x => x[0]).join('').toUpperCase();
  return (
    <div className="shell registration-shell">
      <aside className="side">
        <div className="brand"><div className="brand-mark">R</div><div><b>REGISTRA</b><small>STUDENT PORTAL</small></div></div>
        <div className="side-label">MAIN MENU</div>
        <nav>{links.map(([to, label, icon]) => <NavLink key={to} to={to} end={to === '/app'}><span className="nav-icon">{icon}</span>{label}<span className="nav-arrow">↗</span></NavLink>)}</nav>
        <div className="side-campus"><div className="campus-symbol">✳</div><span className="campus-overline">A PLACE TO BEGIN</span><b>Every great story<br/>starts with a record.</b><small>Make each student feel seen from day one.</small><div className="campus-decoration">R.</div></div>
        <div className="side-profile"><div className="profile-avatar">{initials}</div><div className="side-profile-info"><b>{user.name}</b><small>{user.role === 'admin' ? 'Administrator' : 'Portal account'}</small></div><span className="online-dot"/></div>
        <div className="side-foot"><button className="ghost" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}><span>◐</span>{theme === 'dark' ? 'Light mode' : 'Dark mode'}</button><button className="ghost" onClick={logout}><span>↗</span>Sign out</button></div>
        <div className="side-version">REGISTRA <span>•</span> VERSION 1.0</div>
      </aside>
      <main className="content"><Outlet /></main>
    </div>
  );
}
