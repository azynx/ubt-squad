import React, { useMemo, useState } from 'react';
import {
  BookOpen, Bookmark, Check, ChevronDown, ChevronRight, ClipboardList,
  Clock, Download, Eye, EyeOff, FileText, Gamepad2, Layers, List,
  PlayCircle, Search, Sparkles, Video, X,
} from 'lucide-react';
import type {
  KonspektTopic,
  LessonBlock,
  SchoolGrade,
  TextbookChapter,
  TextbookGradePack,
  TextbookLesson,
} from '../../data/subjects/types';
import { SectionPlayButton } from './AudioConspectBar';
import { FactBankSection, InlineLessonTrainer } from './FactBankTrainer';
import { Visual } from './Visual';
import './mode.css';

/**
 * How a student goes through a subject:
 * - mix   «Оқулық / Академия» (default): Grade 5–11 textbook chapters (or 2026 spec) + full konspekt + trainers + PDF;
 * - notes «Конспект»: reading-first textbook layout with active recall & 01..N fact tables;
 * - duo   «Карта»: game map of one-minute interactive blocks.
 */
export type StudyMode = 'mix' | 'notes' | 'duo';
export type ReaderTheme = 'paper' | 'notebook' | 'sepia' | 'night';
export type ReaderFontSize = 'sm' | 'md' | 'lg' | 'xl';

const MODE_KEY = 'ubt-subject-mode-v2';
const READ_KEY = 'ubt-konspekt-read-v1';
const COMFORT_KEY = 'ubt-reader-comfort-v1';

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

export function readComfortPrefs(): { theme: ReaderTheme; fontSize: ReaderFontSize } {
  try {
    const raw = JSON.parse(localStorage.getItem(COMFORT_KEY) || '{}');
    const theme: ReaderTheme =
      raw.theme === 'paper' || raw.theme === 'notebook' || raw.theme === 'sepia' || raw.theme === 'night'
        ? raw.theme
        : 'paper';
    const fontSize: ReaderFontSize =
      raw.fontSize === 'sm' || raw.fontSize === 'md' || raw.fontSize === 'lg' || raw.fontSize === 'xl'
        ? raw.fontSize
        : 'md';
    return { theme, fontSize };
  } catch {
    return { theme: 'paper', fontSize: 'md' };
  }
}

export function saveComfortPrefs(prefs: { theme: ReaderTheme; fontSize: ReaderFontSize }) {
  try { localStorage.setItem(COMFORT_KEY, JSON.stringify(prefs)); } catch { /* ignore */ }
}

export const MODE_LABEL: Record<StudyMode, string> = {
  mix: 'Академия',
  notes: 'Конспект',
  duo: 'Карта',
};

export const MODE_TABS: { id: StudyMode; label: string; icon: React.ElementType }[] = [
  { id: 'mix', label: 'Академия', icon: Layers },
  { id: 'notes', label: 'Конспект', icon: BookOpen },
  { id: 'duo', label: 'Карта', icon: Gamepad2 },
];

/** Topics / lessons whose notes the student has read, for ✓ indicators across course views. */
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

/** Estimate reading + practice minutes for a topic or textbook paragraph. */
export function estimateMinutes(konspekt: KonspektTopic | undefined, blockCount: number): number {
  const words = konspekt
    ? konspekt.sections.reduce(
        (n, s) =>
          n +
          s.text.split(/\s+/).length +
          (s.terms?.length ?? 0) * 6 +
          (s.dates?.length ?? 0) * 5 +
          (s.table?.rows.length ?? 0) * 8,
        0,
      ) + (konspekt.factBank?.length ?? 0) * 7
    : 0;
  const readMin = words ? Math.max(3, Math.round(words / 135)) : 0;
  return Math.max(2, readMin + blockCount);
}

/** Renders **bold**, `code` inline inside textbook sentences with optional Active Recall click-to-reveal. */
function InlineFormatted({
  text,
  recallMode,
  revealed,
  onToggleReveal,
  keyPrefix,
}: {
  text: string;
  recallMode?: boolean;
  revealed?: Set<string>;
  onToggleReveal?: (key: string) => void;
  keyPrefix: string;
}) {
  const tokens = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return (
    <>
      {tokens.map((tok, i) => {
        if (tok.startsWith('**') && tok.endsWith('**')) {
          const inner = tok.slice(2, -2);
          const rKey = `${keyPrefix}-${i}`;
          if (recallMode && onToggleReveal) {
            const isHidden = !revealed?.has(rKey);
            return (
              <strong
                key={i}
                className="dp-recall-bold"
                data-blur={isHidden || undefined}
                onClick={() => onToggleReveal(rKey)}
                title={isHidden ? 'Көру үшін бас' : undefined}
              >
                {inner}
              </strong>
            );
          }
          return <strong key={i}>{inner}</strong>;
        }
        if (tok.startsWith('`') && tok.endsWith('`')) {
          return <code key={i} className="dp-inline-code">{tok.slice(1, -1)}</code>;
        }
        return <React.Fragment key={i}>{tok}</React.Fragment>;
      })}
    </>
  );
}

/** Splits notes text into paragraphs, subheadings, and bullet lists ("- " lines), with 📖 textbook source pin. */
function Rich({
  text,
  sourceRef,
  recallMode,
  revealed,
  onToggleReveal,
  keyPrefix,
}: {
  text: string;
  sourceRef?: string;
  recallMode?: boolean;
  revealed?: Set<string>;
  onToggleReveal?: (key: string) => void;
  keyPrefix: string;
}) {
  const blocks = text.split(/\n\s*\n/).map((b) => b.trim()).filter(Boolean);
  return (
    <>
      {blocks.map((b, i) => {
        const lines = b.split('\n').map((l) => l.trim()).filter(Boolean);
        if (lines.every((l) => l.startsWith('- '))) {
          return (
            <ul key={i} className="sm-list">
              {lines.map((l, k) => (
                <li key={k}>
                  <InlineFormatted
                    text={l.slice(2)}
                    recallMode={recallMode}
                    revealed={revealed}
                    onToggleReveal={onToggleReveal}
                    keyPrefix={`${keyPrefix}-b${i}-l${k}`}
                  />
                </li>
              ))}
            </ul>
          );
        }
        if (lines.length === 1 && lines[0].startsWith('#### ')) {
          return <h4 key={i} className="dp-subhead">{lines[0].slice(5)}</h4>;
        }
        const isLastBlock = i === blocks.length - 1;
        return (
          <p key={i} className="dp-para">
            <InlineFormatted
              text={lines.join(' ')}
              recallMode={recallMode}
              revealed={revealed}
              onToggleReveal={onToggleReveal}
              keyPrefix={`${keyPrefix}-p${i}`}
            />
            {isLastBlock && sourceRef && (
              <span className="dp-book-pin" title={sourceRef} aria-label={`Дереккөз: ${sourceRef}`}>
                <BookOpen size={13} aria-hidden="true" />
              </span>
            )}
          </p>
        );
      })}
    </>
  );
}

/**
 * Full textbook notes reader with:
 * - Collapsible «Мазмұны» TOC pill
 * - «Ең бастысы» high-yield takeaways with 📖 book pins and ▶ audio
 * - Full prose with **bold**, comparison tables, formulas, terms, dates, Visuals, worked examples
 * - Embedded InlineLessonTrainer + JUZ40-style 01..N FactBankSection
 */
export function KonspektView({
  topic,
  recallMode = false,
  fontScale = 'md',
  compact = false,
  playingAudioId = null,
  onPlayAudioChunk,
  onJumpSection,
  inlineBlocks,
  onOpenFullLesson,
  paragraphLabel,
}: {
  topic: KonspektTopic;
  recallMode?: boolean;
  fontScale?: ReaderFontSize;
  compact?: boolean;
  playingAudioId?: string | null;
  onPlayAudioChunk?: (chunkId: string) => void;
  onJumpSection?: (index: number) => void;
  inlineBlocks?: LessonBlock[];
  onOpenFullLesson?: (block: LessonBlock) => void;
  paragraphLabel?: string;
}) {
  const [revealed, setRevealed] = useState<Set<string>>(() => new Set());
  const [openExamples, setOpenExamples] = useState<Set<number>>(() => new Set());
  const [tocOpen, setTocOpen] = useState(false);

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

  const tocTotal = topic.sections.length + (topic.factBank?.length ? 1 : 0);

  return (
    <div className="sm-konspekt" data-font={fontScale} data-compact={compact || undefined}>
      {!compact && topic.sections.length > 0 && (
        <div className="dp-toc-box">
          <button
            type="button"
            className="dp-toc-toggle"
            aria-expanded={tocOpen}
            onClick={() => setTocOpen((v) => !v)}
          >
            <span className="dp-toc-left">
              <List size={16} aria-hidden="true" />
              <strong>Мазмұны</strong>
              <small>{tocTotal}</small>
            </span>
            <ChevronDown size={18} data-open={tocOpen || undefined} className="dp-toc-chev" />
          </button>
          {tocOpen && (
            <ol className="dp-toc-list">
              {topic.sections.map((sec, idx) => (
                <li key={idx}>
                  <button
                    type="button"
                    onClick={() => {
                      onJumpSection?.(idx);
                      setTocOpen(false);
                    }}
                  >
                    <span>{String(idx + 1).padStart(2, '0')}</span>
                    <span>{sec.heading}</span>
                  </button>
                </li>
              ))}
              {!!topic.factBank?.length && (
                <li>
                  <button
                    type="button"
                    onClick={() => {
                      document.getElementById('kp-sec-facts')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                      setTocOpen(false);
                    }}
                  >
                    <span>№</span>
                    <span>ҰБТ Факт-кестесі ({topic.factBank.length} факт)</span>
                  </button>
                </li>
              )}
            </ol>
          )}
        </div>
      )}

      {!!topic.keyTakeaways?.length && (
        <section id="kp-sec-takeaways" className="dp-takeaways">
          <div className="dp-takeaways-head">
            <h3>Ең бастысы</h3>
            {!compact && onPlayAudioChunk && (
              <SectionPlayButton
                active={playingAudioId === 'takeaways'}
                onClick={() => onPlayAudioChunk('takeaways')}
                label="Ең бастысын тыңдау"
              />
            )}
          </div>
          <ul className="dp-takeaways-list">
            {topic.keyTakeaways.map((item, idx) => (
              <li key={idx}>
                <span className="dp-takeaway-text">
                  <InlineFormatted
                    text={item}
                    recallMode={recallMode}
                    revealed={revealed}
                    onToggleReveal={toggleReveal}
                    keyPrefix={`tk-${idx}`}
                  />
                </span>
                <span className="dp-book-pin" title={topic.sources[0] || 'Ресми оқулық'}>
                  <BookOpen size={13} aria-hidden="true" />
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {!compact && !!inlineBlocks?.length && (
        <InlineLessonTrainer blocks={inlineBlocks} onOpenFullLesson={onOpenFullLesson} />
      )}

      {topic.sections.map((s, i) => {
        const exOpen = !recallMode ? openExamples.has(i) || compact : openExamples.has(i);
        const audioId = `sec-${i}`;
        return (
          <section key={i} id={compact ? undefined : `kp-sec-${i}`} className="sm-section">
            <div className="dp-sec-head">
              <div className="dp-sec-title-wrap">
                <h3>
                  <span className="sm-no">{i + 1}</span>
                  <span>{s.heading}</span>
                </h3>
                {s.subheading && <p className="dp-sec-sub">{s.subheading}</p>}
              </div>
              {!compact && onPlayAudioChunk && (
                <SectionPlayButton
                  active={playingAudioId === audioId}
                  onClick={() => onPlayAudioChunk(audioId)}
                />
              )}
            </div>

            <Rich
              text={s.text}
              sourceRef={s.sourceRef}
              recallMode={recallMode}
              revealed={revealed}
              onToggleReveal={toggleReveal}
              keyPrefix={`s${i}`}
            />

            {!!s.table?.rows.length && (
              <figure className="dp-table-wrap">
                {s.table.caption && <figcaption>{s.table.caption}</figcaption>}
                <div className="dp-table-scroll">
                  <table className="dp-table">
                    <thead>
                      <tr>
                        {s.table.headers.map((h, hi) => (
                          <th key={hi}>{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {s.table.rows.map((row, ri) => (
                        <tr key={ri}>
                          {row.map((cell, ci) => (
                            <td key={ci}>
                              <InlineFormatted
                                text={cell}
                                recallMode={recallMode}
                                revealed={revealed}
                                onToggleReveal={toggleReveal}
                                keyPrefix={`tb-${i}-${ri}-${ci}`}
                              />
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </figure>
            )}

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
                <ul className="sm-list">
                  {s.remember.map((r, k) => (
                    <li key={k}>
                      <InlineFormatted
                        text={r}
                        recallMode={recallMode}
                        revealed={revealed}
                        onToggleReveal={toggleReveal}
                        keyPrefix={`rem-${i}-${k}`}
                      />
                    </li>
                  ))}
                </ul>
              </aside>
            )}
          </section>
        );
      })}

      {!compact && !!topic.factBank?.length && (
        <FactBankSection facts={topic.factBank} paragraphLabel={paragraphLabel} defaultHidden={recallMode} />
      )}

      {!!topic.examTips?.length && (
        <aside className="sm-box sm-box--exam">
          <strong><Sparkles size={16} aria-hidden="true" />ҰБТ-да жиі сұралады</strong>
          <ul className="sm-list">{topic.examTips.map((t, i) => <li key={i}>{t}</li>)}</ul>
        </aside>
      )}
    </div>
  );
}

/**
 * Grade 5–11 School Textbook Syllabus view:
 * Grade selector pills (5–11 сынып), optional sub-stream filter (Алгебра / Геометрия),
 * chapter accordions with official textbook credits, chapter PDF download, and § lessons.
 */
export function TextbookGradeSyllabus({
  gradePacks,
  readSet,
  doneBlocksSet,
  bookmarks,
  nextLessonId,
  questionCountOf,
  onOpenLesson,
  onToggleBookmark,
  onDownloadChapterPdf,
  onChapterTest,
}: {
  gradePacks: TextbookGradePack[];
  readSet: Set<string>;
  doneBlocksSet: Set<string>;
  bookmarks: Set<string>;
  nextLessonId?: string;
  questionCountOf: (lesson: TextbookLesson) => number;
  onOpenLesson: (lesson: TextbookLesson) => void;
  onToggleBookmark: (id: string) => void;
  onDownloadChapterPdf: (chapter: TextbookChapter) => void;
  onChapterTest: (chapter: TextbookChapter) => void;
}) {
  const [selectedGrade, setSelectedGrade] = useState<SchoolGrade | 'all'>('all');
  const [selectedStream, setSelectedStream] = useState<string>('all');
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<'all' | 'todo' | 'done' | 'saved'>('all');
  const [collapsed, setCollapsed] = useState<Set<string>>(() => new Set());

  const streams = useMemo(() => {
    const set = new Set<string>();
    for (const gp of gradePacks) {
      for (const ch of gp.chapters) {
        if (ch.stream) set.add(ch.stream);
      }
    }
    return [...set];
  }, [gradePacks]);

  const isLessonDone = (l: TextbookLesson) => {
    const blocksDone = l.blocks.length > 0 && l.blocks.every((b) => doneBlocksSet.has(b.id));
    return readSet.has(l.id) || blocksDone;
  };

  const toggleChapter = (id: string) => {
    setCollapsed((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const q = query.trim().toLowerCase();
  const visibleChapters = useMemo(() => {
    const out: { pack: TextbookGradePack; chapter: TextbookChapter; lessons: TextbookLesson[] }[] = [];
    for (const pack of gradePacks) {
      if (selectedGrade !== 'all' && pack.grade !== selectedGrade) continue;
      for (const chapter of pack.chapters) {
        if (selectedStream !== 'all' && chapter.stream !== selectedStream) continue;
        const chMatch = q && (chapter.title.toLowerCase().includes(q) || chapter.textbook.toLowerCase().includes(q));
        const lessons = chapter.lessons.filter((l) => {
          const mastered = isLessonDone(l);
          if (filter === 'todo' && mastered) return false;
          if (filter === 'done' && !mastered) return false;
          if (filter === 'saved' && !bookmarks.has(l.id)) return false;
          if (q && !chMatch) {
            const hay = [
              l.title,
              l.paragraph,
              ...l.keyTakeaways,
              ...l.sections.map((s) => s.heading),
              ...l.factBank.flatMap(([a, b]) => [a, b]),
            ]
              .join(' ')
              .toLowerCase();
            if (!hay.includes(q)) return false;
          }
          return true;
        });
        if (lessons.length > 0) out.push({ pack, chapter, lessons });
      }
    }
    return out;
  }, [gradePacks, selectedGrade, selectedStream, q, filter, bookmarks, readSet, doneBlocksSet]); // eslint-disable-line react-hooks/exhaustive-deps

  const totalLessons = useMemo(
    () => gradePacks.reduce((n, p) => n + p.chapters.reduce((m, c) => m + c.lessons.length, 0), 0),
    [gradePacks],
  );

  return (
    <div className="ac-syllabus">
      <div className="dp-grade-bar" role="group" aria-label="Сыныптар бойынша сүзгі">
        <button
          type="button"
          className="dp-grade-pill"
          aria-pressed={selectedGrade === 'all'}
          onClick={() => setSelectedGrade('all')}
        >
          Барлығы ({totalLessons} §)
        </button>
        {gradePacks.map((gp) => {
          const cnt = gp.chapters.reduce((n, c) => n + c.lessons.length, 0);
          return (
            <button
              key={gp.grade}
              type="button"
              className="dp-grade-pill"
              aria-pressed={selectedGrade === gp.grade}
              onClick={() => setSelectedGrade(gp.grade)}
            >
              {gp.grade}-сынып <small>{cnt}</small>
            </button>
          );
        })}
      </div>

      {streams.length > 1 && (
        <div className="dp-stream-bar" role="group" aria-label="Пән бағыты">
          <button type="button" className="ac-pill" aria-pressed={selectedStream === 'all'} onClick={() => setSelectedStream('all')}>
            Барлық бағыт
          </button>
          {streams.map((st) => (
            <button key={st} type="button" className="ac-pill" aria-pressed={selectedStream === st} onClick={() => setSelectedStream(st)}>
              {st}
            </button>
          ))}
        </div>
      )}

      <div className="ac-toolbar">
        <label className="ac-search">
          <Search size={17} aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Параграф, тақырып, термин немесе дата іздеу..."
            aria-label="Параграф іздеу"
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
            ['saved', 'Таңдаулы'],
          ] as const).map(([id, label]) => (
            <button key={id} type="button" className="ac-pill" aria-pressed={filter === id} onClick={() => setFilter(id)}>
              {label}
            </button>
          ))}
        </div>
      </div>

      {visibleChapters.length === 0 ? (
        <div className="sm-empty">
          <strong>Параграф табылмады</strong>
          <p>Сынып немесе іздеу сұрауын өзгертіп көр.</p>
        </div>
      ) : (
        <div className="ac-modules">
          {visibleChapters.map(({ chapter, lessons }, ci) => {
            const totalInCh = chapter.lessons.length;
            const doneInCh = chapter.lessons.filter(isLessonDone).length;
            const pct = totalInCh ? Math.round((doneInCh / totalInCh) * 100) : 0;
            const isClosed = !q && collapsed.has(chapter.id);

            return (
              <section key={chapter.id} className="ac-module" style={{ '--i': Math.min(ci, 8) } as React.CSSProperties}>
                <div className="ac-module-head">
                  <button
                    type="button"
                    className="ac-module-toggle"
                    aria-expanded={!isClosed}
                    onClick={() => toggleChapter(chapter.id)}
                  >
                    <span className="sm-chapter-no">{chapter.grade}с</span>
                    <div className="ac-module-meta">
                      <small>
                        {chapter.grade}-сынып{chapter.stream ? ` · ${chapter.stream}` : ''} · {chapter.code} · {doneInCh}/{totalInCh} параграф
                      </small>
                      <strong>{chapter.title}</strong>
                      <span className="dp-ch-book"><BookOpen size={12} aria-hidden="true" /> {chapter.textbook}</span>
                      <div className="ac-mini-bar" aria-hidden="true">
                        <i style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                    <ChevronDown className="ac-chevron" data-closed={isClosed || undefined} size={20} aria-hidden="true" />
                  </button>

                  <div className="dp-ch-actions">
                    <button
                      type="button"
                      className="ac-sec-test dp-pdf-btn"
                      onClick={() => onDownloadChapterPdf(chapter)}
                      title="Тараудың барлық конспектісі мен факт-кестесін PDF ретінде жүктеу"
                    >
                      <Download size={14} aria-hidden="true" />
                      <span>PDF (ҰБТ SQUAD)</span>
                    </button>
                    <button
                      type="button"
                      className="ac-sec-test"
                      onClick={() => onChapterTest(chapter)}
                      title="Осы тарау бойынша ҰБТ тесті"
                    >
                      <ClipboardList size={14} aria-hidden="true" />
                      <span>Тест</span>
                    </button>
                  </div>
                </div>

                {!isClosed && (
                  <ol className="ac-topics">
                    {lessons.map((l) => {
                      const mastered = isLessonDone(l);
                      const isNext = l.id === nextLessonId;
                      const saved = bookmarks.has(l.id);
                      const qCount = questionCountOf(l);
                      const mins = estimateMinutes(
                        { topicId: l.officialTopicId, sections: l.sections, sources: l.sources, factBank: l.factBank },
                        l.blocks.length,
                      );
                      return (
                        <li key={l.id} className="ac-topic-row" data-next={isNext || undefined} data-done={mastered || undefined}>
                          <button type="button" className="ac-topic-btn" onClick={() => onOpenLesson(l)}>
                            <span className="ac-topic-orb" data-done={mastered || undefined}>
                              {mastered ? <Check size={16} strokeWidth={3.2} aria-hidden="true" /> : l.paragraph.replace(/\s+/g, '')}
                            </span>
                            <span className="ac-topic-body">
                              <span className="ac-topic-title">
                                {l.title}
                                {isNext && <em className="ac-next-tag">Келесі</em>}
                              </span>
                              <span className="ac-topic-tags">
                                <span className="ac-tag ac-tag--note" data-read={readSet.has(l.id) || undefined}>
                                  <FileText size={12} aria-hidden="true" />
                                  {l.sections.length} бөлім
                                </span>
                                <span className="ac-tag">
                                  <Sparkles size={12} aria-hidden="true" />
                                  {l.factBank.length} факт
                                </span>
                                {l.blocks.length > 0 && (
                                  <span className="ac-tag">
                                    <PlayCircle size={12} aria-hidden="true" />
                                    {l.blocks.filter((b) => doneBlocksSet.has(b.id)).length}/{l.blocks.length} тренажер
                                  </span>
                                )}
                                {qCount > 0 && (
                                  <span className="ac-tag">
                                    <ClipboardList size={12} aria-hidden="true" />
                                    {qCount} сұрақ
                                  </span>
                                )}
                                <span className="ac-tag ac-tag--time">
                                  <Clock size={11} aria-hidden="true" />~{mins} мин
                                </span>
                              </span>
                            </span>
                            <ChevronRight className="ac-topic-go" size={18} aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            className="ac-bm-btn"
                            data-on={saved || undefined}
                            onClick={() => onToggleBookmark(l.id)}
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
 * Academy Syllabus (2026 official ҰБТ spec view): structured curriculum tree with instant search,
 * filters, collapsible modules, mastery bars, and direct topic entry.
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
