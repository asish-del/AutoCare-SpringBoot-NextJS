'use client';
import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { api, getSession, inr, fmt } from '../../lib/api';
import Timeline from '../../components/Timeline';

export default function Admin() {
  const router = useRouter();
  const [stats, setStats] = useState(null);
  const [mechs, setMechs] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [err, setErr] = useState('');

  const load = useCallback(() => {
    api('/api/admin/stats').then(setStats).catch((e) => setErr(e.message));
    api('/api/admin/mechanics').then(setMechs).catch(() => {});
    api('/api/admin/bookings').then(setBookings).catch(() => {});
    api('/api/admin/telematics').then(setAlerts).catch(() => {});
  }, []);
  useEffect(() => {
    const s = getSession();
    if (!s || s.user.role !== 'ADMIN') { router.push('/login'); return; }
    load();
  }, [router, load]);

  const approve = async (id) => { try { await api(`/api/admin/mechanics/${id}/approve`, { method: 'POST' }); load(); } catch (e) { setErr(e.message); } };
  const assign = async (bid, mid) => { if (!mid) return; try { await api(`/api/admin/bookings/${bid}/assign?mechanicId=${mid}`, { method: 'POST' }); load(); } catch (e) { setErr(e.message); } };
  const approved = mechs.filter((m) => m.depositPaid);

  return (
    <>
      <header className="page-heading"><h1 className="page-title">Admin dashboard</h1></header>
      {err && <div className="err" role="alert">{err}</div>}
      {stats && (
        <div className="grid g4">
          <div className="card"><div className="stat">{stats.totalBookings}</div><div className="statlabel">Total bookings ({stats.pending} pending, {stats.inProgress} in progress)</div></div>
          <div className="card"><div className="stat">{inr(stats.grossRevenue)}</div><div className="statlabel">Gross revenue ({stats.completed} completed)</div></div>
          <div className="card"><div className="stat">{inr(stats.platformEarnings)}</div><div className="statlabel">Platform earnings (commission + tool fee)</div></div>
          <div className="card"><div className="stat">{stats.capacityTodayPercent}%</div><div className="statlabel">Today's capacity used - {stats.activeMechanics} active mechanics</div></div>
        </div>
      )}
      <h2 className="sec">Mechanic network</h2>
      <div className="card" style={{ overflowX: 'auto' }}>
        <table><thead><tr><th>Name</th><th>ASDC ID</th><th>Jobs</th><th>Tool recovery</th><th>Status</th><th /></tr></thead>
          <tbody>{mechs.map((m) => (
            <tr key={m.id}><td>{m.name}</td><td>{m.asdcCertId}</td><td>{m.jobsCompleted}</td><td>{inr(m.toolRecoveryPaid)}</td>
              <td>{m.depositPaid ? <span className="badge COMPLETED">APPROVED</span> : <span className="badge REQUESTED">PENDING</span>}</td>
              <td>{!m.depositPaid && <button className="btn small" onClick={() => approve(m.id)}>Verify and approve</button>}</td></tr>))}</tbody></table>
      </div>
      <h2 className="sec">Bookings and dispatch</h2>
      <div className="grid">
        {bookings.map(({ booking: b }) => (
          <div className="card" key={b.id}>
            <div className="row" style={{ justifyContent: 'space-between' }}><b>#{b.id} {b.serviceLabel} - {b.carMake} {b.carModel} ({b.regNo})</b><span>{inr(b.price)}</span></div>
            <div className="muted">{fmt(b.slot)} - {b.serviceMode} - Customer: {b.customer.name}</div>
            <Timeline status={b.status} />
            {(b.status === 'REQUESTED' || b.status === 'ASSIGNED') && (
              <div className="row"><span className="muted">Mechanic: {b.mechanic?.name || 'unassigned'}</span>
                <select style={{ width: 200 }} defaultValue="" onChange={(e) => assign(b.id, e.target.value)}><option value="">Reassign to...</option>{approved.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}</select></div>
            )}
          </div>
        ))}
      </div>
      <h2 className="sec">Telematics alerts (simulated)</h2>
      <div className="card" style={{ overflowX: 'auto' }}>
        {alerts.length === 0 ? <span className="muted">No alerts.</span> : (
          <table><thead><tr><th>Vehicle</th><th>Reg.</th><th>Severity</th><th>Alert</th><th>Suggested service</th></tr></thead>
            <tbody>{alerts.map((a, i) => <tr key={i}><td>{a.vehicle}</td><td>{a.regNo}</td><td><span className={`badge ${a.severity}`}>{a.severity}</span></td><td>{a.message}</td><td>{a.suggestedService.replaceAll('_', ' ')}</td></tr>)}</tbody></table>
        )}
      </div>
    </>
  );
}
