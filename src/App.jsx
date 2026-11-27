import { useEffect, useState, useCallback } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { api } from './api';
import { AuthCtx, ToastCtx, ThemeCtx } from './ctx';
import Sun from './Sun.jsx';
import Auth from './pages/Auth.jsx';
import Reset from './pages/Reset.jsx';
import Shell from './pages/Shell.jsx';
import Overview from './pages/Overview.jsx';
import Tasks from './pages/Tasks.jsx';
import Settings from './pages/Settings.jsx';
import Admin from './pages/Admin.jsx';

export default function App() {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);
  const [toasts, setToasts] = useState([]);
  const [theme, setTheme] = useState(() => localStorage.getItem('lumen_theme') || 'dark');

  useEffect(() => { document.documentElement.dataset.theme = theme; localStorage.setItem('lumen_theme', theme); }, [theme]);

  const toast = useCallback((msg, type = 'ok') => {
    const id = Math.random();
    setToasts((t) => [...t, { id, msg, type }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3500);
  }, []);

  const login = ({ token, user }) => { localStorage.setItem('lumen_token', token); setUser(user); };
  const logout = useCallback(() => { localStorage.removeItem('lumen_token'); setUser(null); }, []);

  // Restore session on page load
  useEffect(() => {
    if (!localStorage.getItem('lumen_token')) return setReady(true);
    api('/auth/me').then((d) => setUser(d.user)).catch(() => localStorage.removeItem('lumen_token')).finally(() => setReady(true));
  }, []);

  // Any API call that comes back 401 ends the session
  useEffect(() => {
    const expired = () => { logout(); toast('Your session ended. Log in again.', 'bad'); };
    window.addEventListener('lumen:expired', expired);
    return () => window.removeEventListener('lumen:expired', expired);
  }, [logout, toast]);

  if (!ready) return <><div className="sky" /><div className="boot"><Sun value={0.4} size={90} /></div></>;

  return (
    <ThemeCtx.Provider value={{ theme, setTheme }}>
      <ToastCtx.Provider value={toast}>
        <AuthCtx.Provider value={{ user, setUser, login, logout }}>
          <div className="sky" />
          <Routes>
            <Route path="/" element={user ? <Navigate to="/app" /> : <Auth />} />
            <Route path="/reset/:token" element={<Reset />} />
            <Route path="/app" element={user ? <Shell /> : <Navigate to="/" />}>
              <Route index element={<Overview />} />
              <Route path="tasks" element={<Tasks />} />
              <Route path="settings" element={<Settings />} />
              <Route path="admin" element={user?.role === 'admin' ? <Admin /> : <Navigate to="/app" />} />
            </Route>
            <Route path="*" element={<Navigate to="/" />} />
          </Routes>
          <div className="toasts" aria-live="polite">
            <AnimatePresence>
              {toasts.map((t) => (
                <motion.div key={t.id} className={'toast ' + t.type} layout initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ opacity: 0, x: 40 }}>{t.msg}</motion.div>
              ))}
            </AnimatePresence>
          </div>
        </AuthCtx.Provider>
      </ToastCtx.Provider>
    </ThemeCtx.Provider>
  );
}
