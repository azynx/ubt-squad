import React, { useEffect, useState } from 'react';
import { Check, Copy, X } from 'lucide-react';
import { apiFetch } from '../../lib/apiFetch';

/** The number transfers go to. */
export const KASPI_PHONE = '+7 778 782 7809';
const KASPI_PHONE_RAW = '87787827809';

interface Request { id: string; code: string; amount: number; months: number; status: string }

function CopyRow({ label, value, copy }: { label: string; value: string; copy: string }) {
  const [done, setDone] = useState(false);
  return (
    <div className="kp-row">
      <span><small>{label}</small><b>{value}</b></span>
      <button type="button" onClick={() => { navigator.clipboard?.writeText(copy).then(() => { setDone(true); setTimeout(() => setDone(false), 1800); }); }}
        aria-label={`${label}: көшіру`}>
        {done ? <><Check size={16} aria-hidden="true" />Көшірілді</> : <><Copy size={16} aria-hidden="true" />Көшіру</>}
      </button>
    </div>
  );
}

/** Kaspi transfer checkout: number, amount and a code for the comment, then «Мен төледім». */
export function KaspiPay({ planId, planName, onClose, onSent }: { planId: string; planName: string; onClose: () => void; onSent: () => void }) {
  const [req, setReq] = useState<Request | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);

  useEffect(() => {
    apiFetch('/api/payments/request', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ planId }) })
      .then(async (r) => {
        const d = await r.json().catch(() => ({}));
        if (r.status === 401) throw new Error('Төлеу үшін алдымен аккаунтқа кір.');
        if (!r.ok) throw new Error(d.error || 'Қате шықты. Қайта көр.');
        setReq(d); if (d.status === 'pending') setSent(true);
      })
      .catch((e) => setError(e.message));
  }, [planId]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const paid = async () => {
    if (!req) return;
    setBusy(true);
    try {
      const r = await apiFetch(`/api/payments/${req.id}/paid`, { method: 'POST' });
      if (!r.ok) throw new Error((await r.json().catch(() => ({}))).error || 'Сақталмады');
      setSent(true); onSent();
    } catch (e: any) { setError(e.message); } finally { setBusy(false); }
  };

  return (
    <div className="kp-wrap" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="kp" role="dialog" aria-modal="true" aria-labelledby="kp-title">
        <header className="kp-head">
          <span className="kp-mark" aria-hidden="true">K</span>
          <div><strong id="kp-title">Kaspi арқылы төлеу</strong><small>{planName}</small></div>
          <button type="button" className="kp-x" onClick={onClose} aria-label="Жабу"><X /></button>
        </header>

        {error && <p className="kp-error" role="alert">{error}</p>}
        {!req && !error && <p className="kp-muted">Өтінім дайындалуда…</p>}

        {req && !sent && (
          <>
            <ol className="kp-steps">
              <li><span>1</span><p>Kaspi.kz қосымшасын аш: <b>Аударымдар</b> → <b>Телефон нөмірі бойынша</b>.</p></li>
              <li><span>2</span><p>Төмендегі нөмірге, дәл осы сомамен аудар.</p></li>
              <li><span>3</span><p>Аударымның хабарламасына кодыңды жаз: сол арқылы төлеміңді табамыз.</p></li>
            </ol>
            <div className="kp-card">
              <CopyRow label="Нөмір" value={KASPI_PHONE} copy={KASPI_PHONE_RAW} />
              <CopyRow label="Сома" value={`${req.amount.toLocaleString('ru-RU')} ₸`} copy={String(req.amount)} />
              <CopyRow label="Хабарлама (код)" value={req.code} copy={req.code} />
            </div>
            <button type="button" className="kp-btn" onClick={paid} disabled={busy}>{busy ? 'Жіберілуде…' : 'Мен төледім'}</button>
            <p className="kp-muted">Аударым тексерілген соң Pro {req.months} айға автоматты қосылады. Сұрақ болса: <a href="mailto:squadubt@gmail.com">squadubt@gmail.com</a>, <a href="tel:+77053541276">+7 705 354 12 76</a>.</p>
          </>
        )}

        {req && sent && (
          <div className="kp-done" role="status">
            <span className="kp-done-icon" aria-hidden="true"><Check size={30} /></span>
            <strong>Рахмет! Төлемің тексерілуде</strong>
            <p>Код: <b>{req.code}</b>. Аударым табылғанда Pro {req.months} айға қосылады, бетті жаңартсаң көрінеді.</p>
            <button type="button" className="kp-btn kp-btn--ghost" onClick={onClose}>Жабу</button>
          </div>
        )}
      </div>
    </div>
  );
}
