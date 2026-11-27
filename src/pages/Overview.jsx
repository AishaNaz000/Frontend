import { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { api, fmt } from '../api';
import { useAuth, useToast } from '../ctx';

const EMPTY = { fullName: '', fatherName: '', email: '', phone: '', dateOfBirth: '', gender: '', program: '', semester: '', address: '' };
const PROGRAMS = ['B.Com', 'BS Computer Science', 'BS Information Technology', 'BBA', 'Associate Degree', 'Other'];
const SEMESTERS = ['1st Semester', '2nd Semester', '3rd Semester', '4th Semester', '5th Semester', '6th Semester', '7th Semester', '8th Semester'];
const initials = (name = '') => name.trim().split(/\s+/).slice(0, 2).map((x) => x[0]).join('').toUpperCase() || 'ST';

function Field({ label, name, value, onChange, type = 'text', placeholder = '', required = true, ...props }) {
  return <label className="student-field"><span>{label}{required && <i> *</i>}</span><input name={name} type={type} value={value} onChange={onChange} placeholder={placeholder} required={required} {...props} /></label>;
}

export default function Overview() {
  const { user } = useAuth();
  const toast = useToast();
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(EMPTY);
  const [editing, setEditing] = useState(null);
  const [search, setSearch] = useState('');
  const [programFilter, setProgramFilter] = useState('all');
  const [saving, setSaving] = useState(false);
  const [formOpen, setFormOpen] = useState(false);

  const load = async () => {
    try { const data = await api('/students'); setStudents(data.students || []); }
    catch (e) { toast(e.message, 'bad'); }
    finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  const filtered = useMemo(() => students.filter((s) => {
    const q = search.trim().toLowerCase();
    const matches = !q || [s.fullName, s.fatherName, s.registrationNo, s.email, s.phone].some((v) => String(v || '').toLowerCase().includes(q));
    return matches && (programFilter === 'all' || s.program === programFilter);
  }), [students, search, programFilter]);

  const set = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
  const reset = () => { setForm(EMPTY); setEditing(null); setFormOpen(false); };
  const edit = (student) => {
    setEditing(student._id);
    setForm({ ...EMPTY, ...student, dateOfBirth: student.dateOfBirth ? new Date(student.dateOfBirth).toISOString().slice(0, 10) : '' });
    setFormOpen(true);
    document.querySelector('.registration-panel')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const submit = async (e) => {
    e.preventDefault(); setSaving(true);
    try {
      const data = await api(editing ? `/students/${editing}` : '/students', { method: editing ? 'PATCH' : 'POST', body: form });
      setStudents((list) => editing ? list.map((s) => s._id === editing ? data.student : s) : [data.student, ...list]);
      toast(editing ? 'Student details updated' : 'Student registered successfully');
      reset();
    } catch (x) { toast(x.message, 'bad'); }
    finally { setSaving(false); }
  };

  const remove = async (student) => {
    if (!window.confirm(`Remove ${student.fullName}'s registration?`)) return;
    try { await api(`/students/${student._id}`, { method: 'DELETE' }); setStudents((list) => list.filter((s) => s._id !== student._id)); toast('Registration removed'); }
    catch (x) { toast(x.message, 'bad'); }
  };

  const approved = students.filter((s) => s.status === 'Approved').length;
  const pending = students.filter((s) => s.status !== 'Approved').length;
  const firstName = (user?.name || 'Student').trim().split(/\s+/)[0];
  const greeting = new Date().getHours() < 12 ? 'Good morning' : new Date().getHours() < 17 ? 'Good afternoon' : 'Good evening';

  const updateStatus = async (student, status) => {
    try {
      const data = await api(`/students/${student._id}/status`, { method: 'PATCH', body: { status } });
      setStudents((list) => list.map((s) => s._id === student._id ? data.student : s));
      toast(`Student marked ${status.toLowerCase()}`);
    } catch (e) { toast(e.message, 'bad'); }
  };

  return (
    <div className="registration-page">
      <header className="page-top">
        <div><div className="eyebrow"><span className="eyebrow-dot" /> STUDENT INFORMATION SYSTEM</div><h1>Your campus, <em>in motion.</em></h1><p className="page-sub">A smarter space to manage every student journey.</p></div>
        <div className="profile-chip"><div className="profile-avatar">{initials(user.name)}</div><div><b>{user.name}</b><small>Registrar workspace</small></div><span className="online-dot" /></div>
      </header>

      <section className="welcome-banner">
        <div className="banner-orbit orbit-one" /><div className="banner-orbit orbit-two" />
        <div className="banner-copy"><span className="banner-label">✦ YOUR PERSONAL WORKSPACE</span><h2 className="personal-greeting">Assalam-o-Alaikum,<br /><span>{firstName}!</span></h2><p>{greeting}! Welcome back to your student portal. Your workspace is ready — let’s make today productive.</p><button className="banner-cta" onClick={() => { setFormOpen(true); setEditing(null); setForm(EMPTY); document.querySelector('.registration-panel')?.scrollIntoView({ behavior: 'smooth' }); }}>+ Register a student <span>↗</span></button></div>
        <div className="banner-art" aria-hidden="true"><div className="art-ring ring-a"/><div className="art-ring ring-b"/><div className="art-core"><span>✦</span><b>STUDENT</b><small>RECORDS</small></div><div className="art-floating float-a">✧ <span>New journey</span></div><div className="art-floating float-b"><span className="tiny-check">✓</span> Secure profile</div></div>
        <div className="banner-foot"><span>✦ BUILT FOR A BETTER CAMPUS</span><span>01 — REGISTRATION</span></div>
      </section>

      <section className="stats-grid">
        <article className="stat-card"><div className="stat-icon purple">♧</div><span>Total registered</span><strong><motion.span key={students.length} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>{students.length.toString().padStart(2, '0')}</motion.span></strong><small>Student records in your workspace</small><div className="stat-spark spark-purple">⌁</div></article>
        <article className="stat-card"><div className="stat-icon green">✓</div><span>Approved</span><strong><motion.span key={approved} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>{approved.toString().padStart(2, '0')}</motion.span></strong><small>Ready for the next step</small><div className="stat-spark spark-green">⌁</div></article>
        <article className="stat-card"><div className="stat-icon amber">◷</div><span>Awaiting review</span><strong><motion.span key={pending} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>{pending.toString().padStart(2, '0')}</motion.span></strong><small>Records pending approval</small><div className="stat-spark spark-amber">⌁</div></article>
      </section>

      <section className="registration-panel" id="registration-form">
        <div className="panel-heading"><div><div className="eyebrow">STUDENT INTAKE</div><h2>{editing ? 'Edit student details' : 'Create a student profile'}</h2><p>Fields marked with * are required.</p></div><div className="step-pill"><span>01</span> PROFILE DETAILS</div></div>
        <AnimatePresence initial={false}>{formOpen && <motion.form className="student-form" onSubmit={submit} initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}>
          <div className="form-section-label"><span className="section-number">A</span><div><b>Personal information</b><small>Let's get to know the student</small></div></div>
          <div className="form-grid">
            <Field label="Student full name" name="fullName" value={form.fullName} onChange={set} placeholder="e.g. Ayesha Khan" autoComplete="name" />
            <Field label="Father / guardian name" name="fatherName" value={form.fatherName} onChange={set} placeholder="Enter guardian's full name" />
            <Field label="Email address" name="email" value={form.email} onChange={set} type="email" placeholder="student@email.com" autoComplete="email" />
            <Field label="Phone number" name="phone" value={form.phone} onChange={set} type="tel" placeholder="+92 300 0000000" autoComplete="tel" />
            <Field label="Date of birth" name="dateOfBirth" value={form.dateOfBirth} onChange={set} type="date" />
            <label className="student-field"><span>Gender <i>*</i></span><select name="gender" value={form.gender} onChange={set} required><option value="">Select gender</option><option>Female</option><option>Male</option><option>Prefer not to say</option></select></label>
          </div>
          <div className="form-section-label section-spaced"><span className="section-number">B</span><div><b>Academic information</b><small>Choose the student's learning path</small></div></div>
          <div className="form-grid">
            <label className="student-field"><span>Program <i>*</i></span><select name="program" value={form.program} onChange={set} required><option value="">Select program</option>{PROGRAMS.map((p) => <option key={p}>{p}</option>)}</select></label>
            <label className="student-field"><span>Current semester <i>*</i></span><select name="semester" value={form.semester} onChange={set} required><option value="">Select semester</option>{SEMESTERS.map((s) => <option key={s}>{s}</option>)}</select></label>
            <label className="student-field full-field"><span>Residential address <i>*</i></span><textarea name="address" value={form.address} onChange={set} rows="3" placeholder="House, street, area, city" required /></label>
          </div>
          <div className="form-actions"><span className="secure-note">⌑ Your student data is stored securely in the connected database.</span><div><button type="button" className="btn-quiet" onClick={reset}>Cancel</button><button className="submit-student" disabled={saving}>{saving ? 'Saving...' : editing ? 'Save changes' : 'Complete registration'} <span>↗</span></button></div></div>
        </motion.form>}</AnimatePresence>
        {!formOpen && <button className="open-form" onClick={() => setFormOpen(true)}>Open registration form <span>↓</span></button>}
      </section>

      <section className="records-section">
        <div className="records-heading"><div><div className="eyebrow">YOUR DATABASE</div><h2>Student directory <span>{students.length}</span></h2></div><div className="record-tools"><label className="search-box"><span>⌕</span><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search students..." /></label><select className="filter-select" value={programFilter} onChange={(e) => setProgramFilter(e.target.value)}><option value="all">All programs</option>{PROGRAMS.map((p) => <option key={p}>{p}</option>)}</select></div></div>
        <div className="records-table-wrap"><table className="student-table"><thead><tr><th>STUDENT</th><th>REGISTRATION ID</th><th>PROGRAM</th><th>SEMESTER</th><th>ADDED</th><th>STATUS</th><th /></tr></thead><tbody>
          {loading ? <tr><td colSpan="7" className="table-empty">Loading student records...</td></tr> : filtered.length === 0 ? <tr><td colSpan="7" className="table-empty"><div className="empty-icon">⌕</div><b>No students found</b><span>{students.length ? 'Try another search or filter.' : 'Your directory is ready for its first student.'}</span></td></tr> : filtered.map((s) => <tr key={s._id}><td><div className="student-name-cell"><div className="student-mini-avatar">{initials(s.fullName)}</div><div><b>{s.fullName}</b><small>{s.email}</small></div></div></td><td><code>{s.registrationNo}</code></td><td><span className="program-tag">{s.program}</span></td><td>{s.semester}</td><td className="date-cell">{fmt(s.createdAt)}</td><td><span className={'status-pill ' + (s.status === 'Approved' ? 'approved' : 'pending')}><i />{s.status || 'Pending'}</span></td><td><div className="row-actions">{s.status !== 'Approved' ? <button className="approve-action" title="Approve student" onClick={() => updateStatus(s, 'Approved')}>✓</button> : <button className="review-action" title="Move to review" onClick={() => updateStatus(s, 'Review')}>◷</button>}<button title="Edit student" onClick={() => edit(s)}>✎</button><button title="Delete student" onClick={() => remove(s)}>⌫</button></div></td></tr>)}
        </tbody></table></div>
        <div className="directory-foot"><span>SHOWING <b>{filtered.length}</b> OF <b>{students.length}</b> STUDENT RECORDS</span><span>✦ REGISTRATION STUDIO</span></div>
      </section>
      <footer className="page-footer"><span>REGISTRATION STUDIO <b>✦</b> STUDENT INFORMATION SYSTEM</span><span>Designed for thoughtful administration.</span></footer>
    </div>
  );
}
