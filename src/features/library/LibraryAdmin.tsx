import React, { useEffect, useState } from 'react';
import { KeyRound, UserCheck } from 'lucide-react';
import { grantAccess, listAccess, revokeAccess, type AccessRecord } from './libraryAccess';

/** Founder panel: open the library for a student after their Kaspi receipt, or take it back. */
export function LibraryAdmin() {
  const [input, setInput] = useState('');
  const [list, setList] = useState<AccessRecord[]>([]);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ tone: 'ok' | 'error'; text: string } | null>(null);

  const load = () =>
    listAccess()
      .then(setList)
      .catch(() => setMsg({ tone: 'error', text: 'Тізім ашылмады. Firestore ережелері жарияланғанын тексер.' }));

  useEffect(() => {
    load();
  }, []);

  const grant = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    setBusy(true);
    setMsg(null);
    try {
      const who = await grantAccess(input);
      setMsg({ tone: 'ok', text: `«${who}» үшін Кітапхана ашылды.` });
      setInput('');
      load();
    } catch {
      setMsg({ tone: 'error', text: 'Рұқсат берілмеді. Firestore ережелері жарияланғанын тексер.' });
    } finally {
      setBusy(false);
    }
  };

  const revoke = async (r: AccessRecord) => {
    setBusy(true);
    try {
      await revokeAccess(r.id);
      setMsg({ tone: 'ok', text: `«${r.email}» рұқсаты жабылды.` });
      load();
    } catch {
      setMsg({ tone: 'error', text: 'Рұқсат жабылмады.' });
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="lb-page pay" aria-label="Кітапхана рұқсаттары">
      <div className="pay-card">
        <div className="pay-hero">
          <span className="pay-badge">
            <KeyRound size={13} />
            Тек админге
          </span>
          <h2>Кітапхана рұқсаттары</h2>
          <p className="pay-once">Чекті тексер, сосын оқушының поштасын енгіз.</p>
        </div>
        <div className="pay-admin">
          <form onSubmit={grant}>
            <input type="text" inputMode="email" value={input} onChange={e => setInput(e.target.value)} placeholder="оқушы поштасы немесе UID" aria-label="Оқушы поштасы немесе UID" />
            <button type="submit" className="pay-btn pay-btn-main" disabled={busy}>
              <UserCheck size={18} />
              Ашу
            </button>
          </form>
          {msg && (
            <p className="pay-msg" data-tone={msg.tone}>
              {msg.text}
            </p>
          )}
          <strong className="pay-admin-count">Ашылған аккаунттар: {list.length}</strong>
          <ul>
            {list.map(r => (
              <li key={r.id}>
                <span>
                  {r.email}
                  {r.grantedAt && <small>{new Date(r.grantedAt).toLocaleDateString('kk-KZ')}</small>}
                </span>
                <button type="button" onClick={() => revoke(r)} disabled={busy}>
                  Жабу
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
