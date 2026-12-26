import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Check, Clock, RotateCcw, X, Zap } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { canonicalToQuizQuestion } from '../../types/canonicalQuestion';
import type { QuestionBankItem } from '../../data/questionBank/types';
import { markAnswer, saveBest, shuffle, type TrainerSubject } from './pools';
import { ReportFlag } from '../feedback/ReportFlag';
import { memeFinale, memeReaction } from '../memes/memeBus';

/**
 * practice: feedback after each answer.
 * blitz: endless questions until the clock runs out, instant feedback.
 * exam: ҰБТ-style run, no feedback until the end, overall time limit.
 */
export type PlayerMode = 'practice' | 'blitz' | 'exam';

interface Props {
  title: string;
  mode: PlayerMode;
  questions: QuestionBankItem[];
  /** Subject used for the local mistakes list; exam mixes subjects and passes per-question. */
  subject?: TrainerSubject;
  seconds?: number;
  bestKey?: string;
  /** false: no XP request and no trainer mistakes list (questions the server does not know). */
  xp?: boolean;
  /** Called after every answer, e.g. to keep a section's own progress. */
  onAnswer?: (q: QuestionBankItem, correct: boolean) => void;
  onClose: () => void;
}

interface Answer { id: string; picked: string; correct: boolean }

const LETTERS = ['A', 'B', 'C', 'D', 'E'];
const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.max(0, s) % 60).padStart(2, '0')}`;
const subjectOf = (q: QuestionBankItem): TrainerSubject => (q.subjectId === 'history' ? 'history' : 'math');

export function TrainerPlayer({ title, mode, questions, seconds, bestKey, xp = true, onAnswer, onClose }: Props) {
  const app = useApp();
  const [queue, setQueue] = useState(() => (mode === 'blitz' ? shuffle(questions) : questions));
  const [pos, setPos] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [done, setDone] = useState(false);
  const [left, setLeft] = useState(seconds ?? 0);
  const [record, setRecord] = useState(false);
  const shownAt = useRef(Date.now());
  const q = queue[pos];
  const revealed = mode !== 'exam' && picked !== null;

  useEffect(() => {
    if (!seconds || done) return;
    const t = window.setInterval(() => setLeft((s) => s - 1), 1000);
    return () => window.clearInterval(t);
  }, [seconds, done]);
  useEffect(() => { if (seconds && left <= 0 && !done) finish(); }, [left]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { shownAt.current = Date.now(); }, [pos]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const score = answers.filter((a) => a.correct).length;

  const finish = () => setDone(true);
  // Runs after the last answer has reached state, so the saved score is complete.
  useEffect(() => {
    if (done && mode !== 'blitz') memeFinale(score / Math.max(1, queue.length));
    if (done && bestKey) setRecord(saveBest(bestKey, mode === 'blitz' ? score : Math.round((score / Math.max(1, queue.length)) * 100)));
  }, [done]); // eslint-disable-line react-hooks/exhaustive-deps

  function choose(optionId: string) {
    if (!q || picked !== null || done) return;
    const correct = optionId === q.correctAnswer;
    setPicked(optionId);
    setAnswers((a) => [...a, { id: q.id, picked: optionId, correct }]);
    onAnswer?.(q, correct);
    if (mode !== 'exam') memeReaction(correct ? 'right' : 'wrong', mode === 'blitz' ? 'toast' : 'full');
    const secs = Math.max(1, Math.round((Date.now() - shownAt.current) / 1000));
    if (xp) try {
      markAnswer(subjectOf(q), q.id, correct);
      const quiz = { ...canonicalToQuizQuestion(q), correctAnswerId: q.correctAnswer };
      app.answerQuestion(q.id, optionId, secs, quiz as any);
    } catch {
      /* XP is a bonus; the trainer keeps working offline */
    }
    if (mode === 'exam') window.setTimeout(next, 250);
    else if (mode === 'blitz') window.setTimeout(next, correct ? 450 : 1100);
  }

  function next() {
    setPicked(null);
    if (pos + 1 < queue.length) setPos(pos + 1);
    else if (mode === 'blitz') { setQueue((list) => [...list, ...shuffle(questions)]); setPos(pos + 1); }
    else finish();
  }

  function restart() {
    setQueue(shuffle(questions));
    setPos(0); setPicked(null); setAnswers([]); setDone(false); setRecord(false); setLeft(seconds ?? 0);
  }

  const wrong = useMemo(() => answers.filter((a) => !a.correct), [answers]);
  const byId = useMemo(() => new Map(queue.map((x) => [x.id, x])), [queue]);

  return (
    <div className="tr-overlay" role="dialog" aria-modal="true" aria-label={title}>
      <div className="tr-sheet tr-player">
        <header className="tr-player-head">
          <div>
            <span className="tr-kicker">{title}</span>
            <strong>
              {done ? 'Нәтиже' : mode === 'blitz' ? `${score} ұпай` : `${pos + 1} / ${queue.length}`}
            </strong>
          </div>
          <div className="tr-player-side">
            {seconds && !done ? (
              <span className="tr-pill" data-tone={left <= 10 ? 'hot' : undefined}><Clock size={16} aria-hidden="true" />{clock(left)}</span>
            ) : null}
            <button type="button" className="tr-icon" onClick={onClose} aria-label="Жабу"><X /></button>
          </div>
        </header>
        {!done && (
          <div className="tr-bar" aria-hidden="true">
            <i style={{ width: `${mode === 'blitz' ? (left / (seconds || 1)) * 100 : (pos / queue.length) * 100}%` }} />
          </div>
        )}

        {!done && q && (
          <div className="tr-question" key={q.id + pos}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
              <span className="tr-chip">{q.topicName}</span>
              <ReportFlag context={{ itemType: 'question', itemId: q.id, subject: q.subjectId, topic: q.topicName, text: q.questionText }} />
            </div>
            <h2>{q.questionText}</h2>
            <div className="tr-options">
              {q.options.map((o, i) => {
                const state = !revealed ? (picked === o.id ? 'picked' : undefined)
                  : o.id === q.correctAnswer ? 'right' : o.id === picked ? 'wrong' : 'dim';
                return (
                  <button key={o.id} type="button" className="tr-option" data-state={state} onClick={() => choose(o.id)} disabled={picked !== null}>
                    <b>{LETTERS[i]}</b>
                    <span>{o.text}</span>
                    {state === 'right' && <Check size={18} aria-hidden="true" />}
                    {state === 'wrong' && <X size={18} aria-hidden="true" />}
                  </button>
                );
              })}
            </div>
            {revealed && mode === 'practice' && (
              <div className="tr-feedback" data-ok={picked === q.correctAnswer || undefined} role="status">
                <strong>{picked === q.correctAnswer ? 'Дұрыс!' : 'Қате'}</strong>
                <p>{q.explanation}</p>
                <button type="button" className="tr-btn" data-color="lime" onClick={next} autoFocus>
                  {pos + 1 < queue.length ? 'Келесі' : 'Нәтиже'} <ArrowRight size={18} aria-hidden="true" />
                </button>
              </div>
            )}
          </div>
        )}

        {done && (
          <div className="tr-result">
            <div className="tr-result-score" data-color={mode === 'blitz' ? 'yellow' : score / Math.max(1, answers.length) >= 0.7 ? 'lime' : 'pink'}>
              {mode === 'blitz' ? <Zap size={28} aria-hidden="true" /> : null}
              <strong>{mode === 'blitz' ? score : `${score} / ${queue.length}`}</strong>
              <span>{mode === 'blitz' ? `дұрыс жауап · ${answers.length} сұрақ` : `${Math.round((score / Math.max(1, queue.length)) * 100)}% дұрыс`}</span>
              {record && <em>Жаңа рекорд!</em>}
            </div>
            {mode === 'exam' && <ExamBreakdown answers={answers} byId={byId} total={queue} />}
            {wrong.length > 0 && (
              <details className="tr-review" open={mode !== 'blitz'}>
                <summary>Қателер ({wrong.length}){xp ? ' — «Қатемен жұмыс» бөліміне қосылды' : ''}</summary>
                <ol>
                  {wrong.slice(0, 40).map((a) => {
                    const item = byId.get(a.id)!;
                    const right = item.options.find((o) => o.id === item.correctAnswer)?.text;
                    return (
                      <li key={a.id}>
                        <p>{item.questionText}</p>
                        <p className="tr-review-right">Дұрыс жауап: {right}</p>
                        <p className="tr-review-why">{item.explanation}</p>
                      </li>
                    );
                  })}
                </ol>
              </details>
            )}
            <div className="tr-actions">
              <button type="button" className="tr-btn" data-color="lime" onClick={restart}><RotateCcw size={18} aria-hidden="true" />Қайта бастау</button>
              <button type="button" className="tr-btn" data-color="paper" onClick={onClose}>Тренажерге қайту</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function ExamBreakdown({ answers, byId, total }: { answers: Answer[]; byId: Map<string, QuestionBankItem>; total: QuestionBankItem[] }) {
  const part = (subject: TrainerSubject) => {
    const n = total.filter((q) => subjectOf(q) === subject).length;
    const ok = answers.filter((a) => a.correct && subjectOf(byId.get(a.id)!) === subject).length;
    return { n, ok };
  };
  const h = part('history'), m = part('math');
  return (
    <div className="tr-stats">
      <div className="tr-stat" data-color="yellow"><strong>{h.ok} / {h.n}</strong><span>Қазақстан тарихы</span></div>
      <div className="tr-stat" data-color="purple"><strong>{m.ok} / {m.n}</strong><span>Математикалық сауаттылық</span></div>
      <div className="tr-stat" data-color="paper"><strong>{answers.length} / {total.length}</strong><span>жауап берілді</span></div>
    </div>
  );
}
