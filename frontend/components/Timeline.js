const FLOW = ['REQUESTED', 'ASSIGNED', 'IN_PROGRESS', 'COMPLETED'];

export default function Timeline({ status }) {
  if (status === 'CANCELLED') return <span className="badge CANCELLED">CANCELLED</span>;
  const idx = FLOW.indexOf(status);
  return <div className="steps">{FLOW.map((s, i) => <div key={s} className={`step ${i <= idx ? 'done' : ''}`}>{s.replace('_', ' ')}</div>)}</div>;
}
