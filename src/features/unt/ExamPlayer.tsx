import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Bookmark, ClipboardList, Clock, Keyboard, X } from 'lucide-react';
import type { SubjectQuestion } from '../../data/subjects/types';
import { isAnswered, isMultiQuestion, type AnswerValue, type ExamSection, type ExamState } from './exam';
import { ReportFlag } from '../feedback/ReportFlag';
import { ExamTools } from './tools/ExamTools';

const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];
const clock = (s: number) => `${Math.floor(s / 3600)}:${String(Math.floor((s % 3600) / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

/**
 * ҰБТ run built around the answer sheet: the question on the left, the sheet on the right
 * (a drawer on phones). Answers can be marked on either; nothing is checked until the end.
 */
export function ExamPlayer({ title, sections, minutes, initial, onChange, onFinish, onClose }: {
  title: string;
  sections: ExamSection[];
  minutes: number;
  initial?: Partial<ExamState>;
  onChange: (state: ExamState) => void;
  onFinish: (state: ExamState) => void;
  onClose: () => void;
}) {
  const live = useMemo(() => sections.filter((s) => s.questions.length), [sections]);
  const flat = useMemo(() => live.flatMap((s, si) => s.questions.map((q, qi) => ({ s, si, q, qi }))), [live]);
  const [at, setAt] = useState(0);
  const [answers, setAnswers] = useState<Record<string, AnswerValue>>(initial?.answers ?? {});
  const [flags, setFlags] = useState<string[]>(initial?.flags ?? []);
  const [struck, setStruck] = useState<Record<string, number[]>>(initial?.struck ?? {});
  const [left, setLeft] = useState(initial?.left ?? minutes * 60);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const [help, setHelp] = useState(false);
  const times = useRef<Record<string, number>>({ ...(initial?.times ?? {}) });
  const cur = flat[at];

  const state = useCallback((): ExamState => ({ answers, flags, struck, times: { ...times.current }, left }), [answers, flags, struck, left]);

  // Clock: one tick per second, also counted against the question on screen.
  useEffect(() => {
    const t = window.setInterval(() => {
      setLeft((s) => s - 1);
      if (cur) times.current[cur.q.id] = (times.current[cur.q.id] ?? 0) + 1;
    }, 1000);
    return () => window.clearInterval(t);
  }, [cur]);
  useEffect(() => { if (left <= 0) onFinish(state()); }, [left]); // eslint-disable-line react-hooks/exhaustive-deps
  // Autosave every change, and every 10 s for the clock.
  useEffect(() => { onChange(state()); }, [answers, flags, struck]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (left % 10 === 0) onChange(state()); }, [left]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = overflow; };
  }, []);

  const isPicked = (id: string, i: number) => {
    const v = answers[id];
    return Array.isArray(v) ? v.includes(i) : v === i;
  };
  const answer = (q: SubjectQuestion, i: number) => setAnswers((a) => {
    const curVal = a[q.id];
    if (Array.isArray(q.answer)) {
      const prev = Array.isArray(curVal) ? curVal : [];
      let next: number[];
      if (prev.includes(i)) {
        next = prev.filter((x) => x !== i);
      } else {
        if (prev.length >= 3) return a;
        next = [...prev, i].sort((x, y) => x - y);
      }
      if (!next.length) {
        const { [q.id]: _, ...rest } = a;
        return rest;
      }
      return { ...a, [q.id]: next };
    }
    if (curVal !== i) return { ...a, [q.id]: i };
    const { [q.id]: _, ...rest } = a;
    return rest;
  });
  const flag = (id: string) => setFlags((f) => (f.includes(id) ? f.filter((x) => x !== id) : [...f, id]));
  const strike = (id: string, i: number) => setStruck((s) => {
    const list = s[id] ?? [];
    return { ...s, [id]: list.includes(i) ? list.filter((x) => x !== i) : [...list, i] };
  });
  const go = (i: number) => { if (i >= 0 && i < flat.length) setAt(i); };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (confirm || !cur || (e.target as HTMLElement)?.tagName === 'INPUT' || e.ctrlKey || e.metaKey || e.altKey) return;
      const k = e.key.toLowerCase();
      const letter = 'abcdef'.indexOf(k);
      const n = letter >= 0 ? letter : Number(k) - 1;
      if (n >= 0 && n < cur.q.options.length) { answer(cur.q, n); e.preventDefault(); }
      else if (k === 'arrowright') go(at + 1);
      else if (k === 'arrowleft') go(at - 1);
      else if (k === 'f') flag(cur.q.id);
      else if (k === '?') setHelp((h) => !h);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const answered = flat.filter(({ q }) => isAnswered(answers[q.id])).length;
  const flaggedLeft = flags.filter((f) => !isAnswered(answers[f])).length;

  const sheet = (
    <aside className="ux-sheet" aria-label="Жауап парағы">
      <div className="ux-sheet-head">
        <strong>Жауап парағы</strong>
        <span>{answered}/{flat.length}</span>
        <button type="button" className="ux-sheet-close" onClick={() => setSheetOpen(false)} aria-label="Парақты жабу"><X size={18} /></button>
      </div>
      <div className="ux-sheet-body">
        {live.map((s, si) => {
          const base = flat.findIndex((x) => x.si === si);
          return (
            <section key={s.subjectId} className="ux-sheet-sec">
              <h3>{s.name}</h3>
              {s.questions.map((q, qi) => {
                const idx = base + qi;
                return (
                  <div key={q.id} className="ux-row" data-current={idx === at || undefined} data-flag={flags.includes(q.id) || undefined}>
                    <button type="button" className="ux-row-no" onClick={() => { go(idx); setSheetOpen(false); }} aria-label={`${qi + 1}-сұраққа өту`}>{qi + 1}</button>
                    {q.options.map((_, i) => (
                      <button key={i} type="button" className="ux-bubble" data-filled={isPicked(q.id, i) || undefined}
                        aria-pressed={isPicked(q.id, i)} aria-label={`${qi + 1}-сұрақ, ${LETTERS[i]} нұсқасы`}
                        onClick={() => { answer(q, i); go(idx); }}>{LETTERS[i]}</button>
                    ))}
                  </div>
                );
              })}
            </section>
          );
        })}
      </div>
    </aside>
  );

  return (
    <div className="ln-root ux-exam" role="dialog" aria-modal="true" aria-label={title}>
      <header className="ux-exam-top">
        <button type="button" className="ln-x" onClick={onClose} aria-label="Шығу (прогресс сақталады)" title="Шығу: прогресс сақталады"><X /></button>
        <div className="ux-exam-title"><strong>{title}</strong><small>{cur?.s.name}</small></div>
        <span className="ux-timer" data-low={left < 600 || undefined} aria-label={`Қалған уақыт ${clock(Math.max(0, left))}`}><Clock size={18} aria-hidden="true" />{clock(Math.max(0, left))}</span>
        <button type="button" className="ln-x ux-only-wide" onClick={() => setHelp((h) => !h)} aria-label="Пернелер" title="Пернелер"><Keyboard /></button>
        <button type="button" className="ux-sheet-toggle" onClick={() => setSheetOpen(true)}><ClipboardList size={18} aria-hidden="true" />{answered}/{flat.length}</button>
        <button type="button" className="ln-btn ux-finish" onClick={() => setConfirm(true)}>Тапсыру</button>
      </header>
      <div className="ux-progress" aria-hidden="true"><i style={{ width: `${(answered / Math.max(1, flat.length)) * 100}%` }} /></div>

      <div className="ux-exam-main">
        <main className="ux-exam-q">
          {cur && (
            <div className="ux-q" key={cur.q.id}>
              <div className="ux-q-meta">
                <span>{cur.s.name}</span>
                <span>{cur.qi + 1} / {cur.s.questions.length}</span>
                <span className="ux-chip-diff" data-diff={cur.q.difficulty}>
                  {cur.q.difficulty === 'hard' ? 'Қиын' : cur.q.difficulty === 'medium' ? 'Орта' : 'Жеңіл'}
                </span>
                {isMultiQuestion(cur.q) && (
                  <span className="ux-chip-multi">Бірнеше жауап · 2 балл (3-ке дейін)</span>
                )}
                <button type="button" className="ux-flag" aria-pressed={flags.includes(cur.q.id)} onClick={() => flag(cur.q.id)}>
                  <Bookmark size={16} aria-hidden="true" fill={flags.includes(cur.q.id) ? 'currentColor' : 'none'} />{flags.includes(cur.q.id) ? 'Белгіленді' : 'Кейін қайту'}
                </button>
                <ReportFlag context={{ itemType: 'question', itemId: cur.q.id, subject: cur.s.name, text: cur.q.text }} />
              </div>
              <h2 className="ux-q-text">{cur.q.text}</h2>
              <div className="ux-options">
                {cur.q.options.map((o, i) => {
                  const off = struck[cur.q.id]?.includes(i);
                  const picked = isPicked(cur.q.id, i);
                  return (
                    <div key={i} className="ux-option" data-picked={picked || undefined} data-struck={off || undefined}>
                      <button type="button" className="ux-option-main" onClick={() => answer(cur.q, i)} aria-pressed={picked}>
                        <span className="ux-bubble" data-filled={picked || undefined} aria-hidden="true">{LETTERS[i]}</span>
                        <span>{o}</span>
                      </button>
                      <button type="button" className="ux-strike" onClick={() => strike(cur.q.id, i)} aria-pressed={!!off}
                        aria-label={off ? `${LETTERS[i]} нұсқасын қайтару` : `${LETTERS[i]} нұсқасын сызып тастау`} title={off ? 'Қайтару' : 'Сызып тастау'}>
                        <X size={16} aria-hidden="true" />
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </main>
        <div className="ux-sheet-dock" data-open={sheetOpen || undefined} onClick={(e) => e.target === e.currentTarget && setSheetOpen(false)}>{sheet}</div>
      </div>

      <footer className="ux-exam-foot">
        <button type="button" className="ln-btn ln-btn--ghost" onClick={() => go(at - 1)} disabled={at === 0} aria-label="Алдыңғы сұрақ"><ArrowLeft size={18} aria-hidden="true" /><span className="ux-only-wide">Алдыңғы</span></button>
        <ExamTools />
        <span className="ux-foot-mid">{flaggedLeft > 0 ? `${flaggedLeft} белгіленген сұрақ жауапсыз` : `${flat.length - answered} сұрақ жауапсыз`}</span>
        <button type="button" className="ln-btn" onClick={() => go(at + 1)} disabled={at === flat.length - 1} aria-label="Келесі сұрақ"><span className="ux-only-wide">Келесі</span><ArrowRight size={18} aria-hidden="true" /></button>
      </footer>

      {help && (
        <div className="ux-help" role="note">
          <strong>Пернелер</strong>
          <span><kbd>1</kbd>–<kbd>6</kbd> не <kbd>A</kbd>–<kbd>F</kbd> жауап белгілеу</span>
          <span><kbd>←</kbd> <kbd>→</kbd> сұрақтар арасында жүру</span>
          <span><kbd>F</kbd> кейін қайту белгісі</span>
          <span><kbd>×</kbd> қате деп ойлаған нұсқаны сызып тастау</span>
        </div>
      )}

      {confirm && (
        <div className="ln-sheet-wrap" onClick={(e) => e.target === e.currentTarget && setConfirm(false)}>
          <div className="ln-sheet" role="alertdialog" aria-modal="true" aria-label="Тестті тапсыру">
            <h2 style={{ margin: 0 }}>Тестті тапсырасың ба?</h2>
            <p className="ln-copy">{answered}/{flat.length} сұраққа жауап бердің.{flat.length - answered > 0 ? ` ${flat.length - answered} сұрақ бос қалады.` : ''}{flaggedLeft ? ` ${flaggedLeft} белгіленген сұрақ жауапсыз.` : ''}</p>
            <div className="ln-row">
              <button type="button" className="ln-btn" onClick={() => onFinish(state())}>Тапсыру</button>
              <button type="button" className="ln-btn ln-btn--ghost" onClick={() => setConfirm(false)}>Жалғастыру</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
