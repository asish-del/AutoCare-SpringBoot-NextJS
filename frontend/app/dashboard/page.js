'use client';
import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { api, getSession, inr, fmt } from '../../lib/api';
import Timeline from '../../components/Timeline';
import Proofs from '../../components/Proofs';

export default function Dashboard() {
  const router = useRouter();
  const [list, setList] = useState([]);
  const [err, setErr] = useState('');

  const load = useCallback(() => api('/api/bookings/my').then(setList).catch((e) => setErr(e.message)), []);
  useEffect(() => {
    if (!getSession()) { router.push('/login'); return; }
    load();
    const t = setInterval(load, 8000);   // live service tracking (polling)
    return () => clearInterval(t);
  }, [router, load]);

  const cancel = async (id) => { try { await api(`/api/bookings/${id}/cancel`, { method: 'POST' }); load(); } catch (e) { setErr(e.message); } };

  return (
    <>
      <header className="row page-heading" style={{ justifyContent: 'space-between' }}><h1 className="page-title">My bookings</h1><Link className="btn" href="/book">New booking</Link></header>
      {err && <div className="err" role="alert">{err}</div>}
      {list.length === 0 && <div className="card muted">No bookings yet. Book your first doorstep service.</div>}
      <div className="grid">
        {list.map(({ booking: b, proofs }) => (
          <div className="card" key={b.id}>
            <div className="row" style={{ justifyContent: 'space-between' }}>
              <h3>{b.serviceLabel} - {b.carMake} {b.carModel} ({b.regNo})</h3><b>{inr(b.price)}</b>
            </div>
            <div className="muted">{b.serviceMode === 'DOORSTEP' ? 'Doorstep' : 'Partner workshop'} - {fmt(b.slot)}{b.address ? ` - ${b.address}` : ''}</div>
            <div className="muted">Technician: {b.mechanic ? `${b.mechanic.name} (ASDC ${b.mechanic.asdcCertId})` : 'Being assigned'}</div>
            <Timeline status={b.status} />
            <Proofs proofs={proofs} />
            {(b.status === 'REQUESTED' || b.status === 'ASSIGNED') && <p><button className="btn danger small" onClick={() => cancel(b.id)}>Cancel booking</button></p>}
          </div>
        ))}
      </div>
    </>
  );
}
