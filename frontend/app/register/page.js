'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { api, setSession } from '../../lib/api';
import { bookingAuthHref, bookingHref } from '../../lib/booking-links';

export default function Register({ searchParams }) {
  const router = useRouter();
  const mechanicRequested = searchParams?.role === 'mechanic';
  const bookingRequested = searchParams?.next === 'book';
  const service = searchParams?.service;
  const [f, setF] = useState({ name: '', email: '', password: '', phone: '', city: 'Bhimavaram', role: 'CUSTOMER', asdcCertId: '' });
  const [err, setErr] = useState('');
  useEffect(() => {
    if (mechanicRequested) {
      setF((current) => ({ ...current, role: 'MECHANIC' }));
    }
  }, [mechanicRequested]);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const submit = async (e) => {
    e.preventDefault(); setErr('');
    try {
      const s = await api('/api/auth/register', { method: 'POST', body: f });
      setSession(s);
      router.push(s.user.role === 'MECHANIC' ? '/mechanic' : bookingHref(bookingRequested ? service : undefined));
    } catch (x) { setErr(x.message); }
  };
  return (
    <form className="card form" onSubmit={submit}>
      <h1>Create an account</h1>
      {err && <div className="err" role="alert">{err}</div>}
      <label htmlFor="role">I am a</label>
      <select id="role" value={f.role} onChange={set('role')}><option value="CUSTOMER">Car owner</option><option value="MECHANIC">ASDC-certified mechanic</option></select>
      <label htmlFor="name">Full name</label><input id="name" autoComplete="name" required value={f.name} onChange={set('name')} />
      <label htmlFor="email">Email</label><input id="email" type="email" autoComplete="email" required value={f.email} onChange={set('email')} />
      <label htmlFor="password">Password (min 6 characters)</label><input id="password" type="password" autoComplete="new-password" required minLength={6} value={f.password} onChange={set('password')} />
      <label htmlFor="phone">Phone</label><input id="phone" type="tel" autoComplete="tel" value={f.phone} onChange={set('phone')} />
      <label htmlFor="city">City</label><input id="city" autoComplete="address-level2" value={f.city} onChange={set('city')} />
      {f.role === 'MECHANIC' && (<><label htmlFor="certificate">ASDC certificate ID</label><input id="certificate" required value={f.asdcCertId} onChange={set('asdcCertId')} />
        <p className="muted">After admin verifies your certificate and the refundable ₹1,000 deposit, you start receiving jobs.</p></>)}
      <p><button className="btn">Create account</button></p>
      <p>Already registered? <Link className="form-link" href={bookingRequested ? bookingAuthHref('/login', service) : '/login'}>Sign in</Link></p>
    </form>
  );
}
