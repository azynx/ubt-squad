import React, { useMemo, useState } from 'react';
import {
  BookOpen, Bookmark, Check, ChevronDown, ChevronRight, ClipboardList,
  Clock, Eye, EyeOff, FileText, Gamepad2, Layers, PlayCircle, Search,
  Sparkles, Video, X,
} from 'lucide-react';
import type { KonspektTopic } from '../../data/subjects/types';
import { Visual } from './Visual';
import './mode.css';

/**
 * How a student goes through a subject:
 * - mix   «Академия» (default): structured course syllabus + full konspekt + interactive micro-lessons + tests;
 * - notes «Конспект»: reading-first textbook layout with active recall & tests;
 * - duo   «Duolingo карта»: game map of one-minute lessons.
 */
export type StudyMode = 'mix' | 'notes' | 'duo';

const MODE_KEY = 'ubt-subject-mode-v2';
const READ_KEY = 'ubt-konspekt-read-v1';

export function readStudyMode(): StudyMode {
  try {
    const v = localStorage.getItem(MODE_KEY);
    if (v === 'mix' || v === 'notes' || v === 'duo') return v;
  } catch { /* fallback */ }
  return 'mix';
}

export function saveStudyMode(mode: StudyMode) {
  try { localStorage.setItem(MODE_KEY, mode); } catch { /* transient */ }
}

export const MODE_LABEL: Record<StudyMode, string> = {
  mix: 'Академия',
  notes: 'Конспект',
  duo: 'Duolingo карта',
};

export const MODE_TABS: { id: StudyMode; label: string; icon: React.ElementType }[] = [
  { id: 'mix', label: 'Академия', icon: Layers },
  { id: 'notes', label: 'Конспект', icon: BookOpen },
  { id: 'duo', label: 'Карта', icon: Gamepad2 },
];

/** Topics whose notes the student has read, for ✓ indicators across course views. */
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

export function toggleTopicRead(topicId: string): boolean {
  const set = readTopics();
  const next = !set.has(topicId);
  if (next) set.add(topicId);
  else set.delete(topicId);
  try { localStorage.setItem(READ_KEY, JSON.stringify([...set].slice(-3000))); } catch { /* ignore */ }
  return next;
}

/** Estimate reading + practice minutes for a topic. */
export function estimateMinutes(konspekt: KonspektTopic | undefined, blockCount: number): number {
  const words = konspekt
    ? konspekt.sections.reduce((n, s) => n + s.text.split(/\s+/).length + (s.terms?.length ?? 0) * 6 + (s.dates?.length ?? 0) * 5, 0)
    : 0;
  const readMin = words ? Math.max(2, Math.round(words / 140)) : 0;
  return Math.max(2, readMin + blockCount);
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

/**
 * Full textbook notes reader with Active Recall blur-to-reveal mode,
 * interactive worked-example reveal, section anchors, and clean visual hierarchy.
 */
export function KonspektView({
  topic,
  recallMode = false,
  fontScale = 'md',
  compact = false,
}: {
  topic: KonspektTopic;
  recallMode?: boolean;
  fontScale?: 'sm' | 'md' | 'lg';
  compact?: boolean;
}) {
  const [revealed, setRevealed] = useState<Set<string>>(() => new Set());
  const [openExamples, setOpenExamples] = useState<Set<number>>(() => new Set());

  const toggleReveal = (key: string) => {
    setRevealed((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const toggleExample = (idx: number) => {
    setOpenExamples((prev) => {
      const next = new Set(prev);
      if (next.has(idx)) next.delete(idx);
      else next.add(idx);
      return next;
    });
  };

  return (
    <div className="sm-konspekt" data-font={fontScale} data-compact={compact || undefined}>
      {!!topic.examTips?.length && (
        <aside className="sm-box sm-box--exam">
          <strong><Sparkles size={16} aria-hidden="true" />ҰБТ-да жиі сұралады</strong>
          <ul className="sm-list">{topic.examTips.map((t, i) => <li key={i}>{t}</li>)}</ul>
        </aside>
      )}

      {topic.sections.map((s, i) => {
        const exOpen = !recallMode ? openExamples.has(i) || compact : openExamples.has(i);
        return (
          <section key={i} id={compact ? undefined : `kp-sec-${i}`} className="sm-section">
            <h3>
              <span className="sm-no">{i + 1}</span>
              <span>{s.heading}</span>
            </h3>
            <Rich text={s.text} />

            {!!s.formulas?.length && (
              <div className="sm-formulas" aria-label="Формулалар">
                {s.formulas.map((f, k) => {
                  const rKey = `f-${i}-${k}`;
                  const hidden = recallMode && !revealed.has(rKey);
                  return (
                    <button
                      key={k}
                      type="button"
                      className="sm-formula-chip"
                      data-blur={hidden || undefined}
                      onClick={() => recallMode && toggleReveal(rKey)}
                      disabled={!recallMode}
                    >
                      <code>{f}</code>
                    </button>
                  );
                })}
              </div>
            )}

            {!!s.terms?.length && (
              <dl className="sm-terms">
                {s.terms.map(([t, d], k) => {
                  const rKey = `t-${i}-${k}`;
                  const hidden = recallMode && !revealed.has(rKey);
                  return (
                    <div
                      key={k}
                      className="sm-term-card"
                      data-recall={recallMode || undefined}
                      data-blur={hidden || undefined}
                      onClick={() => recallMode && toggleReveal(rKey)}
                    >
                      <dt>{t}</dt>
                      <dd>{d}</dd>
                      {hidden && <span className="sm-peek-hint"><Eye size={13} aria-hidden="true" />Ашу</span>}
                    </div>
                  );
                })}
              </dl>
            )}

            {!!s.dates?.length && (
              <ol className="sm-dates">
                {s.dates.map(([d, e], k) => {
                  const rKey = `d-${i}-${k}`;
                  const hidden = recallMode && !revealed.has(rKey);
                  return (
                    <li
                      key={k}
                      data-recall={recallMode || undefined}
                      data-blur={hidden || undefined}
                      onClick={() => recallMode && toggleReveal(rKey)}
                    >
                      <b>{d}</b>
                      <span>{e}</span>
                    </li>
                  );
                })}
              </ol>
            )}

            {s.visual && <Visual visual={s.visual} />}

            {s.example && (
              <div className="sm-box sm-box--example">
                <div className="sm-example-head">
                  <strong>Талданған мысал</strong>
                  {!compact && (
                    <button type="button" className="sm-ex-toggle" onClick={() => toggleExample(i)}>
                      {exOpen ? <><EyeOff size={14} aria-hidden="true" />Шешуін жасыру</> : <><Eye size={14} aria-hidden="true" />Шешуін көру</>}
                    </button>
                  )}
                </div>
                <p className="sm-example-q">{s.example.problem}</p>
                {exOpen && (
                  <p className="sm-solution">
                    <b>Шешуі:</b> {s.example.solution}
                  </p>
                )}
              </div>
            )}

            {!!s.remember?.length && (
              <aside className="sm-box sm-box--remember">
                <strong><Check size={15} strokeWidth={3} aria-hidden="true" />Есте сақта</strong>
                <ul className="sm-list">{s.remember.map((r, k) => <li key={k}>{r}</li>)}</ul>
              </aside>
            )}
          </section>
        );
      })}
    </div>
  );
}

export interface SyllabusTopicItem {
  id: string;
  name: string;
  hasKonspekt: boolean;
  blockCount: number;
  doneBlockCount: number;
  questionCount: number;
  videoCount: number;
  minutes: number;
  searchIndex: string;
}

export interface SyllabusSectionItem {
  id: string;
  name: string;
  topics: SyllabusTopicItem[];
  testCount: number;
}

/**
 * Academy Syllabus: clean, paid-course-grade curriculum tree with instant search,
 * filters, collapsible textbook modules, mastery bars, and direct topic entry.
 */
export function CourseSyllabus({
  sections,
  readSet,
  bookmarks,
  nextTopicId,
  mode,
  onOpen,
  onToggleBookmark,
  onSectionTest,
}: {
  sections: SyllabusSectionItem[];
  readSet: Set<string>;
  bookmarks: Set<string>;
  nextTopicId?: string;
  mode: StudyMode;
  onOpen: (topicId: string) => void;
  onToggleBookmark: (topicId: string) => void;
  onSectionTest: (sectionIndex: number) => void;
}) {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<'all' | 'todo' | 'done' | 'saved'>('all');

  const isTopicMastered = (t: SyllabusTopicItem) => {
    const read = readSet.has(t.id);
    if (mode === 'notes') return read;
    if (t.blockCount > 0) return t.doneBlockCount >= t.blockCount;
    return read;
  };

  // Expand the first incomplete chapter by default, or first two chapters for quick orientation.
  const [collapsed, setCollapsed] = useState<Set<string>>(() => new Set());
  const toggleChapter = (id: string) => {
    setCollapsed((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const q = query.trim().toLowerCase();
  const filtered = useMemo(() => {
    return sections
      .map((sec, si) => {
        const secMatch = q && sec.name.toLowerCase().includes(q);
        const topics = sec.topics.filter((t) => {
          const mastered = isTopicMastered(t);
          if (filter === 'todo' && mastered) return false;
          if (filter === 'done' && !mastered) return false;
          if (filter === 'saved' && !bookmarks.has(t.id)) return false;
          if (q && !secMatch && !t.name.toLowerCase().includes(q) && !t.searchIndex.includes(q)) return false;
          return true;
        });
        return { sec, si, topics };
      })
      .filter((x) => x.topics.length > 0);
  }, [sections, q, filter, bookmarks, readSet, mode]); // eslint-disable-line react-hooks/exhaustive-deps

  const savedCount = useMemo(
    () => sections.reduce((n, s) => n + s.topics.filter((t) => bookmarks.has(t.id)).length, 0),
    [sections, bookmarks],
  );

  return (
    <div className="ac-syllabus">
      <div className="ac-toolbar">
        <label className="ac-search">
          <Search size={17} aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Тақырып немесе термин іздеу..."
            aria-label="Тақырып іздеу"
          />
          {query && (
            <button type="button" className="ac-search-clear" onClick={() => setQuery('')} aria-label="Тазалау">
              <X size={15} />
            </button>
          )}
        </label>
        <div className="ac-filters" role="group" aria-label="Сүзгі">
          {([
            ['all', 'Барлығы'],
            ['todo', 'Оқылмаған'],
            ['done', 'Өтілген ✓'],
            ['saved', `Таңдаулы${savedCount ? ` (${savedCount})` : ''}`],
          ] as const).map(([id, label]) => (
            <button key={id} type="button" className="ac-pill" aria-pressed={filter === id} onClick={() => setFilter(id)}>
              {label}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="sm-empty">
          <strong>Тақырып табылмады</strong>
          <p>{filter === 'saved' ? 'Әзірге таңдаулыға ешбір тақырып сақталмаған.' : 'Іздеу сұрауын немесе сүзгіні өзгертіп көр.'}</p>
        </div>
      ) : (
        <div className="ac-modules">
          {filtered.map(({ sec, si, topics }) => {
            const totalInSec = sec.topics.length;
            const masteredInSec = sec.topics.filter(isTopicMastered).length;
            const pct = totalInSec ? Math.round((masteredInSec / totalInSec) * 100) : 0;
            const isClosed = !q && collapsed.has(sec.id);

            return (
              <section key={sec.id} className="ac-module" style={{ '--i': Math.min(si, 8) } as React.CSSProperties}>
                <div className="ac-module-head">
                  <button
                    type="button"
                    className="ac-module-toggle"
                    aria-expanded={!isClosed}
                    onClick={() => toggleChapter(sec.id)}
                  >
                    <span className="sm-chapter-no">{String(si + 1).padStart(2, '0')}</span>
                    <div className="ac-module-meta">
                      <small>{si + 1}-бөлім · {masteredInSec}/{totalInSec} тақырып</small>
                      <strong>{sec.name}</strong>
                      <div className="ac-mini-bar" aria-hidden="true">
                        <i style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                    <ChevronDown className="ac-chevron" data-closed={isClosed || undefined} size={20} aria-hidden="true" />
                  </button>
                  {sec.testCount > 0 && (
                    <button
                      type="button"
                      className="ac-sec-test"
                      onClick={() => onSectionTest(si)}
                      title={`${si + 1}-бөлім бойынша 10 сұрақтық тест`}
                    >
                      <ClipboardList size={15} aria-hidden="true" />
                      <span>Бөлім тесті</span>
                    </button>
                  )}
                </div>

                {!isClosed && (
                  <ol className="ac-topics">
                    {topics.map((t, ti) => {
                      const mastered = isTopicMastered(t);
                      const read = readSet.has(t.id);
                      const isNext = t.id === nextTopicId;
                      const saved = bookmarks.has(t.id);
                      const started = !mastered && (read || t.doneBlockCount > 0);
                      return (
                        <li key={t.id} className="ac-topic-row" data-next={isNext || undefined} data-done={mastered || undefined}>
                          <button type="button" className="ac-topic-btn" onClick={() => onOpen(t.id)}>
                            <span className="ac-topic-orb" data-done={mastered || undefined} data-started={started || undefined}>
                              {mastered ? <Check size={16} strokeWidth={3.2} aria-hidden="true" /> : ti + 1}
                            </span>
                            <span className="ac-topic-body">
                              <span className="ac-topic-title">
                                {t.name}
                                {isNext && <em className="ac-next-tag">Келесі</em>}
                              </span>
                              <span className="ac-topic-tags">
                                {t.hasKonspekt && (
                                  <span className="ac-tag ac-tag--note" data-read={read || undefined}>
                                    <FileText size={12} aria-hidden="true" />
                                    {read ? 'Конспект ✓' : 'Конспект'}
                                  </span>
                                )}
                                {t.blockCount > 0 && (
                                  <span className="ac-tag">
                                    <PlayCircle size={12} aria-hidden="true" />
                                    {t.doneBlockCount}/{t.blockCount} сабақ
                                  </span>
                                )}
                                {t.questionCount > 0 && (
                                  <span className="ac-tag">
                                    <ClipboardList size={12} aria-hidden="true" />
                                    {t.questionCount} сұрақ
                                  </span>
                                )}
                                {t.videoCount > 0 && (
                                  <span className="ac-tag">
                                    <Video size={12} aria-hidden="true" />
                                    Видео
                                  </span>
                                )}
                                <span className="ac-tag ac-tag--time">
                                  <Clock size={11} aria-hidden="true" />~{t.minutes} мин
                                </span>
                              </span>
                            </span>
                            <ChevronRight className="ac-topic-go" size={18} aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            className="ac-bm-btn"
                            data-on={saved || undefined}
                            onClick={() => onToggleBookmark(t.id)}
                            aria-label={saved ? 'Таңдаулыдан алу' : 'Таңдаулыға сақтау'}
                          >
                            <Bookmark size={16} fill={saved ? 'currentColor' : 'none'} aria-hidden="true" />
                          </button>
                        </li>
                      );
                    })}
                  </ol>
                )}
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
