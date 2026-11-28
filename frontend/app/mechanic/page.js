'use client';
import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { api, getSession, inr, fmt } from '../../lib/api';
import Timeline from '../../components/Timeline';
import Proofs from '../../components/Proofs';

function ProofForm({ id, onDone, onError }) {
  const [partName, setPartName] = useState('');
  const [kind, setKind] = useState('OLD_PART');
  const [file, setFile] = useState(null);
  const submit = async (e) => {
    e.preventDefault();
    const form = new FormData();
    form.append('partName', partName); form.append('kind', kind); form.append('file', file);
    try { await api(`/api/mechanic/jobs/${id}/proof`, { method: 'POST', form }); setPartName(''); setFile(null); e.target.reset(); onDone(); }
    catch (x) { onError(x.message); }
  };
  return (
    <form onSubmit={submit} className="row" style={{ marginTop: 8 }}>
      <input style={{ width: 170 }} required placeholder="Part (e.g. oil filter)" value={partName} onChange={(e) => setPartName(e.target.value)} />
      <select style={{ width: 130 }} value={kind} onChange={(e) => setKind(e.target.value)}><option value="OLD_PART">Old part</option><option value="NEW_PART">New part</option></select>
      <input style={{ width: 210 }} type="file" accept="image/*,video/*" required onChange={(e) => setFile(e.target.files[0])} />
      <button className="btn small">Upload proof</button>
    </form>
  );
}

export default function Mechanic() {
  const router = useRouter();
  const [sum, setSum] = useState(null);
  const [jobs, setJobs] = useState([]);
  const [err, setErr] = useState('');

  const load = useCallback(() => {
    api('/api/mechanic/summary').then(setSum).catch((e) => setErr(e.message));
    api('/api/mechanic/jobs').then(setJobs).catch((e) => setErr(e.message));
  }, []);
  useEffect(() => {
    const s = getSession();
    if (!s || s.user.role !== 'MECHANIC') { router.push('/login'); return; }
    load();
  }, [router, load]);

  const act = async (id, what) => { setErr(''); try { await api(`/api/mechanic/jobs/${id}/${what}`, { method: 'POST' }); load(); } catch (e) { setErr(e.message); } };

  return (
    <>
      <header className="page-heading"><h1 className="page-title">Mechanic dashboard</h1></header>
      {err && <div className="err" role="alert">{err}</div>}
      {sum && (
        <>
          {!sum.approved && <div className="err">Your account is awaiting admin approval (certificate and deposit verification).</div>}
          <div className="grid g4">
            <div className="card"><div className="stat">{sum.jobsCompleted}</div><div className="statlabel">Jobs completed</div></div>
            <div className="card"><div className="stat">{inr(sum.totalEarnings)}</div><div className="statlabel">Net earnings</div></div>
            <div className="card"><div className="stat">{sum.openJobs}</div><div className="statlabel">Open jobs</div></div>
            <div className="card"><div className="stat">{sum.jobsToOwnTools}</div><div className="statlabel">Jobs until you own your tool kit</div></div>
          </div>
          <div className="card" style={{ marginTop: 16 }}>
            <b>Tool recovery:</b> {inr(sum.toolRecoveryPaid)} of {inr(sum.toolRecoveryTarget)} (₹100 per paid job)
            <div className="progress" style={{ marginTop: 8 }}><i style={{ width: `${Math.min(100, (sum.toolRecoveryPaid * 100) / sum.toolRecoveryTarget)}%` }} /></div>
          </div>
        </>
      )}
      <h2 className="sec">Assigned jobs</h2>
      {jobs.length === 0 && <div className="card muted">No jobs assigned yet.</div>}
      <div className="grid">
        {jobs.map(({ booking: b, proofs }) => {
          const hasOld = proofs.some((p) => p.kind === 'OLD_PART'), hasNew = proofs.some((p) => p.kind === 'NEW_PART');
          return (
            <div className="card" key={b.id}>
              <div className="row" style={{ justifyContent: 'space-between' }}><h3>{b.serviceLabel} - {b.carMake} {b.carModel} ({b.regNo})</h3><span className={`badge ${b.status}`}>{b.status}</span></div>
              <div className="muted">{fmt(b.slot)} - {b.address || 'Partner workshop'} - Customer: {b.customer.name} ({b.customer.phone})</div>
              <div className="muted">Labour {inr(b.labourAmount)}{b.status === 'COMPLETED' && ` - payout ${inr(b.mechanicPayout)} (commission ${inr(b.commission)}, tool fee ${inr(b.toolFee)})`}</div>
              <Timeline status={b.status} />
              <Proofs proofs={proofs} />
              {b.status === 'ASSIGNED' && <button className="btn small" onClick={() => act(b.id, 'start')}>Start job</button>}
              {b.status === 'IN_PROGRESS' && (
                <>
                  <ProofForm id={b.id} onDone={load} onError={setErr} />
                  <p><button className="btn small" disabled={!(hasOld && hasNew)} onClick={() => act(b.id, 'complete')}>Complete job</button>
                    {!(hasOld && hasNew) && <span className="muted"> &nbsp;Upload both old-part and new-part proof to unlock.</span>}</p>
                </>
              )}
            </div>
          );
        })}
      </div>
    </>
  );
}
