import React, { useEffect } from 'react';
import { BookOpen, Check, ChevronRight, ClipboardList, Gamepad2, Layers, Sparkles, X } from 'lucide-react';
import type { KonspektTopic } from '../../data/subjects/types';
import { Visual } from './Visual';
import './mode.css';

/**
 * How a student goes through a subject:
 * - mix   «Конспект + Duolingo» (recommended): read the topic's notes, then lock them in with lessons and a test;
 * - notes «Конспект»: the subject as a book, every topic's full notes plus its test;
 * - duo   «Duolingo»: the game map of one-minute lessons.
 * Chosen once on the first subject, changeable from every course header.
 */
export type StudyMode = 'mix' | 'notes' | 'duo';

const MODE_KEY = 'ubt-subject-mode-v1';
const READ_KEY = 'ubt-konspekt-read-v1';

export function readStudyMode(): StudyMode | null {
  try {
    const v = localStorage.getItem(MODE_KEY);
    return v === 'mix' || v === 'notes' || v === 'duo' ? v : null;
  } catch {
    return null;
  }
}
export function saveStudyMode(mode: StudyMode) {
  try { localStorage.setItem(MODE_KEY, mode); } catch { /* the choice lasts for this visit */ }
}

export const MODE_LABEL: Record<StudyMode, string> = { mix: 'Конспект + Duolingo', notes: 'Конспект', duo: 'Duolingo стилі' };

/** Topics whose notes the student has opened, for the ✓ in the book view. */
export function readTopics(): Set<string> {
  try { return new Set(JSON.parse(localStorage.getItem(READ_KEY) || '[]') as string[]); } catch { return new Set(); }
}
export function markTopicRead(topicId: string) {
  try {
    const set = readTopics();
    if (set.has(topicId)) return;
    set.add(topicId);
    localStorage.setItem(READ_KEY, JSON.stringify([...set].slice(-3000)));
  } catch { /* not remembered */ }
}

const OPTIONS: { id: StudyMode; icon: React.ElementType; title: string; text: string; points: string[]; badge?: string }[] = [
  {
    id: 'mix', icon: Layers, title: 'Конспект + Duolingo', badge: 'Ұсынылады',
    text: 'Алдымен тақырыптың конспектін оқисың, сосын минуттық сабақтар мен тестпен бекітесің.',
    points: ['Толық теория', 'Ойын сияқты сабақтар', 'Тест және XP'],
  },
  {
    id: 'notes', icon: BookOpen, title: 'Конспект',
    text: 'ҰБТ-ға керектің бәрі бір бетте: анықтамалар, даталар, формулалар, мысалдар.',
    points: ['Кітап сияқты оқу', 'Есте сақтайтын фактілер', 'Әр тақырыпқа тест'],
  },
  {
    id: 'duo', icon: Gamepad2, title: 'Duolingo стилі',
    text: 'Картадағы қысқа сабақтар: тапсырма, жұлдыз, XP. Ойнап отырып үйрен.',
    points: ['1 минуттық сабақтар', 'Карта мен жұлдыздар', 'Тест және XP'],
  },
];

export function ModePicker({ current, subject, onPick, onClose }: {
  current: StudyMode | null;
  subject: string;
  onPick: (mode: StudyMode) => void;
  /** Absent on the first choice: a mode must be picked once. */
  onClose?: () => void;
}) {
  useEffect(() => {
    if (!onClose) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div className="gm-sheet-wrap" onClick={(e) => onClose && e.target === e.currentTarget && onClose()}>
      <div className="gm-sheet sm-picker" role="dialog" aria-modal="true" aria-label="Оқу тәсілі">
        <div className="gm-sheet-head">
          <div>
            <span className="ln-kicker">{subject}</span>
            <h2>Қалай оқығың келеді?</h2>
          </div>
          {onClose && <button type="button" className="ln-x" onClick={onClose} aria-label="Жабу"><X /></button>}
        </div>
        <div className="sm-options" role="radiogroup" aria-label="Оқу тәсілі">
          {OPTIONS.map((o, i) => {
            const Icon = o.icon;
            return (
              <button key={o.id} type="button" role="radio" aria-checked={current === o.id} className="sm-option"
                data-best={o.badge ? '' : undefined} style={{ '--i': i } as React.CSSProperties} onClick={() => onPick(o.id)}>
                <span className="sm-option-icon" aria-hidden="true"><Icon size={26} /></span>
                <span className="sm-option-body">
                  <span className="sm-option-title">
                    <strong>{o.title}</strong>
                    {o.badge && <em><Sparkles size={13} aria-hidden="true" />{o.badge}</em>}
                  </span>
                  <small>{o.text}</small>
                  <span className="sm-points">{o.points.map((p) => <span key={p}><Check size={13} aria-hidden="true" />{p}</span>)}</span>
                </span>
                {current === o.id ? <Check className="sm-option-go" size={20} aria-hidden="true" /> : <ChevronRight className="sm-option-go" size={20} aria-hidden="true" />}
              </button>
            );
          })}
        </div>
        <p className="sm-foot">Тәсілді кез келген уақытта пәннің жоғарғы жағынан ауыстыруға болады.</p>
      </div>
    </div>
  );
}

/** Splits notes text into paragraphs and bullet lists ("- " lines). */
function Rich({ text }: { text: string }) {
  const blocks = text.split(/\n\s*\n/).map((b) => b.trim()).filter(Boolean);
  return (
    <>
      {blocks.map((b, i) => {
        const lines = b.split('\n').map((l) => l.trim()).filter(Boolean);
        if (lines.every((l) => l.startsWith('- '))) {
          return <ul key={i} className="sm-list">{lines.map((l, k) => <li key={k}>{l.slice(2)}</li>)}</ul>;
        }
        return <p key={i}>{lines.join(' ')}</p>;
      })}
    </>
  );
}

/** One topic's full notes, written from the textbooks (src/data/subjects/<subject>/konspekt). */
export function KonspektView({ topic }: { topic: KonspektTopic }) {
  return (
    <div className="sm-konspekt">
      {!!topic.examTips?.length && (
        <aside className="sm-box sm-box--exam">
          <strong><ClipboardList size={16} aria-hidden="true" />ҰБТ-да жиі сұралады</strong>
          <ul className="sm-list">{topic.examTips.map((t, i) => <li key={i}>{t}</li>)}</ul>
        </aside>
      )}
      {topic.sections.map((s, i) => (
        <section key={i} className="sm-section">
          <h3><span className="sm-no">{i + 1}</span>{s.heading}</h3>
          <Rich text={s.text} />
          {!!s.formulas?.length && <div className="sm-formulas">{s.formulas.map((f, k) => <code key={k}>{f}</code>)}</div>}
          {!!s.terms?.length && (
            <dl className="sm-terms">{s.terms.map(([t, d], k) => <div key={k}><dt>{t}</dt><dd>{d}</dd></div>)}</dl>
          )}
          {!!s.dates?.length && (
            <ol className="sm-dates">{s.dates.map(([d, e], k) => <li key={k}><b>{d}</b><span>{e}</span></li>)}</ol>
          )}
          {s.visual && <Visual visual={s.visual} />}
          {s.example && (
            <div className="sm-box sm-box--example">
              <strong>Мысал</strong>
              <p>{s.example.problem}</p>
              <p className="sm-solution"><b>Шешуі:</b> {s.example.solution}</p>
            </div>
          )}
          {!!s.remember?.length && (
            <aside className="sm-box sm-box--remember">
              <strong>Есте сақта</strong>
              <ul className="sm-list">{s.remember.map((r, k) => <li key={k}>{r}</li>)}</ul>
            </aside>
          )}
        </section>
      ))}
    </div>
  );
}

/** «Конспект» mode: the subject as a book — sections, and in each the topics to read. */
export function NotesBook({ sections, hasNotes, onOpen, onSectionTest }: {
  sections: { id: string; name: string; topics: { id: string; name: string }[]; testCount: number }[];
  hasNotes: (topicId: string) => boolean;
  onOpen: (topicId: string) => void;
  onSectionTest: (sectionIndex: number) => void;
}) {
  const read = readTopics();
  return (
    <div className="sm-book">
      {sections.map((sec, si) => (
        <section key={sec.id} className="sm-chapter" style={{ '--i': si } as React.CSSProperties}>
          <header>
            <span className="sm-chapter-no">{si + 1}</span>
            <div><small>{si + 1}-бөлім · {sec.topics.filter((t) => read.has(t.id)).length}/{sec.topics.length} оқылды</small><strong>{sec.name}</strong></div>
          </header>
          <ol>
            {sec.topics.map((t, ti) => {
              const done = read.has(t.id);
              const ready = hasNotes(t.id);
              return (
                <li key={t.id}>
                  <button type="button" className="sm-topic" data-done={done || undefined} data-off={!ready || undefined} onClick={() => onOpen(t.id)}>
                    <span className="sm-topic-no">{done ? <Check size={16} strokeWidth={3} aria-hidden="true" /> : ti + 1}</span>
                    <span className="sm-topic-name">{t.name}<small>{done ? 'Оқылды' : ready ? 'Конспект дайын' : 'Конспект дайындалуда'}</small></span>
                    <ChevronRight size={18} aria-hidden="true" />
                  </button>
                </li>
              );
            })}
          </ol>
          {sec.testCount > 0 && (
            <button type="button" className="gm-btn gm-btn--glass sm-chapter-test" onClick={() => onSectionTest(si)}>
              <ClipboardList size={18} aria-hidden="true" /><span>Бөлім тесті<small>10 сұрақ</small></span>
            </button>
          )}
        </section>
      ))}
    </div>
  );
}
