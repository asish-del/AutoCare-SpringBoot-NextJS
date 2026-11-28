'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { api, setSession } from '../../lib/api';
import { bookingAuthHref, bookingHref } from '../../lib/booking-links';

const home = { CUSTOMER: '/dashboard', MECHANIC: '/mechanic', ADMIN: '/admin' };

export default function Login({ searchParams }) {
  const router = useRouter();
  const [f, setF] = useState({ email: '', password: '' });
  const [err, setErr] = useState('');
  const bookingRequested = searchParams?.next === 'book';
  const service = searchParams?.service;
  const submit = async (e) => {
    e.preventDefault(); setErr('');
    try {
      const s = await api('/api/auth/login', { method: 'POST', body: f });
      setSession(s);
      router.push(bookingRequested && s.user.role === 'CUSTOMER' ? bookingHref(service) : home[s.user.role]);
    } catch (x) { setErr(x.message); }
  };
  return (
    <form className="card form" onSubmit={submit}>
      <h1>Sign in</h1>
      <p className="page-intro">Access your AutoCare account.</p>
      {err && <div className="err" role="alert">{err}</div>}
      <label htmlFor="email">Email</label><input id="email" type="email" autoComplete="username" required value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} />
      <label htmlFor="password">Password</label><input id="password" type="password" autoComplete="current-password" required value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} />
      <p><button className="btn">Sign in</button></p>
      <p>New to AutoCare? <Link className="form-link" href={bookingRequested ? bookingAuthHref('/register', service) : '/register'}>Create an account</Link></p>
      <details className="demo-logins">
        <summary>Demo accounts</summary>
        <p className="muted">Customer · customer@autocare.in / Customer@123<br />Mechanic · mechanic@autocare.in / Mechanic@123<br />Admin · admin@autocare.in / Admin@123</p>
      </details>
    </form>
  );
}
