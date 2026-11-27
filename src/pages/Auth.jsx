import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { api } from '../api';
import { useAuth } from '../ctx';

const TITLES = { login: 'Welcome back', register: 'Create your account', forgot: 'Reset password' };
const BUTTONS = { login: 'Continue to portal', register: 'Create account', forgot: 'Send reset link' };

export default function Auth() {
  const { login } = useAuth();
  const [mode, setMode] = useState('login');
  const [f, setF] = useState({ name: '', email: '', password: '' });
  const [show, setShow] = useState(false);
  const [err, setErr] = useState('');
  const [info, setInfo] = useState(null);
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const go = (m) => { setMode(m); setErr(''); setInfo(null); };

  const submit = async (e) => {
    e.preventDefault(); setErr(''); setInfo(null); setBusy(true);
    try {
      if (mode === 'forgot') setInfo(await api('/auth/forgot', { method: 'POST', body: { email: f.email } }));
      else login(await api('/auth/' + mode, { method: 'POST', body: f }));
    } catch (x) { setErr(x.message); } finally { setBusy(false); }
  };

  return (
    <main className="auth-scene">
      <motion.section className="auth-showcase" initial={{ opacity: 0, x: -24 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: .7 }}>
        <div className="auth-brand"><span className="auth-brand-mark">R</span><span>REGISTRA<small>STUDENT PORTAL</small></span></div>
        <div className="showcase-content">
          <span className="showcase-kicker"><i /> THE NEXT CHAPTER STARTS HERE</span>
          <h1>Where every<br/><em>future</em> finds<br/>its first step.</h1>
          <p>A thoughtful space to welcome students, capture their details and keep every academic journey in one place.</p>
          <div className="showcase-bottom"><div className="showcase-line"/><span>01 / 03 &nbsp; · &nbsp; LEARN. GROW. BELONG.</span></div>
        </div>
        <div className="orbit-art" aria-hidden="true"><div className="orbit orbit-1"/><div className="orbit orbit-2"/><div className="orbit orbit-3"/><div className="orbit-center">R<span>✳</span></div><b className="orbit-tag tag-one">✦ &nbsp; YOUR JOURNEY</b><b className="orbit-tag tag-two">EST. 2026</b></div>
        <div className="showcase-foot"><span>REGISTRA © 2026</span><span>MADE FOR NEW BEGINNINGS</span></div>
      </motion.section>

      <section className="auth-side">
        <div className="auth-side-top"><span>STUDENT INFORMATION SYSTEM</span><span className="secure-label">◈ &nbsp; SECURE ACCESS</span></div>
        <AnimatePresence mode="wait">
          <motion.form key={mode} className="auth-form-card" onSubmit={submit} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: .24 }}>
            <div className="form-overline">{mode === 'login' ? 'YOUR CAMPUS AWAITS' : mode === 'register' ? 'A NEW ACCOUNT' : 'ACCOUNT RECOVERY'}</div>
            <h2>{TITLES[mode]}<span>.</span></h2>
            <p className="auth-intro">{mode === 'login' ? 'Sign in to manage your student registrations and records.' : mode === 'register' ? 'Set up your portal access and start organizing student journeys.' : 'Enter your email and we’ll prepare a secure reset link.'}</p>
            {mode !== 'forgot' && <div className="auth-switch"><button type="button" className={mode === 'login' ? 'active' : ''} onClick={() => go('login')}>Sign in</button><button type="button" className={mode === 'register' ? 'active' : ''} onClick={() => go('register')}>Create account</button></div>}
            {mode === 'register' && <label className="auth-input"><span>FULL NAME</span><input placeholder="Your full name" autoComplete="name" value={f.name} onChange={set('name')} required minLength={2}/><i>✳</i></label>}
            <label className="auth-input"><span>EMAIL ADDRESS</span><input type="email" placeholder="name@example.com" autoComplete="email" value={f.email} onChange={set('email')} required/><i>✉</i></label>
            {mode !== 'forgot' && <label className="auth-input"><span>PASSWORD</span><input type={show ? 'text' : 'password'} placeholder="Enter your password" autoComplete={mode === 'login' ? 'current-password' : 'new-password'} value={f.password} onChange={set('password')} required minLength={8}/><button type="button" className="password-toggle" onClick={() => setShow(!show)}>{show ? 'HIDE' : 'SHOW'}</button></label>}
            <AnimatePresence>{err && <motion.p className="auth-error" role="alert" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0 }}>{err}</motion.p>}</AnimatePresence>
            {info && <div className="auth-info"><p>{info.message}</p>{info.resetLink && <a href={info.resetLink}>Open reset link</a>}</div>}
            <button className="auth-submit" disabled={busy}>{busy ? 'Please wait…' : BUTTONS[mode]} <span>↗</span></button>
            {mode === 'login' && <button type="button" className="auth-text-link" onClick={() => go('forgot')}>Forgot your password?</button>}
            {mode === 'forgot' && <button type="button" className="auth-text-link" onClick={() => go('login')}>← Back to sign in</button>}
            <div className="auth-form-foot"><span>◈ YOUR DATA STAYS PRIVATE</span><span>REGISTRA PORTAL</span></div>
          </motion.form>
        </AnimatePresence>
        <div className="auth-side-foot">© 2026 REGISTRA <span>·</span> STUDENT REGISTRATION, REIMAGINED</div>
      </section>
    </main>
  );
}
