import React, { useEffect, useRef, useState } from 'react';
import { Crown, Send, Sparkles } from 'lucide-react';
import { apiFetch } from '../../lib/apiFetch';
import { usePlan } from './plan';

interface Msg { role: 'user' | 'bot'; text: string }
const KEY = 'ubt-squad-chat-v1';
const IDEAS = ['ҰБТ-ға 3 айда қалай дайындалам?', 'Абылай хан туралы қысқаша түсіндір', 'Пайыз есептерін шығару жолы қандай?', 'Бүгінге оқу жоспарын құрып бер'];

/** ҰБТ SQUAD helper: free plan 5 messages a day, Pro unlimited (the server enforces the limit). */
export function SquadChat({ onUpgrade }: { onUpgrade: () => void }) {
  const { info, reload } = usePlan();
  const [msgs, setMsgs] = useState<Msg[]>(() => { try { return JSON.parse(sessionStorage.getItem(KEY) || '[]'); } catch { return []; } });
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const end = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try { sessionStorage.setItem(KEY, JSON.stringify(msgs.slice(-30))); } catch { /* not kept */ }
    end.current?.scrollIntoView({ block: 'end', behavior: 'smooth' });
  }, [msgs]);

  const pro = info?.plan === 'pro';
  const left = info && !pro && info.chat.limit !== null ? Math.max(0, info.chat.limit - info.chat.used) : null;

  const send = async (value = text) => {
    const q = value.trim();
    if (!q || busy) return;
    const next = [...msgs, { role: 'user' as const, text: q }];
    setMsgs(next); setText(''); setBusy(true); setError('');
    try {
      const r = await apiFetch('/api/ai/squad-chat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ messages: next }) });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) { setError(d.error || 'Қате шықты. Қайта көр.'); setMsgs(msgs); setText(q); }
      else setMsgs([...next, { role: 'bot', text: d.reply }]);
    } catch {
      setError('Байланыс жоқ. Интернетті тексер.'); setMsgs(msgs); setText(q);
    } finally {
      setBusy(false); reload();
    }
  };

  return (
    <section className="ln-card ux-chat" aria-label="ҰБТ SQUAD көмекші">
      <header className="ux-chat-head">
        <span className="ux-chat-avatar" aria-hidden="true"><Sparkles /></span>
        <div><strong>SQUAD көмекші</strong><small>{pro ? 'Pro · шексіз' : left === null ? 'Тегін тариф' : `Бүгін тағы ${left}/5 хабарлама`}</small></div>
        {!pro && <button type="button" className="ln-btn ln-btn--ghost ux-chat-pro" onClick={onUpgrade}><Crown size={16} aria-hidden="true" />Pro</button>}
      </header>
      <div className="ux-chat-log" aria-live="polite">
        {msgs.length === 0 && (
          <div className="ux-chat-empty">
            <p>Сәлем! Мен ҰБТ-ға дайындалуға көмектесемін: тақырыпты түсіндіремін, жоспар құрамын, есептің жолын көрсетемін.</p>
            <div className="ux-ideas">{IDEAS.map((i) => <button key={i} type="button" onClick={() => send(i)} disabled={busy || left === 0}>{i}</button>)}</div>
          </div>
        )}
        {msgs.map((m, i) => <div key={i} className="ux-msg" data-role={m.role}>{m.text}</div>)}
        {busy && <div className="ux-msg ux-typing" data-role="bot"><i /><i /><i /></div>}
        <div ref={end} />
      </div>
      {error && <p className="ux-chat-error" role="alert">{error}{!pro && left === 0 && <> <button type="button" className="ln-link" onClick={onUpgrade}>Pro-ға өту →</button></>}</p>}
      <form className="ux-chat-form" onSubmit={(e) => { e.preventDefault(); send(); }}>
        <input className="ln-input" value={text} onChange={(e) => setText(e.target.value)} maxLength={2000}
          placeholder={left === 0 ? 'Бүгінгі 5 хабарлама таусылды' : 'Сұрағыңды жаз…'} disabled={left === 0} aria-label="Хабарлама" />
        <button type="submit" className="ln-btn" disabled={busy || !text.trim() || left === 0} aria-label="Жіберу"><Send size={18} aria-hidden="true" /></button>
      </form>
    </section>
  );
}
