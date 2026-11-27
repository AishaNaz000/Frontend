import { useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { api, fmtDay } from '../api';
import { useToast } from '../ctx';

const FILTERS = ['all', 'open', 'done'];

export default function Tasks() {
  const { tasks, setTasks } = useOutletContext();
  const toast = useToast();
  const [form, setForm] = useState({ title: '', priority: 'medium', dueDate: '' });
  const [filter, setFilter] = useState('all');
  const [edit, setEdit] = useState(null); // { id, title }
  if (!tasks) return <p className="mute">Loading tasks...</p>;

  const today = new Date().setHours(0, 0, 0, 0);
  const shown = tasks.filter((t) => filter === 'all' || (filter === 'done') === t.done).sort((a, b) => a.done - b.done);

  const add = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) return toast('Write a title first', 'bad');
    try {
      const d = await api('/tasks', { method: 'POST', body: { ...form, dueDate: form.dueDate || null } });
      setTasks([d.task, ...tasks]); setForm({ ...form, title: '' }); toast('Task added');
    } catch (x) { toast(x.message, 'bad'); }
  };

  const toggle = async (t) => {
    const before = tasks;
    setTasks(tasks.map((x) => (x._id === t._id ? { ...x, done: !x.done } : x))); // update screen first, undo on error
    try { await api('/tasks/' + t._id, { method: 'PATCH', body: { done: !t.done } }); }
    catch (x) { setTasks(before); toast(x.message, 'bad'); }
  };

  const saveEdit = async () => {
    const { id, title } = edit; setEdit(null);
    if (!title.trim() || title.trim() === tasks.find((x) => x._id === id).title) return;
    try {
      const d = await api('/tasks/' + id, { method: 'PATCH', body: { title } });
      setTasks(tasks.map((x) => (x._id === id ? d.task : x))); toast('Task updated');
    } catch (x) { toast(x.message, 'bad'); }
  };

  const remove = async (t) => {
    try { await api('/tasks/' + t._id, { method: 'DELETE' }); setTasks(tasks.filter((x) => x._id !== t._id)); toast('Task deleted'); }
    catch (x) { toast(x.message, 'bad'); }
  };

  return (
    <div className="stack">
      <h1>Tasks</h1>
      <form className="card add" onSubmit={add}>
        <input className="plain grow" placeholder="What needs doing?" maxLength={120} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} aria-label="Task title" />
        <select className="plain" value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })} aria-label="Priority">
          <option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option>
        </select>
        <input className="plain" type="date" value={form.dueDate} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} aria-label="Due date" />
        <button className="btn inline">Add task</button>
      </form>

      <div className="chips">
        {FILTERS.map((f) => (
          <button key={f} className={filter === f ? 'chip on' : 'chip'} onClick={() => setFilter(f)}>
            {f[0].toUpperCase() + f.slice(1)} ({tasks.filter((t) => f === 'all' || (f === 'done') === t.done).length})
          </button>
        ))}
      </div>

      <section className="card list">
        {shown.length === 0 && <p className="mute empty">{tasks.length ? 'Nothing in this view.' : 'No tasks yet. Add your first one above.'}</p>}
        <AnimatePresence initial={false}>
          {shown.map((t) => (
            <motion.div key={t._id} layout className={'row task' + (t.done ? ' done' : '')} initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}>
              <input type="checkbox" className="check" checked={t.done} onChange={() => toggle(t)} aria-label={'Mark ' + t.title + ' as done'} />
              {edit?.id === t._id ? (
                <input className="plain grow" autoFocus value={edit.title} maxLength={120} onChange={(e) => setEdit({ ...edit, title: e.target.value })}
                  onKeyDown={(e) => { if (e.key === 'Enter') saveEdit(); if (e.key === 'Escape') setEdit(null); }} onBlur={() => setEdit(null)} />
              ) : (
                <span className="grow title" onDoubleClick={() => setEdit({ id: t._id, title: t.title })} title="Double-click to edit">{t.title}</span>
              )}
              <span className={'dot ' + t.priority} title={t.priority + ' priority'} />
              {t.dueDate && <small className={!t.done && new Date(t.dueDate) < today ? 'late' : 'mute'}>{fmtDay(t.dueDate)}</small>}
              <button className="link" onClick={() => setEdit({ id: t._id, title: t.title })}>Edit</button>
              <button className="link danger" onClick={() => remove(t)}>Delete</button>
            </motion.div>
          ))}
        </AnimatePresence>
      </section>
    </div>
  );
}
