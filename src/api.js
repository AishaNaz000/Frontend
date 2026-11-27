const BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000';
export const fmt = (d) => (d ? new Date(d).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' }) : '-');
export const fmtDay = (d) => new Date(d).toLocaleDateString([], { day: 'numeric', month: 'short' });
export const device = (ua = '') => (/mobile/i.test(ua) ? 'Phone' : 'Computer') + ', ' + (ua.match(/Edg|Chrome|Firefox|Safari/i) || ['Browser'])[0].replace('Edg', 'Edge');

export async function api(path, { method = 'GET', body } = {}) {
  const token = localStorage.getItem('lumen_token');
  let res;
  try {
    res = await fetch(BASE + '/api' + path, {
      method,
      headers: { 'Content-Type': 'application/json', ...(token && { Authorization: 'Bearer ' + token }) },
      body: body && JSON.stringify(body),
    });
  } catch { throw new Error('Cannot reach the server. Check your internet.'); }
  const data = await res.json().catch(() => ({}));
  if (res.status === 401 && token) window.dispatchEvent(new Event('lumen:expired'));
  if (!res.ok) throw new Error(data.message || 'Request failed');
  return data;
}
