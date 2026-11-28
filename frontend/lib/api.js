const BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080';

export const fileUrl = (name) => `${BASE}/api/files/${name}`;

export function getSession() {
  if (typeof window === 'undefined') return null;
  try { return JSON.parse(localStorage.getItem('ac_session')); } catch { return null; }
}
export function setSession(s) {
  localStorage.setItem('ac_session', JSON.stringify(s));
  window.dispatchEvent(new Event('session'));
}
export function clearSession() {
  localStorage.removeItem('ac_session');
  window.dispatchEvent(new Event('session'));
}

export async function api(path, { method = 'GET', body, form } = {}) {
  const headers = {};
  const s = getSession();
  if (s?.token) headers.Authorization = `Bearer ${s.token}`;
  let payload;
  if (form) payload = form;
  else if (body) { headers['Content-Type'] = 'application/json'; payload = JSON.stringify(body); }
  const res = await fetch(`${BASE}${path}`, { method, headers, body: payload });
  if (!res.ok) {
    let msg = `Request failed (${res.status})`;
    try { const j = await res.json(); if (j.message) msg = j.message; } catch {}
    if (res.status === 401) clearSession();
    throw new Error(msg);
  }
  return res.status === 204 ? null : res.json();
}

export const inr = (n) => '₹' + Number(n).toLocaleString('en-IN');
export const fmt = (iso) => new Date(iso).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });
