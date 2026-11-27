import { useEffect, useState } from 'react';
import { api, fmt } from '../api';
import { useToast } from '../ctx';

export default function Admin() {
  const toast = useToast();
  const [users, setUsers] = useState(null);
  useEffect(() => { api('/admin/users').then((d) => setUsers(d.users)).catch((e) => toast(e.message, 'bad')); }, []);
  if (!users) return <p className="mute">Loading users...</p>;

  const remove = async (u) => {
    if (!window.confirm(`Delete ${u.name} and all their tasks?`)) return;
    try { await api('/admin/users/' + u._id, { method: 'DELETE' }); setUsers(users.filter((x) => x._id !== u._id)); toast('User deleted'); }
    catch (x) { toast(x.message, 'bad'); }
  };

  const week = users.filter((u) => Date.now() - new Date(u.createdAt) < 7 * 864e5).length;

  return (
    <div className="stack">
      <h1>Admin</h1>
      <p className="mute">{users.length} users, {week} joined in the last 7 days.</p>
      <section className="card table-wrap">
        <table>
          <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Logins</th><th>Last login</th><th /></tr></thead>
          <tbody>
            {users.map((u) => (
              <tr key={u._id}>
                <td>{u.name}</td><td>{u.email}</td><td>{u.role}</td><td>{u.loginCount}</td><td>{fmt(u.lastLoginAt)}</td>
                <td>{u.role !== 'admin' && <button className="link danger" onClick={() => remove(u)}>Delete</button>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}
