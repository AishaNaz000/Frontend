import { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { api } from '../api';
import { useAuth, useToast } from '../ctx';

export default function Reset() {
  const { token } = useParams();
  const { login } = useAuth();
  const toast = useToast();
  const nav = useNavigate();
  const [p, setP] = useState(''), [p2, setP2] = useState('');
  const [err, setErr] = useState(''), [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault(); setErr('');
    if (p !== p2) return setErr('The two passwords do not match');
    setBusy(true);
    try {
      login(await api('/auth/reset/' + token, { method: 'POST', body: { password: p } }));
      toast('Password changed. You are logged in.');
      nav('/app');
    } catch (x) { setErr(x.message); setBusy(false); }
  };

  return (
    <main className="stage single">
      <form className="card auth" onSubmit={submit}>
        <h2>Choose a new password</h2>
        <label className="field"><input type="password" placeholder=" " autoComplete="new-password" value={p} onChange={(e) => setP(e.target.value)} /><span>New password</span></label>
        <label className="field"><input type="password" placeholder=" " autoComplete="new-password" value={p2} onChange={(e) => setP2(e.target.value)} /><span>Repeat password</span></label>
        {err && <p className="err" role="alert">{err}</p>}
        <button className="btn" disabled={busy}>{busy ? <span className="spin" /> : 'Save new password'}</button>
        <Link className="link" to="/">Back to log in</Link>
      </form>
    </main>
  );
}
