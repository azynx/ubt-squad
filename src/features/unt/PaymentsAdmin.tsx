import React, { useEffect, useState } from 'react';
import { Check, RefreshCw, X } from 'lucide-react';
import { apiFetch } from '../../lib/apiFetch';

interface Item { id: string; code: string; email: string; name: string; planId: string; months: number; amount: number; paidAt?: string; createdAt: string }

/** Founder-only list of «Мен төледім» requests: check Kaspi, then grant Pro or reject. */
export function PaymentsAdmin() {
  const [items, setItems] = useState<Item[] | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState<string | null>(null);
  const load = () => {
    setError('');
    apiFetch('/api/admin/payments').then(async (r) => {
      const d = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(d.error || 'Жүктелмеді');
      setItems(d.items);
    }).catch((e) => setError(e.message));
  };
  useEffect(load, []);
  const decide = async (id: string, action: 'approve' | 'reject') => {
    setBusy(id);
    try {
      const r = await apiFetch(`/api/admin/payments/${id}/${action}`, { method: 'POST' });
      if (!r.ok) throw new Error((await r.json().catch(() => ({}))).error || 'Сақталмады');
      setItems((list) => (list ?? []).filter((x) => x.id !== id));
    } catch (e: any) { setError(e.message); } finally { setBusy(null); }
  };
  return (
    <section className="ln-card kp-admin" aria-label="Төлем өтінімдері">
      <div className="ln-head">
        <h2 className="ln-side-title" style={{ margin: 0 }}>Төлем өтінімдері (тек саған көрінеді)</h2>
        <button type="button" className="ln-btn ln-btn--ghost" onClick={load}><RefreshCw size={16} aria-hidden="true" />Жаңарту</button>
      </div>
      <p className="ln-side-text">Kaspi-де аударымды код бойынша тап. Сома мен код сәйкес келсе — «Pro беру».</p>
      {error && <p className="kp-error" role="alert">{error}</p>}
      {items === null ? <p className="ln-side-text">Жүктелуде…</p> : items.length === 0 ? <p className="ln-side-text">Жаңа өтінім жоқ.</p> : (
        <ul className="kp-list">
          {items.map((x) => (
            <li key={x.id}>
              <span className="kp-code">{x.code}</span>
              <span className="kp-who"><b>{x.name || x.email}</b><small>{x.email} · {x.months} ай · {x.amount.toLocaleString('ru-RU')} ₸ · {new Date(x.paidAt ?? x.createdAt).toLocaleString('kk-KZ')}</small></span>
              <button type="button" className="ln-btn" disabled={busy === x.id} onClick={() => decide(x.id, 'approve')}><Check size={16} aria-hidden="true" />Pro беру</button>
              <button type="button" className="ln-btn ln-btn--ghost" disabled={busy === x.id} onClick={() => decide(x.id, 'reject')} aria-label={`${x.code} өтінімін қабылдамау`}><X size={16} aria-hidden="true" /></button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
