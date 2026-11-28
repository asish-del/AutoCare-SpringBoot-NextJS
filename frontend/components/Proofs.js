import { fileUrl } from '../lib/api';

export default function Proofs({ proofs }) {
  if (!proofs?.length) return <p className="muted">No part proof uploaded yet.</p>;
  return (
    <div className="proofs">
      {proofs.map((p) => (
        <figure key={p.id}>
          {p.contentType?.startsWith('video/') ? <video src={fileUrl(p.filePath)} controls /> : <img src={fileUrl(p.filePath)} alt={p.partName} />}
          <figcaption><b>{p.kind === 'OLD_PART' ? 'OLD' : 'NEW'}</b> - {p.partName}</figcaption>
        </figure>
      ))}
    </div>
  );
}
