'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { api, getSession, inr } from '../../lib/api';

const TIMES = ['09:00', '11:00', '14:00', '16:00'];

export default function Book() {
  const router = useRouter();
  const [services, setServices] = useState([]);
  const [cal, setCal] = useState([]);
  const [f, setF] = useState({ serviceType: 'GENERAL_SERVICE', serviceMode: 'DOORSTEP', carMake: '', carModel: '', regNo: '', address: '' });
  const [date, setDate] = useState('');
  const [time, setTime] = useState(TIMES[0]);
  const [quote, setQuote] = useState(null);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!getSession()) { router.push('/login'); return; }
    api('/api/services').then(setServices).catch((e) => setErr(e.message));
    api('/api/pricing/calendar?days=14').then((c) => { setCal(c); setDate(c[0]?.date || ''); }).catch((e) => setErr(e.message));
  }, [router]);

  const slot = date ? `${date}T${time}:00` : '';
  useEffect(() => {
    if (!slot) return;
    api(`/api/pricing/quote?service=${f.serviceType}&mode=${f.serviceMode}&slot=${slot}`).then(setQuote).catch(() => setQuote(null));
  }, [slot, f.serviceType, f.serviceMode]);

  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const svc = services.find((s) => s.code === f.serviceType);

  const submit = async (e) => {
    e.preventDefault(); setErr(''); setBusy(true);
    try { await api('/api/bookings', { method: 'POST', body: { ...f, slot } }); router.push('/dashboard'); }
    catch (x) { setErr(x.message); } finally { setBusy(false); }
  };

  return (
    <form onSubmit={submit}>
      <h2>Book a service</h2>
      {err && <div className="err">{err}</div>}
      <div className="grid g2">
        <div className="card">
          <label>Service</label>
          <select value={f.serviceType} onChange={set('serviceType')}>{services.map((s) => <option key={s.code} value={s.code}>{s.label} (from {inr(s.basePrice)})</option>)}</select>
          <label>Where?</label>
          <select value={f.serviceMode} onChange={set('serviceMode')}><option value="DOORSTEP">Doorstep (mechanic comes to you)</option><option value="WORKSHOP">Partner workshop</option></select>
          {f.serviceMode === 'DOORSTEP' && (<><label>Service address</label><input required value={f.address} onChange={set('address')} /></>)}
          <label>Car make</label><input required value={f.carMake} onChange={set('carMake')} placeholder="Tata, Mahindra, Toyota, Maruti Suzuki..." />
          <label>Car model</label><input required value={f.carModel} onChange={set('carModel')} />
          <label>Registration number</label><input required value={f.regNo} onChange={set('regNo')} placeholder="AP39AB1234" />
        </div>
        <div className="card">
          <h3>Pick a day <span className="muted">(price shown for {svc?.label || 'service'})</span></h3>
          <div className="days">
            {cal.map((d) => {
              const m = f.serviceMode === 'DOORSTEP' ? d.doorstep : d.workshop;
              return (
                <div key={d.date} className={`day ${d.label} ${date === d.date ? 'sel' : ''}`} onClick={() => setDate(d.date)}>
                  {d.dayName}<b>{d.date.slice(8)}/{d.date.slice(5, 7)}</b>
                  <span>{svc ? inr(Math.round(svc.basePrice * m)) : ''}</span><br /><span className="muted">{d.label}</span>
                </div>
              );
            })}
          </div>
          <label>Time slot</label>
          <select value={time} onChange={(e) => setTime(e.target.value)}>{TIMES.map((t) => <option key={t}>{t}</option>)}</select>
          {quote && (
            <div className="ok" style={{ marginTop: 14 }}>
              <div className="stat">{inr(quote.finalPrice)}</div>
              <div className="muted">Base {inr(quote.basePrice)} - {quote.reason}</div>
            </div>
          )}
          <p><button className="btn orange" disabled={busy}>{busy ? 'Booking...' : 'Confirm booking'}</button></p>
        </div>
      </div>
    </form>
  );
}
