import { useState } from 'react';
import { api, fmt, device } from '../api';
import { useAuth, useToast, useTheme } from '../ctx';

export default function Settings() {
  const { user, setUser, login, logout } = useAuth();
  const toast = useToast();
  const { theme, setTheme } = useTheme();
  const [name, setName] = useState(user.name);
  const [pw, setPw] = useState({ current: '', next: '' });
  const [del, setDel] = useState(null); // null = closed, string = password being typed

  const run = async (fn, okMsg) => { try { await fn(); if (okMsg) toast(okMsg); } catch (x) { toast(x.message, 'bad'); } };

  const saveName = (e) => { e.preventDefault(); run(async () => setUser((await api('/auth/profile', { method: 'PATCH', body: { name } })).user), 'Name updated'); };
  const savePw = (e) => { e.preventDefault(); run(async () => { login(await api('/auth/password', { method: 'PATCH', body: pw })); setPw({ current: '', next: '' }); }, 'Password changed. Other devices were logged out.'); };
  const logoutAll = () => run(async () => login(await api('/auth/logout-all', { method: 'POST' })), 'Logged out of all other devices');
  const delAccount = (e) => { e.preventDefault(); run(async () => { await api('/auth/account', { method: 'DELETE', body: { password: del } }); logout(); }); };

  return (
    <div className="stack">
      <h1>Settings</h1>

      <section className="card">
        <h3>This device</h3>
        <div className="actions">
          <button className="ghost" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}>Switch to {theme === 'dark' ? 'light' : 'dark'} mode</button>
          <button className="ghost" onClick={logout}>Log out</button>
        </div>
      </section>

      <form className="card form" onSubmit={saveName}>
        <h3>Profile</h3>
        <label className="field"><input placeholder=" " value={name} onChange={(e) => setName(e.target.value)} /><span>Full name</span></label>
        <p className="mute small">Signed in as {user.email}. Member since {fmt(user.createdAt)}.</p>
        <button className="btn inline">Save name</button>
      </form>

      <form className="card form" onSubmit={savePw}>
        <h3>Change password</h3>
        <label className="field"><input type="password" placeholder=" " autoComplete="current-password" value={pw.current} onChange={(e) => setPw({ ...pw, current: e.target.value })} /><span>Current password</span></label>
        <label className="field"><input type="password" placeholder=" " autoComplete="new-password" value={pw.next} onChange={(e) => setPw({ ...pw, next: e.target.value })} /><span>New password</span></label>
        <button className="btn inline">Change password</button>
      </form>

      <section className="card">
        <h3>Sign-in activity</h3>
        {user.loginHistory.map((l, i) => (
          <div className="row" key={i}><span className="grow">{fmt(l.at)}</span><span>{device(l.device)}</span><small className="mute">{l.ip}</small></div>
        ))}
        <button className="ghost" onClick={logoutAll}>Log out of all other devices</button>
      </section>

      <section className="card danger-zone">
        <h3>Delete account</h3>
        <p className="mute small">This removes your account and all your tasks for good.</p>
        {del === null ? <button className="ghost danger" onClick={() => setDel('')}>Delete my account</button> : (
          <form className="form" onSubmit={delAccount}>
            <label className="field"><input type="password" placeholder=" " autoFocus value={del} onChange={(e) => setDel(e.target.value)} /><span>Type your password to confirm</span></label>
            <div className="actions"><button className="btn inline bad">Delete forever</button><button type="button" className="ghost" onClick={() => setDel(null)}>Keep my account</button></div>
          </form>
        )}
      </section>
    </div>
  );
}
