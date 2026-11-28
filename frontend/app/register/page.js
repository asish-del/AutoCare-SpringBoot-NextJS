'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { api, setSession } from '../../lib/api';

export default function Register() {
  const router = useRouter();
  const [f, setF] = useState({ name: '', email: '', password: '', phone: '', city: 'Bhimavaram', role: 'CUSTOMER', asdcCertId: '' });
  const [err, setErr] = useState('');
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const submit = async (e) => {
    e.preventDefault(); setErr('');
    try {
      const s = await api('/api/auth/register', { method: 'POST', body: f });
      setSession(s); router.push(s.user.role === 'MECHANIC' ? '/mechanic' : '/book');
    } catch (x) { setErr(x.message); }
  };
  return (
    <form className="card form" onSubmit={submit}>
      <h2>Create account</h2>
      {err && <div className="err">{err}</div>}
      <label>I am a</label>
      <select value={f.role} onChange={set('role')}><option value="CUSTOMER">Car owner</option><option value="MECHANIC">ASDC-certified mechanic</option></select>
      <label>Full name</label><input required value={f.name} onChange={set('name')} />
      <label>Email</label><input type="email" required value={f.email} onChange={set('email')} />
      <label>Password (min 6 characters)</label><input type="password" required minLength={6} value={f.password} onChange={set('password')} />
      <label>Phone</label><input value={f.phone} onChange={set('phone')} />
      <label>City</label><input value={f.city} onChange={set('city')} />
      {f.role === 'MECHANIC' && (<><label>ASDC certificate ID</label><input required value={f.asdcCertId} onChange={set('asdcCertId')} />
        <p className="muted">After admin verifies your certificate and the refundable ₹1,000 deposit, you start receiving jobs.</p></>)}
      <p><button className="btn" style={{ width: '100%' }}>Register</button></p>
    </form>
  );
}
