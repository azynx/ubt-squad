import React, { useEffect, useState } from 'react';
import { apiFetch } from '../../lib/apiFetch';
import { useIeltsLang } from './i18n';
import { VOICE_MINUTES } from './voicePersonas';

type List = 'tester' | 'paid';
interface Row { id: string; email: string }

/** Founder only: who may call the AI partner. Course buyers are testers automatically. */
export function VoiceAdmin() {
  const { t } = useIeltsLang();
  const [rows, setRows] = useState<Record<List, Row[]>>({ tester: [], paid: [] });
  const [email, setEmail] = useState('');
  const [list, setList] = useState<List>('tester');
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<{ ok: boolean; text: string } | null>(null);

  const load = () => apiFetch('/api/ai/ielts/voice/members').then((r) => r.json()).then((d) => setRows({ tester: d.tester || [], paid: d.paid || [] })).catch(() => {});
  useEffect(() => { load(); }, []);

  const write = async (target: List, address: string, remove = false) => {
    setBusy(true); setNote(null);
    try {
      const r = await apiFetch('/api/ai/ielts/voice/members', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ list: target, email: address, remove }) });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(d.error || 'error');
      setNote({ ok: true, text: remove ? t(['Убрано.', 'Алынды.']) : t(['Добавлено.', 'Қосылды.']) });
      if (!remove) setEmail('');
      await load();
    } catch (e: any) {
      setNote({ ok: false, text: e?.message || t(['Ошибка.', 'Қате.']) });
    } finally { setBusy(false); }
  };

  return (
    <section className="il-sheet il-stack--lg">
      <h2 className="il-h3">📞 {t(['AI-звонки: доступ', 'AI-қоңырау: қолжетімділік'])}</h2>
      <p className="il-muted">
        {t([
          `Звонки не входят в курс: звонить могут только те, кого ты добавишь здесь. Тестировщики: ${VOICE_MINUTES.tester} мин в день. Оплатившие звонки: ${VOICE_MINUTES.paid} мин в день.`,
          `Қоңырау курсқа кірмейді: тек осында қосқан адамдар ғана қоңырау шала алады. Тестілеушілер: күніне ${VOICE_MINUTES.tester} мин. Қоңырауға төлегендер: күніне ${VOICE_MINUTES.paid} мин.`,
        ])}
      </p>
      <form className="il-stack" onSubmit={(e) => { e.preventDefault(); if (email.trim()) write(list, email.trim()); }}>
        <div className="il-field">
          <label htmlFor="il-voice-email">E-mail</label>
          <input id="il-voice-email" className="il-input" value={email} autoComplete="off" onChange={(e) => setEmail(e.target.value)} placeholder="student@gmail.com" />
        </div>
        <div className="il-btn-row">
          <select className="il-select" value={list} onChange={(e) => setList(e.target.value as List)} aria-label={t(['Список', 'Тізім'])}>
            <option value="tester">{t(['Тестировщик', 'Тестілеуші'])} · {VOICE_MINUTES.tester} min</option>
            <option value="paid">{t(['Оплатил звонки', 'Қоңырауға төледі'])} · {VOICE_MINUTES.paid} min</option>
          </select>
          <button type="submit" className="b-btn" disabled={busy || !email.trim()}>{t(['Добавить', 'Қосу'])}</button>
        </div>
        {note && <div className={`il-note${note.ok ? '' : ' il-note--warn'}`} role="status">{note.text}</div>}
      </form>
      {(['paid', 'tester'] as List[]).map((key) => (
        <div className="il-stack" key={key}>
          <strong>{key === 'paid' ? t(['Оплатили звонки', 'Қоңырауға төлегендер']) : t(['Тестировщики', 'Тестілеушілер'])} · {rows[key].length}</strong>
          {rows[key].map((r) => (
            <div className="il-between" key={r.id}>
              <span>{r.email}</span>
              <button type="button" className="il-link" disabled={busy} onClick={() => write(key, r.email, true)}>{t(['Убрать', 'Алып тастау'])}</button>
            </div>
          ))}
        </div>
      ))}
    </section>
  );
}
