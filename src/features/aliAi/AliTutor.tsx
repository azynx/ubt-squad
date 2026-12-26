import React, { useState } from 'react';
import { Palette, Send, Sparkles } from 'lucide-react';
import { apiFetch } from '../../lib/apiFetch';
import { VisualBoard, type VisualAnswer } from './VisualBoard';
import './aliAi.css';

interface AliTutorProps {
  question: string;
  options: string[];
  correct: string;
  chosen: string;
  explanation?: string;
}

type Mode = 'visual' | 'explain' | 'simple' | 'remember' | 'ask';

const ACTIONS: { mode: Mode; label: string }[] = [
  { mode: 'explain', label: 'Неге қате?' },
  { mode: 'simple', label: 'Қарапайым тілмен' },
  { mode: 'remember', label: 'Қалай есте сақтаймын?' },
];

/** Али AI under an answered question: quick explanations, or one typed question at a time. */
export function AliTutor({ question, options, correct, chosen, explanation }: AliTutorProps) {
  const [busy, setBusy] = useState(false);
  const [answer, setAnswer] = useState('');
  const [visual, setVisual] = useState<VisualAnswer | null>(null);
  const [message, setMessage] = useState('');
  const [failed, setFailed] = useState('');

  const ask = async (mode: Mode) => {
    setBusy(true);
    setFailed('');
    try {
      const res = await apiFetch('/api/ai/tutor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mode, question, options, correct, chosen, explanation, message }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !(data?.message || data?.visual)) throw new Error(data?.error);
      setVisual(data.visual ?? null);
      setAnswer(data.message ?? '');
      if (mode === 'ask') setMessage('');
    } catch (err) {
      setFailed(err instanceof Error && err.message ? err.message : 'Али AI қазір жауап бере алмады. Қайта көр.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="ai" aria-label="Али AI репетиторы">
      <header className="ai-head">
        <img src="/curator_ali.jpg" alt="" />
        <b>Али AI</b>
        <Sparkles size={15} aria-hidden="true" />
      </header>

      <button type="button" className="ai-main" disabled={busy} onClick={() => ask('visual')}>
        <Palette size={18} aria-hidden="true" />
        Көрнекі түсіндір
      </button>

      <div className="ai-actions">
        {ACTIONS.map((a) => (
          <button key={a.mode} type="button" disabled={busy} onClick={() => ask(a.mode)}>
            {a.label}
          </button>
        ))}
      </div>

      {busy && <p className="ai-wait">Али ойланып жатыр…</p>}
      {!busy && visual && <VisualBoard answer={visual} />}
      {!busy && answer && <p className="ai-answer">{answer}</p>}
      {failed && <p className="ai-failed">{failed}</p>}

      <form
        className="ai-ask"
        onSubmit={(e) => {
          e.preventDefault();
          if (message.trim()) ask('ask');
        }}
      >
        <input
          type="text"
          value={message}
          maxLength={300}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Осы сұрақ бойынша сұра…"
          aria-label="Али AI-ға сұрақ"
          disabled={busy}
          // The quiz listens for letters and Enter on the window; typing here must not answer it.
          onKeyDown={(e) => e.stopPropagation()}
        />
        <button type="submit" disabled={busy || !message.trim()} aria-label="Жіберу">
          <Send size={18} />
        </button>
      </form>
      <small>Али AI қателесуі мүмкін. Маңызды деректі оқулықтан тексер.</small>
    </section>
  );
}
