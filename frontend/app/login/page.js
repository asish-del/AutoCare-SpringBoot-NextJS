'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { api, setSession } from '../../lib/api';

const home = { CUSTOMER: '/dashboard', MECHANIC: '/mechanic', ADMIN: '/admin' };

export default function Login() {
  const router = useRouter();
  const [f, setF] = useState({ email: '', password: '' });
  const [err, setErr] = useState('');
  const submit = async (e) => {
    e.preventDefault(); setErr('');
    try {
      const s = await api('/api/auth/login', { method: 'POST', body: f });
      setSession(s); router.push(home[s.user.role]);
    } catch (x) { setErr(x.message); }
  };
  return (
    <form className="card form" onSubmit={submit}>
      <h2>Login</h2>
      {err && <div className="err">{err}</div>}
      <label>Email</label><input type="email" required value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} />
      <label>Password</label><input type="password" required value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} />
      <p><button className="btn" style={{ width: '100%' }}>Login</button></p>
      <p className="muted">Demo: customer@autocare.in / Customer@123 &nbsp;|&nbsp; mechanic@autocare.in / Mechanic@123 &nbsp;|&nbsp; admin@autocare.in / Admin@123</p>
    </form>
  );
}
