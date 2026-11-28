import Link from 'next/link';

const problems = [
  ['Overcrowded service centres', 'Weeks of waiting for basic service appointments and delayed handovers.'],
  ['Trust deficit', 'Worry about unnecessary part replacements and hidden add-on costs.'],
  ['Lost time', 'Hours spent travelling to workshops and waiting for routine maintenance.'],
];
const solution = [
  ['Doorstep mechanic network', 'ASDC-certified ITI graduates, equipped with a leased starter kit, come to your home.'],
  ['Digital quality gateway', 'Mechanics must upload photo/video of the old and new genuine part before a job can be closed or paid.'],
  ['Smart dynamic pricing', 'Airline-style pricing: pay less on mid-week doorstep slots, more on crowded weekend workshop slots.'],
];
const winwin = [
  ['Dealerships', 'Zero CapEx. Routine work moves out so workshop bays focus on high-margin complex repairs.'],
  ['Mechanics', 'Skilled ITI graduates become micro-entrepreneurs with tools, software and steady leads.'],
  ['Customers', '100% genuine parts, transparent digital approvals and doorstep convenience.'],
];

function Cards({ items }) {
  return <div className="grid g3">{items.map(([t, d]) => <div className="card" key={t}><h3>{t}</h3><p className="muted">{d}</p></div>)}</div>;
}

export default function Home() {
  return (
    <>
      <section className="hero">
        <h1>Routine car servicing, at your doorstep.</h1>
        <p>ASDC-certified technicians. 100% genuine OEM parts used. Video proof of every part replaced.</p>
        <Link href="/book" className="btn orange">Book a Service</Link>
        <Link href="/register" className="btn ghost">Join as a Mechanic</Link>
      </section>
      <h2 className="sec">The problem</h2><Cards items={problems} />
      <h2 className="sec">Our solution</h2><Cards items={solution} />
      <h2 className="sec">A win-win-win model</h2><Cards items={winwin} />
      <h2 className="sec">How it works</h2>
      <div className="grid g4">
        {['Pick a service and a cheaper slot', 'A nearby certified mechanic is auto-assigned', 'Track the job live and see part proof', 'Pay after verified completion'].map((t, i) => (
          <div className="card" key={t}><div className="stat" style={{ color: 'var(--orange)' }}>{i + 1}</div><p>{t}</p></div>
        ))}
      </div>
    </>
  );
}
