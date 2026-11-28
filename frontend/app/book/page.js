'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import WorkshopIcon from '../../components/WorkshopIcon';
import { api, getSession, inr } from '../../lib/api';
import { bookingAuthHref } from '../../lib/booking-links';

const TIMES = ['09:00', '11:00', '14:00', '16:00'];

export default function Book({ searchParams }) {
  const router = useRouter();
  const requested = searchParams?.service;
  const [services, setServices] = useState([]);
  const [cal, setCal] = useState([]);
  const [f, setF] = useState({ serviceType: 'GENERAL_SERVICE', serviceMode: 'DOORSTEP', carMake: '', carModel: '', regNo: '', address: '' });
  const [date, setDate] = useState('');
  const [time, setTime] = useState(TIMES[0]);
  const [quote, setQuote] = useState(null);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!getSession()) { router.replace(bookingAuthHref('/login', requested)); return; }
    let currentRoute = true;
    api('/api/services').then((catalog) => {
      if (!currentRoute) return;
      setServices(catalog);
      const selected = catalog.find((service) => service.code === requested)
        ?? catalog.find((service) => service.code === 'GENERAL_SERVICE')
        ?? catalog[0];
      if (selected) setF((current) => ({ ...current, serviceType: selected.code }));
    }).catch((e) => { if (currentRoute) setErr(e.message); });
    api('/api/pricing/calendar?days=14').then((calendar) => {
      if (!currentRoute) return;
      setCal(calendar);
      setDate(calendar[0]?.date || '');
    }).catch((e) => { if (currentRoute) setErr(e.message); });
    return () => { currentRoute = false; };
  }, [router, requested]);

  const svc = services.find((s) => s.code === f.serviceType);
  const serviceCode = svc?.code;
  const slot = date ? `${date}T${time}:00` : '';
  useEffect(() => {
    setQuote(null);
    if (!slot || !serviceCode) return;
    let current = true;
    api(`/api/pricing/quote?service=${serviceCode}&mode=${f.serviceMode}&slot=${slot}`)
      .then((result) => { if (current) setQuote(result); })
      .catch(() => { if (current) setQuote(null); });
    return () => { current = false; };
  }, [slot, serviceCode, f.serviceMode]);

  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const days = cal.map((day) => {
    const multiplier = f.serviceMode === 'DOORSTEP' ? day.doorstep : day.workshop;
    const label = multiplier < 1 ? 'Value' : multiplier > 1 ? 'Peak' : 'Standard';
    return { ...day, label, price: svc ? Math.round(svc.basePrice * multiplier) : null };
  });
  const lowest = svc ? days.reduce((best, day) => !best || day.price < best.price ? day : best, null) : null;

  const submit = async (e) => {
    e.preventDefault(); setErr(''); setBusy(true);
    try { await api('/api/bookings', { method: 'POST', body: { ...f, slot } }); router.push('/dashboard'); }
    catch (x) { setErr(x.message); } finally { setBusy(false); }
  };

  return (
    <form onSubmit={submit}>
      <header className="page-heading">
        <h1 className="page-title">Book a service</h1>
        <p className="page-intro">Tell us about your car, then compare dates and prices.</p>
      </header>
      {err && <div className="err" role="alert">{err}</div>}
      <div className="grid g2 booking-grid">
        <div className="card">
          <h2 className="booking-card-title"><WorkshopIcon name="car_repair" />Service and vehicle</h2>
          <label htmlFor="service">Service</label>
          <select id="service" value={f.serviceType} onChange={set('serviceType')}>{services.map((s) => <option key={s.code} value={s.code}>{s.label} (from {inr(s.basePrice)})</option>)}</select>
          <label htmlFor="service-mode">Service location</label>
          <select id="service-mode" value={f.serviceMode} onChange={set('serviceMode')}><option value="DOORSTEP">Doorstep (mechanic comes to you)</option><option value="WORKSHOP">Partner workshop</option></select>
          {f.serviceMode === 'DOORSTEP' && (<><label htmlFor="address">Service address</label><input id="address" required value={f.address} onChange={set('address')} /></>)}
          <label htmlFor="car-make">Car make</label><input id="car-make" required value={f.carMake} onChange={set('carMake')} placeholder="Tata, Mahindra, Toyota, Maruti Suzuki..." />
          <label htmlFor="car-model">Car model</label><input id="car-model" required value={f.carModel} onChange={set('carModel')} />
          <label htmlFor="registration-number">Registration number</label><input id="registration-number" required value={f.regNo} onChange={set('regNo')} placeholder="AP39AB1234" />
        </div>
        <div className="card">
          <h2 id="booking-slot" className="booking-card-title"><WorkshopIcon name="calendar_month" />Date and time</h2>
          {svc && <p className="muted">Prices for {svc.label}</p>}
          {lowest && (
            <div className="price-shortcut">
              <button type="button" className="btn ghost small" onClick={() => setDate(lowest.date)}>Select lowest-price day</button>
              <span className="muted">Lowest listed price {inr(lowest.price)}</span>
            </div>
          )}
          <div className="days" role="group" aria-labelledby="booking-slot">
            {days.map((d) => (
              <button type="button" key={d.date} className={`day ${d.label} ${date === d.date ? 'sel' : ''}`} aria-pressed={date === d.date} onClick={() => setDate(d.date)}>
                <span>{d.dayName}</span><b>{d.date.slice(8)}/{d.date.slice(5, 7)}</b>
                {d.price !== null && <span>{inr(d.price)}</span>}<span className="muted">{d.label}</span>
              </button>
            ))}
          </div>
          <label htmlFor="time-slot">Time slot</label>
          <select id="time-slot" value={time} onChange={(e) => setTime(e.target.value)}>{TIMES.map((t) => <option key={t}>{t}</option>)}</select>
          <div aria-live="polite">
            {quote && (
              <div className="ok" style={{ marginTop: 14 }}>
                <div className="stat">{inr(quote.finalPrice)}</div>
                <div className="muted">Base {inr(quote.basePrice)} - {quote.reason}</div>
              </div>
            )}
          </div>
          <p><button className="btn" disabled={busy || !slot || !svc}>{busy ? 'Booking…' : 'Confirm booking'}</button></p>
        </div>
      </div>
    </form>
  );
}
