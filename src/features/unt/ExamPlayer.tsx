import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, Clock, X } from 'lucide-react';
import type { ExamSection } from './exam';

const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];
const clock = (s: number) => `${Math.floor(s / 3600)}:${String(Math.floor((s % 3600) / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

/** ҰБТ-style run: subjects as tabs, free navigation, answers checked only at the end. */
export function ExamPlayer({ title, sections, minutes, onFinish, onClose }: {
  title: string;
  sections: ExamSection[];
  minutes: number;
  onFinish: (answers: Record<string, number>) => void;
  onClose: () => void;
}) {
  const live = useMemo(() => sections.filter((s) => s.questions.length), [sections]);
  const [sec, setSec] = useState(0);
  const [pos, setPos] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [left, setLeft] = useState(minutes * 60);
  const [confirm, setConfirm] = useState(false);

  useEffect(() => {
    const t = window.setInterval(() => setLeft((s) => s - 1), 1000);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { window.clearInterval(t); document.body.style.overflow = overflow; };
  }, []);
  useEffect(() => { if (left <= 0) onFinish(answers); }, [left]); // eslint-disable-line react-hooks/exhaustive-deps

  const s = live[sec];
  const q = s?.questions[pos];
  const answered = Object.keys(answers).length;
  const total = live.reduce((n, x) => n + x.questions.length, 0);
  const go = (d: number) => {
    if (pos + d >= 0 && pos + d < s.questions.length) setPos(pos + d);
    else if (d > 0 && sec + 1 < live.length) { setSec(sec + 1); setPos(0); }
    else if (d < 0 && sec > 0) { setSec(sec - 1); setPos(live[sec - 1].questions.length - 1); }
  };

  return (
    <div className="ln-root ln-player ux-exam" role="dialog" aria-modal="true" aria-label={title}>
      <header className="ux-exam-top">
        <button type="button" className="ln-x" onClick={onClose} aria-label="Шығу"><X /></button>
        <strong className="ux-exam-title">{title}</strong>
        <span className="ux-timer" data-low={left < 600 || undefined}><Clock size={18} aria-hidden="true" />{clock(Math.max(0, left))}</span>
        <button type="button" className="ln-btn ux-finish" onClick={() => setConfirm(true)}>Аяқтау</button>
      </header>
      <nav className="ux-tabs" aria-label="Пәндер">
        {live.map((x, i) => {
          const done = x.questions.filter((qq) => answers[qq.id] !== undefined).length;
          return (
            <button key={x.subjectId} type="button" aria-pressed={i === sec} onClick={() => { setSec(i); setPos(0); }}>
              {x.name}<small>{done}/{x.questions.length}</small>
            </button>
          );
        })}
      </nav>

      <div className="ln-player-body">
        {q && (
          <div className="ln-step ux-q" key={q.id}>
            <span className="ln-tag">{s.name} · {pos + 1}/{s.questions.length}</span>
            <h2 className="ux-q-text">{q.text}</h2>
            <div className="ln-options">
              {q.options.map((o, i) => (
                <button key={i} type="button" className="ln-option" data-state={answers[q.id] === i ? 'picked' : undefined}
                  onClick={() => setAnswers((a) => ({ ...a, [q.id]: i }))}>
                  <kbd>{LETTERS[i]}</kbd><span>{o}</span>
                </button>
              ))}
            </div>
            <div className="ux-grid" aria-label="Сұрақтар">
              {s.questions.map((qq, i) => (
                <button key={qq.id} type="button" aria-current={i === pos || undefined} data-done={answers[qq.id] !== undefined || undefined}
                  onClick={() => setPos(i)}>{i + 1}</button>
              ))}
            </div>
          </div>
        )}
      </div>

      <footer className="ln-player-foot">
        <div className="ln-foot-inner">
          <button type="button" className="ln-btn ln-btn--ghost" onClick={() => go(-1)} disabled={sec === 0 && pos === 0}><ArrowLeft size={18} aria-hidden="true" />Алдыңғы</button>
          <span className="ln-kicker">{answered}/{total} жауап</span>
          <button type="button" className="ln-btn" onClick={() => go(1)} disabled={sec === live.length - 1 && pos === (s?.questions.length ?? 1) - 1}>Келесі<ArrowRight size={18} aria-hidden="true" /></button>
        </div>
      </footer>

      {confirm && (
        <div className="ln-sheet-wrap" onClick={(e) => e.target === e.currentTarget && setConfirm(false)}>
          <div className="ln-sheet" role="alertdialog" aria-modal="true" aria-label="Тестті аяқтау">
            <h2 style={{ margin: 0 }}>Тестті аяқтайсың ба?</h2>
            <p className="ln-copy">{answered}/{total} сұраққа жауап бердің.{answered < total ? ` ${total - answered} сұрақ бос қалады.` : ''}</p>
            <div className="ln-row">
              <button type="button" className="ln-btn" onClick={() => onFinish(answers)}>Иә, аяқтау</button>
              <button type="button" className="ln-btn ln-btn--ghost" onClick={() => setConfirm(false)}>Жалғастыру</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
