import { useEffect, useRef, useState } from "react";
import type { AuditedBatchReport } from "../../../server/contentFactory/batchTypes";

export function BatchMetrics({ batch }: { batch: AuditedBatchReport }) {
  const rows = [
    ["Subject", batch.subjectName.kk], ["Batch ID", batch.batchId],
    ["Skills", batch.skills], ["Total units", batch.totalUnits],
    ["Audited units", batch.auditedUnits], ["Needs review", batch.needsReview],
    ["Approved", batch.approved], ["Published", batch.published],
    ["Digest matches", batch.digestMatches], ["Changed since audit", batch.changedSinceAudit],
    ["Visual units", batch.visualUnits], ["Audit date", batch.auditDate ?? "Not recorded in audit"],
  ];
  return <dl>{rows.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>;
}

export function AuditedBatchCards({ batches, busy, onView }: {
  batches: AuditedBatchReport[]; busy: boolean; onView: (key: string) => void;
}) {
  return <section className="cf-panel" aria-label="Audited batches">
    <h2>Audited batches</h2>
    <p>Repository manifests define these batches. Approval checks current server content and does not publish it.</p>
    {!batches.length && <p>No batch manifests available on this server.</p>}
    <div className="cf-batch-grid">{batches.map(batch => <article className="cf-batch-card" key={batch.key} data-batch-key={batch.key}>
      <h3>{batch.subjectName.kk} — BATCH {batch.batchId}</h3>
      <BatchMetrics batch={batch}/>
      <p className={batch.approvalReady ? "cf-ready" : "cf-muted"}>
        {batch.approvalReady ? "Ready for founder approval" : batch.blockers.length ? "Blocked — inspect report" : "No pending units"}
      </p>
      <button disabled={busy} onClick={() => onView(batch.key)}>View report</button>
      <button disabled={busy || !batch.approvalReady} onClick={() => onView(batch.key)}>Approve audited batch</button>
    </article>)}</div>
  </section>;
}

export function BatchReviewDialog({ batch, audit, busy, progress, onClose, onApprove }: {
  batch: AuditedBatchReport; audit: unknown; busy: boolean; progress: string;
  onClose: () => void;
  onApprove: (note: string, warnings: string[]) => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [note, setNote] = useState(""), [warnings, setWarnings] = useState<string[]>([]);
  useEffect(() => { dialog.current?.showModal(); }, []);
  const canApprove = batch.approvalReady && note.trim().length >= 12 && note.length <= 3000 &&
    batch.warnings.every(w => warnings.includes(w));
  return <dialog ref={dialog} className="cf-batch-dialog" aria-labelledby="cf-batch-title"
    onCancel={e => { e.preventDefault(); if (!busy) onClose(); }}>
    <h2 id="cf-batch-title">{batch.subjectName.kk} — BATCH {batch.batchId}</h2>
    <BatchMetrics batch={batch}/>
    <p>Audit source: {batch.auditFile}</p>
    {batch.blockers.length > 0 && <div role="alert"><h3>Approval blockers</h3><ul>{batch.blockers.map(b => <li key={b}>{b}</li>)}</ul></div>}
    <details><summary>Full audit manifest</summary><pre>{JSON.stringify(audit, null, 2)}</pre></details>
    <p>Confirm that you reviewed this audit. Each bounded transaction rechecks the entire batch. Approval writes founder receipts; it does not publish units, grant XP or change learningEvents.</p>
    {batch.warnings.map(w => <label key={w}><input type="checkbox" checked={warnings.includes(w)} disabled={busy}
      onChange={e => setWarnings(old => e.target.checked ? [...old, w] : old.filter(x => x !== w))}/> {w}</label>)}
    <label>Founder review note<textarea value={note} maxLength={3000} disabled={busy} onChange={e => setNote(e.target.value)} placeholder="What you reviewed and why this batch is ready (at least 12 characters)"/></label>
    <p role="status" aria-live="polite">{progress}</p>
    <button disabled={busy || !canApprove} onClick={() => onApprove(note, warnings)}>Confirm batch approval</button>
    <button disabled={busy} onClick={onClose}>Close report</button>
  </dialog>;
}
