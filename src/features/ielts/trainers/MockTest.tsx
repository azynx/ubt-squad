import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle, Award, BookOpenText, Bot, Check, CheckCircle2, Copy, Flag,
  Headphones, Highlighter, Loader2, Lock, Mic, MicOff, PenLine, Play,
  RotateCcw, Square, Timer, Volume2, X, Zap,
} from 'lucide-react';
import { auth } from '../../../lib/firebase';
import { AI_FAILURE_TEXT, checkSpeaking, checkWriting, type AiFailure, type SpeakingFeedback, type WritingFeedback } from '../ai';
import { cefrOfBand, formatBand, LISTENING_BANDS, overallBand, rawToBand, READING_ACADEMIC_BANDS } from '../band';
import { isAccepted } from '../data/build';
import { getMockExtra, type MockWritingTask } from '../data/mockFull';
import { MOCK_TESTS } from '../data/mocks';
import { adultMemesOk, memeFinale } from '../../memes/memeBus';
import type { MemeImage } from '../../memes/types';
import { useIeltsLang } from '../i18n';
import { speakExaminer, speakLines, type SpeakHandle } from '../speech';
import type { Bi, ListeningQuestion, ListeningSet, MockTestProgress, ReadingQuestion, ReadingSet } from '../types';
import { ChoiceOptions, formatClock, FreeChip, TopBar, useElapsed, useToast } from '../ui';
import { analyseWriting, countWords, type WritingStats } from '../writingAnalysis';
import type { TrainerProps } from './shared';

type Part = 'listening' | 'reading' | 'writing' | 'speaking';
type ExamMode = 'strict' | 'practice';
type FontScale = 'sm' | 'md' | 'lg';
type Answer = string | number;
type Saved = Partial<Record<Part, { raw?: number; total?: number; words?: number; band: number; at: string }>>;

const TFNG = ['TRUE', 'FALSE', 'NOT GIVEN'] as const;
const SERIES_COLORS = ['var(--b-blue)', 'var(--b-pink)', 'var(--b-green)', 'var(--b-orange)'];
const keyOf = (n: number) => (n === 1 ? 'ielts-mock-v1' : `ielts-mock-t${n}`);
const draftKey = (n: number, task: 1 | 2) => `ielts-mock-t${n}-w${task}`;

const readSaved = (n: number): Saved => {
  try {
    return JSON.parse(localStorage.getItem(keyOf(n)) ?? '{}');
  } catch {
    return {};
  }
};

const writeSaved = (n: number, s: Saved) => {
  try {
    localStorage.setItem(keyOf(n), JSON.stringify(s));
  } catch {
    /* storage blocked */
  }
};

const roundHalf = (value: number) => Math.floor(value * 2 + 0.5) / 2;

const right = (q: ReadingQuestion | ListeningQuestion, v: Answer | undefined) => {
  if (v === undefined || v === '') return false;
  if (q.kind === 'gap') return typeof v === 'string' && isAccepted(v, q.accept);
  return v === q.answer;
};

const promptOf = (q: ReadingQuestion | ListeningQuestion) =>
  q.kind === 'tfng' ? q.statement : q.kind === 'mcq' ? q.question : 'sentence' in q ? q.sentence : q.label;

function mergeProgress(local: Saved, cloud?: MockTestProgress): Saved {
  if (!cloud) return local;
  return {
    listening: cloud.listening && (!local.listening || cloud.listening.at >= local.listening.at) ? cloud.listening : local.listening,
    reading: cloud.reading && (!local.reading || cloud.reading.at >= local.reading.at) ? cloud.reading : local.reading,
    writing: cloud.writing && (!local.writing || cloud.writing.at >= local.writing.at) ? cloud.writing : local.writing,
    speaking: cloud.speaking && (!local.speaking || cloud.speaking.at >= local.speaking.at) ? cloud.speaking : local.speaking,
  };
}

function estimateWritingHeuristic(t1: WritingStats, t2: WritingStats): number {
  const pass1 = t1.checks.filter((c) => c.ok).length / Math.max(1, t1.checks.length);
  const pass2 = t2.checks.filter((c) => c.ok).length / Math.max(1, t2.checks.length);
  const lenFactor = (Math.min(1, t1.words / 150) + 2 * Math.min(1, t2.words / 250)) / 3;
  const weightedPass = (pass1 + 2 * pass2) / 3;
  const raw = 4 + weightedPass * 2.5 + lenFactor * 1;
  return Math.max(4, Math.min(7.5, roundHalf(raw)));
}

function estimateSpeakingHeuristic(answers: Array<{ text: string; seconds: number; targetMin: number }>): number {
  const totalWords = answers.reduce((s, a) => s + countWords(a.text), 0);
  const markers = ['because', 'for example', 'however', 'although', 'actually', 'in my opinion', 'on the other hand'];
  const lower = answers.map((a) => a.text.toLowerCase()).join(' ');
  const markerHits = markers.filter((m) => lower.includes(m)).length;
  const answeredRatio = answers.filter((a) => countWords(a.text) >= 10).length / Math.max(1, answers.length);
  const avgWords = totalWords / Math.max(1, answers.length);
  const raw = 4 + answeredRatio * 1.5 + Math.min(1, avgWords / 45) * 1.2 + Math.min(1, markerHits / 4) * 0.8;
  return Math.max(4, Math.min(7.5, roundHalf(raw)));
}

/** Meme reaction after mock test completion. */
function MemeCard({ good }: { good: boolean }) {
  const [m, setM] = useState<MemeImage | null>(null);
  useEffect(() => {
    let alive = true;
    import('../../memes/memeImages').then(({ MEME_IMAGES }) => {
      const pool = MEME_IMAGES.filter((x) => (x.mood === (good ? 'right' : 'wrong') || x.mood === 'any') && (!x.adult || adultMemesOk()));
      if (alive && pool.length) setM(pool[Math.floor(Math.random() * pool.length)]);
    });
    return () => { alive = false; };
  }, [good]);
  if (!m) return null;
  return (
    <figure className="il-paper" data-tone={good ? 'green' : 'pink'} style={{ margin: 0, display: 'grid', placeItems: 'center', padding: 14 }}>
      <img src={m.src} width={m.w} height={m.h} alt={m.alt} style={{ maxWidth: 'min(360px, 100%)', height: 'auto', borderRadius: 12 }} />
    </figure>
  );
}

/** Highlights user snippets + optional submitted evidence fragment cleanly inside a paragraph. */
function renderHighlightedParagraph(
  text: string,
  userHighlights: string[],
  evidence: string | null,
  evRef: React.RefObject<HTMLElement | null>,
) {
  const ranges: Array<{ start: number; end: number; kind: 'hl' | 'ev' }> = [];
  for (const snippet of userHighlights) {
    if (!snippet || snippet.length < 2) continue;
    let pos = text.indexOf(snippet);
    while (pos >= 0) {
      ranges.push({ start: pos, end: pos + snippet.length, kind: 'hl' });
      pos = text.indexOf(snippet, pos + snippet.length);
    }
  }
  if (evidence) {
    const evPos = text.indexOf(evidence);
    if (evPos >= 0) ranges.push({ start: evPos, end: evPos + evidence.length, kind: 'ev' });
  }
  if (!ranges.length) return text;

  ranges.sort((a, b) => a.start - b.start || (a.kind === 'ev' ? -1 : 1));
  const out: React.ReactNode[] = [];
  let cursor = 0;
  let evAttached = false;
  for (let i = 0; i < ranges.length; i++) {
    const r = ranges[i];
    if (r.start < cursor) continue;
    if (r.start > cursor) out.push(<React.Fragment key={`t-${cursor}`}>{text.slice(cursor, r.start)}</React.Fragment>);
    const slice = text.slice(r.start, r.end);
    if (r.kind === 'ev') {
      out.push(
        <mark key={`ev-${r.start}`} className="il-ev" ref={!evAttached ? evRef : undefined}>
          {slice}
        </mark>,
      );
      evAttached = true;
    } else {
      out.push(
        <mark key={`hl-${r.start}`} className="il-hl">
          {slice}
        </mark>,
      );
    }
    cursor = r.end;
  }
  if (cursor < text.length) out.push(<React.Fragment key={`t-end`}>{text.slice(cursor)}</React.Fragment>);
  return out;
}

function PassageParagraph({
  text,
  index,
  highlights,
  evidence,
}: {
  text: string;
  index: number;
  highlights: string[];
  evidence: { text: string; seq: number } | null;
}) {
  const evRef = useRef<HTMLElement>(null);
  const frag = evidence?.text ?? null;
  const hasEv = !!frag && text.includes(frag);
  useEffect(() => {
    if (hasEv) evRef.current?.scrollIntoView({ block: 'center', behavior: 'smooth' });
  }, [hasEv, evidence?.seq, frag]);
  return (
    <p>
      <b>{String.fromCharCode(65 + index)}</b>
      {renderHighlightedParagraph(text, highlights, frag, evRef)}
    </p>
  );
}

function MockChart({ chart }: { chart: NonNullable<MockWritingTask['chart']> }) {
  const width = 560;
  const height = 240;
  const left = 36;
  const bottom = 34;
  const top = 18;
  const max = Math.ceil(Math.max(...chart.rows.flatMap((row) => row.values)) / 10) * 10 || 10;
  const plotH = height - top - bottom;
  const group = (width - left - 8) / chart.rows.length;
  const bar = Math.min(44, (group * 0.76) / chart.series.length);
  const y = (value: number) => top + plotH - (value / max) * plotH;
  return (
    <figure className="il-stack" style={{ margin: 0 }}>
      <figcaption className="il-h3" lang="en">{chart.title}</figcaption>
      <svg className="il-chart" viewBox={`0 0 ${width} ${height}`} role="img" aria-label={chart.title}>
        {[0, 0.5, 1].map((share) => (
          <g key={share}>
            <line x1={left} x2={width - 8} y1={y(max * share)} y2={y(max * share)} stroke="var(--b-on-paper)" strokeOpacity={share === 0 ? 1 : 0.18} strokeWidth={share === 0 ? 2 : 1} />
            <text x={left - 6} y={y(max * share) + 4} textAnchor="end">{Math.round(max * share)}</text>
          </g>
        ))}
        {chart.rows.map((row, rowIndex) => {
          const start = left + group * rowIndex + (group - bar * chart.series.length) / 2;
          return (
            <g key={row.label}>
              {row.values.map((value, seriesIndex) => (
                <g key={seriesIndex}>
                  <rect x={start + bar * seriesIndex + 2} y={y(value)} width={bar - 4} height={top + plotH - y(value)} fill={SERIES_COLORS[seriesIndex % SERIES_COLORS.length]} stroke="var(--b-on-paper)" strokeWidth={1.5} rx={3} />
                  <text x={start + bar * seriesIndex + bar / 2} y={y(value) - 5} textAnchor="middle">{value}</text>
                </g>
              ))}
              <text x={left + group * rowIndex + group / 2} y={height - 12} textAnchor="middle">{row.label}</text>
            </g>
          );
        })}
      </svg>
      <div className="il-legend" lang="en">
        {chart.series.map((name, index) => (
          <span key={name}>
            <i style={{ background: SERIES_COLORS[index % SERIES_COLORS.length] }} />
            {name}
          </span>
        ))}
      </div>
    </figure>
  );
}

/** Individual Listening/Reading Question in Cambridge layout. */
function MockQuestionCard({
  q,
  n,
  value,
  flagged,
  submitted,
  onToggleFlag,
  onChange,
  onShowEvidence,
  t,
}: {
  q: ReadingQuestion | ListeningQuestion;
  n: number;
  value: Answer | undefined;
  flagged: boolean;
  submitted: boolean;
  onToggleFlag: () => void;
  onChange: (v: Answer) => void;
  onShowEvidence?: (fragment: string) => void;
  t: ReturnType<typeof useIeltsLang>['t'];
}) {
  const ok = right(q, value);
  return (
    <div id={`mock-q-${n}`} className="il-q" data-result={submitted ? (ok ? 'right' : 'wrong') : undefined}>
      <div className="il-between">
        <span className="il-q-num">
          {n} · {q.kind === 'tfng' ? 'TRUE / FALSE / NOT GIVEN' : q.kind === 'mcq' ? 'MULTIPLE CHOICE' : 'ONE WORD AND/OR A NUMBER'}
        </span>
        {!submitted && (
          <button
            type="button"
            className="il-flag-btn"
            data-flagged={flagged ? 'true' : undefined}
            onClick={onToggleFlag}
            aria-label={t(['Отметить для проверки', 'Тексеру үшін белгілеу'])}
          >
            <Flag size={13} aria-hidden="true" />
            {flagged ? t(['Отмечено', 'Белгіленді']) : t(['Флаг', 'Белгі'])}
          </button>
        )}
      </div>
      <p className="il-q-text" lang="en">{promptOf(q)}</p>
      {q.kind === 'tfng' && (
        <div className="il-tfng">
          {TFNG.map((o) => (
            <button
              key={o}
              type="button"
              className="il-opt"
              disabled={submitted}
              onClick={() => onChange(o)}
              data-state={submitted ? (o === q.answer ? 'right' : o === value ? 'wrong' : 'dim') : o === value ? 'picked' : undefined}
            >
              {o}
            </button>
          ))}
        </div>
      )}
      {q.kind === 'mcq' && (
        <ChoiceOptions
          options={q.options}
          picked={typeof value === 'number' ? value : null}
          answer={q.answer}
          revealed={submitted}
          onPick={onChange}
          t={t}
        />
      )}
      {q.kind === 'gap' && (
        <input
          className="il-input il-input--sm"
          lang="en"
          autoComplete="off"
          autoCapitalize="off"
          spellCheck={false}
          readOnly={submitted}
          data-state={submitted ? (ok ? 'right' : 'wrong') : undefined}
          value={typeof value === 'string' ? value : ''}
          aria-label={`${t(['Ответ', 'Жауап'])} ${n}`}
          onChange={(e) => onChange(e.target.value)}
        />
      )}
      {submitted && (
        <div className="il-stack" style={{ gap: 6 }}>
          <p className="il-q-why">
            {ok ? (
              <Check size={15} aria-hidden="true" style={{ verticalAlign: -2, color: 'var(--b-green-fg)' }} />
            ) : (
              <X size={15} aria-hidden="true" style={{ verticalAlign: -2, color: 'var(--b-coral-fg)' }} />
            )}{' '}
            {!ok && q.kind === 'gap' && (
              <>
                {t(['Ответ:', 'Жауап:'])} <b lang="en">{q.accept[0]}</b>.{' '}
              </>
            )}
            {!ok && q.kind === 'tfng' && (
              <>
                {t(['Верно:', 'Дұрыс:'])} <b lang="en">{q.answer}</b>.{' '}
              </>
            )}
            {t(q.why)}
          </p>
          {'evidence' in q && q.evidence && onShowEvidence && (
            <div>
              <button type="button" className="il-link" onClick={() => onShowEvidence(q.evidence!)}>
                {t(['Показать в тексте →', 'Мәтінде көрсету →'])}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

/** Cambridge Computer-Delivered Listening / Reading Session with Highlighter & 1–40 Navigator. */
function MockObjectiveSession({
  part,
  sets,
  testN,
  examMode,
  marathon,
  onExit,
  onDone,
  onNextSection,
}: {
  part: 'reading' | 'listening';
  sets: Array<ReadingSet | ListeningSet>;
  testN: number;
  examMode: ExamMode;
  marathon: boolean;
  onExit: () => void;
  onDone: (raw: number) => void;
  onNextSection?: () => void;
}) {
  const { t } = useIeltsLang();
  const limit = part === 'reading' ? 60 * 60 : 30 * 60;
  const [tab, setTab] = useState(0);
  const [mobileTab, setMobileTab] = useState<'text' | 'q'>('text');
  const [answers, setAnswers] = useState<Record<string, Answer>>({});
  const [flags, setFlags] = useState<Record<string, boolean>>({});
  const [submitted, setSubmitted] = useState(false);
  const [reviewFilter, setReviewFilter] = useState<'all' | 'wrong'>('all');
  const [fontScale, setFontScale] = useState<FontScale>('md');
  const [darkPaper, setDarkPaper] = useState(false);
  const [highlights, setHighlights] = useState<Record<number, string[]>>({});
  const [evidence, setEvidence] = useState<{ text: string; seq: number } | null>(null);
  const [played, setPlayed] = useState<Record<number, 'playing' | 'done'>>({});
  const [playingLine, setPlayingLine] = useState<number>(-1);
  const [audioRate, setAudioRate] = useState<0.85 | 1 | 1.15>(1);
  const [showScript, setShowScript] = useState(false);
  const [pendingScrollQ, setPendingScrollQ] = useState<number | null>(null);

  const passageRef = useRef<HTMLElement>(null);
  const voice = useRef<SpeakHandle | null>(null);
  const elapsed = useElapsed(!submitted);
  const left = Math.max(0, limit - elapsed);

  const flatQuestions = useMemo(() => {
    const out: Array<{ num: number; si: number; key: string; q: ReadingQuestion | ListeningQuestion }> = [];
    let num = 1;
    sets.forEach((s, si) => {
      s.questions.forEach((q) => {
        out.push({ num: num++, si, key: `${s.id}/${q.id}`, q });
      });
    });
    return out;
  }, [sets]);

  const raw = useMemo(() => flatQuestions.filter((x) => right(x.q, answers[x.key])).length, [flatQuestions, answers]);
  const band = rawToBand(raw, part === 'reading' ? READING_ACADEMIC_BANDS : LISTENING_BANDS);
  const filled = flatQuestions.filter((x) => answers[x.key] !== undefined && answers[x.key] !== '').length;
  const wrongCount = flatQuestions.length - raw;

  const submit = useCallback(() => {
    if (submitted) return;
    voice.current?.cancel();
    setSubmitted(true);
    setMobileTab('q');
    onDone(raw);
    memeFinale(raw / Math.max(1, flatQuestions.length));
    window.scrollTo({ top: 0 });
  }, [submitted, onDone, raw, flatQuestions.length]);

  useEffect(() => {
    if (left === 0 && !submitted) submit();
  }, [left, submitted, submit]);

  useEffect(() => () => voice.current?.cancel(), []);

  useEffect(() => {
    if (pendingScrollQ === null) return;
    const id = window.requestAnimationFrame(() => {
      document.getElementById(`mock-q-${pendingScrollQ}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      setPendingScrollQ(null);
    });
    return () => window.cancelAnimationFrame(id);
  }, [pendingScrollQ, tab]);

  const playAudio = (si: number) => {
    const set = sets[si] as ListeningSet;
    voice.current?.cancel();
    setPlayingLine(0);
    setPlayed((p) => ({ ...p, [si]: 'playing' }));
    const rate = audioRate === 1 ? 0.95 : Number((audioRate * 0.95).toFixed(2));
    voice.current = speakLines(set.lines, {
      rate,
      onLine: (lineIdx) => setPlayingLine(lineIdx),
      onEnd: () => {
        setPlayingLine(-1);
        setPlayed((p) => ({ ...p, [si]: 'done' }));
      },
    });
  };

  const stopAudio = () => {
    voice.current?.cancel();
    setPlayingLine(-1);
    setPlayed((p) => {
      const copy = { ...p };
      if (copy[tab] === 'playing') copy[tab] = 'done';
      return copy;
    });
  };

  const addSelectionHighlight = () => {
    const sel = window.getSelection()?.toString().trim();
    if (!sel || sel.length < 3 || sel.length > 260) return;
    setHighlights((prev) => {
      const existing = prev[tab] ?? [];
      if (existing.includes(sel)) return prev;
      return { ...prev, [tab]: [...existing, sel] };
    });
    window.getSelection()?.removeAllRanges();
  };

  const showEvidence = (fragment: string) => {
    setEvidence((prev) => ({ text: fragment, seq: (prev?.seq ?? 0) + 1 }));
    setMobileTab('text');
  };

  const jumpToQuestion = (si: number, qNum: number) => {
    setTab(si);
    setMobileTab('q');
    setPendingScrollQ(qNum);
  };

  const typeStats = useMemo(() => {
    const groups: Record<string, { label: string; ok: number; total: number }> = {
      tfng: { label: 'TFNG', ok: 0, total: 0 },
      mcq: { label: 'MCQ', ok: 0, total: 0 },
      gap: { label: 'Gap Fill', ok: 0, total: 0 },
    };
    for (const item of flatQuestions) {
      const g = groups[item.q.kind];
      g.total++;
      if (right(item.q, answers[item.key])) g.ok++;
    }
    return Object.values(groups).filter((g) => g.total > 0);
  }, [flatQuestions, answers]);

  const set = sets[tab];
  const currentTabQuestions = flatQuestions.filter((x) => x.si === tab);
  const filteredQuestions =
    submitted && reviewFilter === 'wrong'
      ? currentTabQuestions.filter((x) => !right(x.q, answers[x.key]))
      : currentTabQuestions;

  return (
    <div className="il-view">
      <TopBar onBack={() => { voice.current?.cancel(); onExit(); }} label={`${t(['Пробный тест', 'Сынақ тест'])} №${testN}`}>
        <span className="il-timer" data-over={!submitted && left < 300}>
          <Timer aria-hidden="true" /> {submitted ? formatClock(elapsed) : formatClock(left)}
        </span>
      </TopBar>

      {/* Cambridge Computer-Delivered Toolbar */}
      <div className="il-cam-toolbar">
        <div className="il-row" style={{ gap: 8 }}>
          <span className="il-chip il-chip--paper">
            {part === 'reading' ? 'Reading' : 'Listening'} · {examMode === 'strict' ? t(['Экзамен', 'Емтихан']) : t(['Практика', 'Практика'])}
          </span>
          <span className="il-chip">
            {filled}/{flatQuestions.length} {t(['отвечено', 'жауап'])}
          </span>
        </div>
        <div className="il-row" style={{ gap: 8 }}>
          <div className="il-seg" role="group" aria-label={t(['Размер шрифта', 'Қаріп өлшемі'])}>
            {(['sm', 'md', 'lg'] as FontScale[]).map((s, idx) => (
              <button key={s} type="button" aria-pressed={fontScale === s} onClick={() => setFontScale(s)}>
                {idx === 0 ? 'A-' : idx === 1 ? 'A' : 'A+'}
              </button>
            ))}
          </div>
          {part === 'reading' && (
            <>
              <button
                type="button"
                className="b-btn b-btn--sm b-btn--paper"
                onClick={addSelectionHighlight}
                title={t(['Выдели фразу в тексте и нажми для жёлтого маркера', 'Мәтіндегі сөзді таңдап, маркерлеу үшін бас'])}
              >
                <Highlighter size={14} aria-hidden="true" />
                {t(['Маркер', 'Маркер'])}
              </button>
              {(highlights[tab]?.length ?? 0) > 0 && (
                <button
                  type="button"
                  className="b-btn b-btn--sm b-btn--ghost"
                  onClick={() => setHighlights((p) => ({ ...p, [tab]: [] }))}
                >
                  {t(['Очистить', 'Тазарту'])} ({highlights[tab].length})
                </button>
              )}
              <button
                type="button"
                className="b-btn b-btn--sm b-btn--ghost"
                onClick={() => setDarkPaper((v) => !v)}
              >
                {darkPaper ? t(['Светлая бумага', 'Ашық қағаз']) : t(['Тёмная бумага', 'Қараңғы қағаз'])}
              </button>
            </>
          )}
        </div>
      </div>

      {submitted && (
        <section className="il-paper il-step il-stack--lg" data-tone={band >= 6.5 ? 'green' : 'yellow'}>
          <div className="il-row" style={{ gap: 22 }}>
            <div className="il-score" data-tone={band >= 6.5 ? 'green' : 'yellow'}>
              <span>{raw}/40<small>band {formatBand(band)}</small></span>
            </div>
            <div className="il-stack" style={{ flex: 1, minWidth: 220 }}>
              <h2 className="il-card-title">{part === 'reading' ? 'Reading' : 'Listening'}: band {formatBand(band)}</h2>
              <p className="il-muted">{t([
                'Балл пересчитан по официальной шкале IELTS. Ниже — статистика по типам вопросов и разбор каждой ошибки.',
                'Балл ресми IELTS шкаласы бойынша есептелді. Төменде сұрақ түрлері бойынша статистика мен әр қатенің талдауы.',
              ])}</p>
              <div className="il-chips">
                {typeStats.map((g) => (
                  <span key={g.label} className="il-chip il-chip--paper">
                    {g.label}: {g.ok}/{g.total} ({Math.round((g.ok / g.total) * 100)}%)
                  </span>
                ))}
              </div>
              {marathon && onNextSection && (
                <div className="il-btn-row" style={{ marginTop: 6 }}>
                  <button type="button" className="b-btn" onClick={onNextSection}>
                    {t(['Следующая секция марафона →', 'Марафонның келесі бөлімі →'])}
                  </button>
                </div>
              )}
            </div>
          </div>
        </section>
      )}
      {submitted && <MemeCard good={band >= 6.5} />}

      <div className="il-between">
        <div className="il-seg" role="tablist" aria-label={part === 'reading' ? 'Passages' : 'Sections'}>
          {sets.map((s, i) => (
            <button key={s.id} type="button" role="tab" aria-pressed={tab === i} onClick={() => setTab(i)}>
              {part === 'reading' ? `Passage ${i + 1}` : `Part ${i + 1}`}
            </button>
          ))}
        </div>

        {submitted && (
          <div className="il-seg" role="group" aria-label={t(['Фильтр разбора', 'Талдау сүзгісі'])}>
            <button type="button" aria-pressed={reviewFilter === 'all'} onClick={() => setReviewFilter('all')}>
              {t(['Все (40)', 'Барлығы (40)'])}
            </button>
            <button type="button" aria-pressed={reviewFilter === 'wrong'} onClick={() => setReviewFilter('wrong')}>
              {t([`Только ошибки (${wrongCount})`, `Тек қателер (${wrongCount})`])}
            </button>
          </div>
        )}
      </div>

      {part === 'reading' && (
        <div className="il-seg il-read-tabs" role="group" aria-label={t(['Текст или вопросы', 'Мәтін немесе сұрақтар'])}>
          <button type="button" aria-pressed={mobileTab === 'text'} onClick={() => setMobileTab('text')}>
            {t(['Текст', 'Мәтін'])}
          </button>
          <button type="button" aria-pressed={mobileTab === 'q'} onClick={() => setMobileTab('q')}>
            {t(['Вопросы', 'Сұрақтар'])} · {filled}/{flatQuestions.length}
          </button>
        </div>
      )}

      {part === 'reading' ? (
        <div className="il-read" data-tab={mobileTab}>
          <article
            ref={passageRef}
            className={`il-paper il-read-text il-cam-paper${darkPaper ? ' il-cam-paper--dark' : ''}`}
            data-tone="blue"
            data-font={fontScale}
            lang="en"
          >
            <div className="il-passage">
              <h3>{set.title}</h3>
              {(set as ReadingSet).paragraphs.map((p, i) => (
                <PassageParagraph
                  key={i}
                  text={p}
                  index={i}
                  highlights={highlights[tab] ?? []}
                  evidence={evidence}
                />
              ))}
            </div>
          </article>
          <div className="il-read-qs il-stack">
            {filteredQuestions.length === 0 ? (
              <div className="il-paper il-stack" data-tone="green">
                <p className="il-rich">{t(['В этом тексте нет ни одной ошибки — идеальный результат!', 'Бұл мәтінде бірде-бір қате жоқ — керемет нәтиже!'])}</p>
              </div>
            ) : (
              filteredQuestions.map((item) => (
                <MockQuestionCard
                  key={item.key}
                  q={item.q}
                  n={item.num}
                  value={answers[item.key]}
                  flagged={!!flags[item.key]}
                  submitted={submitted}
                  onToggleFlag={() => setFlags((f) => ({ ...f, [item.key]: !f[item.key] }))}
                  onChange={(v) => !submitted && setAnswers((a) => ({ ...a, [item.key]: v }))}
                  onShowEvidence={showEvidence}
                  t={t}
                />
              ))
            )}
          </div>
        </div>
      ) : (
        <div className="il-stack">
          <section className="il-paper il-stack" data-tone="pink">
            <div className="il-between">
              <p className="b-kicker">{t((set as ListeningSet).context)}</p>
              {played[tab] === 'playing' && (
                <span className="il-chip il-chip--ink">
                  {t(['Реплика', 'Сөйлем'])} {playingLine + 1} / {(set as ListeningSet).lines.length}
                </span>
              )}
            </div>
            <p lang="en"><b>{(set as ListeningSet).instruction}</b></p>

            {!submitted && (
              <div className="il-between">
                <div className="il-row">
                  <button
                    type="button"
                    className="b-btn"
                    disabled={examMode === 'strict' && !!played[tab]}
                    onClick={() => playAudio(tab)}
                  >
                    <Play size={18} aria-hidden="true" />
                    {played[tab] === 'playing'
                      ? t(['Идёт запись…', 'Жазба жүріп жатыр…'])
                      : played[tab] === 'done'
                        ? examMode === 'strict'
                          ? t(['Запись прослушана (1 раз)', 'Жазба тыңдалды (1 рет)'])
                          : t(['Слушать ещё раз', 'Қайта тыңдау'])
                        : t([
                            examMode === 'strict' ? 'Слушать (один раз, как на экзамене)' : 'Слушать запись',
                            examMode === 'strict' ? 'Тыңдау (емтихандағыдай бір рет)' : 'Жазбаны тыңдау',
                          ])}
                  </button>
                  {played[tab] === 'playing' && examMode === 'practice' && (
                    <button type="button" className="b-btn b-btn--paper" onClick={stopAudio}>
                      <Square size={16} aria-hidden="true" /> {t(['Пауза', 'Тоқтату'])}
                    </button>
                  )}
                </div>

                {examMode === 'practice' && (
                  <div className="il-row">
                    <div className="il-seg">
                      {([0.85, 1, 1.15] as const).map((r) => (
                        <button key={r} type="button" aria-pressed={audioRate === r} onClick={() => setAudioRate(r)}>
                          {r === 1 ? '1.0x' : `${r}x`}
                        </button>
                      ))}
                    </div>
                    <button type="button" className="b-btn b-btn--sm b-btn--ghost" onClick={() => setShowScript((v) => !v)}>
                      {showScript ? t(['Скрыть текст', 'Мәтінді жасыру']) : t(['Скрипт записи', 'Жазба мәтіні'])}
                    </button>
                  </div>
                )}
              </div>
            )}

            {(submitted || (examMode === 'practice' && showScript)) && (
              <details open={examMode === 'practice' && showScript}>
                <summary>{t(['Расшифровка записи', 'Жазбаның мәтіні'])}</summary>
                <div className="il-stack" lang="en" style={{ marginTop: 10 }}>
                  {(set as ListeningSet).lines.map((l, i) => (
                    <p key={i} style={{ fontWeight: i === playingLine ? 800 : 500 }}>
                      <b>{l.who === 'N' ? '' : `${l.who}: `}</b>
                      {l.text}
                    </p>
                  ))}
                </div>
              </details>
            )}
          </section>

          {filteredQuestions.length === 0 ? (
            <div className="il-paper il-stack" data-tone="green">
              <p className="il-rich">{t(['В этой части нет ошибок!', 'Бұл бөлімде қате жоқ!'])}</p>
            </div>
          ) : (
            filteredQuestions.map((item) => (
              <MockQuestionCard
                key={item.key}
                q={item.q}
                n={item.num}
                value={answers[item.key]}
                flagged={!!flags[item.key]}
                submitted={submitted}
                onToggleFlag={() => setFlags((f) => ({ ...f, [item.key]: !f[item.key] }))}
                onChange={(v) => !submitted && setAnswers((a) => ({ ...a, [item.key]: v }))}
                t={t}
              />
            ))
          )}
        </div>
      )}

      {/* Cambridge Bottom 1-40 Navigator */}
      <div className="il-cam-nav" aria-label={t(['Навигатор вопросов 1–40', '1–40 сұрақ навигаторы'])}>
        <div className="il-between" style={{ marginBottom: 8 }}>
          <span className="il-muted" style={{ fontSize: 12 }}>
            {t(['Навигатор 1–40 (клик — переход к вопросу)', '1–40 навигатор (бассаң — сұраққа өтеді)'])}
          </span>
          {!submitted && (
            <div className="il-btn-row">
              {tab < sets.length - 1 && (
                <button type="button" className="b-btn b-btn--sm b-btn--paper" onClick={() => { setTab(tab + 1); window.scrollTo({ top: 0 }); }}>
                  {t(['Дальше', 'Келесі'])} →
                </button>
              )}
              <button type="button" className="b-btn b-btn--sm" onClick={submit}>
                {t(['Сдать тест', 'Тестті тапсыру'])} · {filled}/40
              </button>
            </div>
          )}
        </div>
        <div className="il-nav-grid">
          {flatQuestions.map((item) => {
            const hasAns = answers[item.key] !== undefined && answers[item.key] !== '';
            const state = submitted
              ? (right(item.q, answers[item.key]) ? 'right' : 'wrong')
              : flags[item.key]
                ? 'flagged'
                : hasAns
                  ? 'answered'
                  : 'empty';
            return (
              <button
                key={item.key}
                type="button"
                className="il-nav-btn"
                data-state={state}
                data-current={item.si === tab ? 'true' : undefined}
                onClick={() => jumpToQuestion(item.si, item.num)}
              >
                {item.num}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/** Full 60-minute Cambridge Writing Exam (Task 1 + Task 2) with AI Examiner integration. */
function MockWritingSession({
  testN,
  tasks,
  access,
  marathon,
  onExit,
  onDone,
  onNextSection,
  onLocked,
}: {
  testN: number;
  tasks: [MockWritingTask, MockWritingTask];
  access: boolean;
  marathon: boolean;
  onExit: () => void;
  onDone: (band: number, totalWords: number) => void;
  onNextSection?: () => void;
  onLocked: (reason?: string) => void;
}) {
  const { t, lang } = useIeltsLang();
  const [activeTask, setActiveTask] = useState<0 | 1>(0);
  const [texts, setTexts] = useState<[string, string]>(() => {
    try {
      return [localStorage.getItem(draftKey(testN, 1)) || '', localStorage.getItem(draftKey(testN, 2)) || ''];
    } catch {
      return ['', ''];
    }
  });
  const [submitted, setSubmitted] = useState(false);
  const [aiState, setAiState] = useState<{
    0?: { state: 'loading' | 'done' | 'failed'; fb?: WritingFeedback; reason?: AiFailure };
    1?: { state: 'loading' | 'done' | 'failed'; fb?: WritingFeedback; reason?: AiFailure };
  }>({});
  const elapsed = useElapsed(!submitted);
  const left = Math.max(0, 60 * 60 - elapsed);

  useEffect(() => {
    const id = window.setTimeout(() => {
      try {
        localStorage.setItem(draftKey(testN, 1), texts[0]);
        localStorage.setItem(draftKey(testN, 2), texts[1]);
      } catch {
        /* ignore */
      }
    }, 450);
    return () => window.clearTimeout(id);
  }, [texts, testN]);

  const words1 = countWords(texts[0]);
  const words2 = countWords(texts[1]);
  const stats1 = useMemo(() => analyseWriting(texts[0], 1, 150, tasks[0].prompt), [texts, tasks]);
  const stats2 = useMemo(() => analyseWriting(texts[1], 2, 250, tasks[1].prompt), [texts, tasks]);

  const computedBand = useMemo(() => {
    const b1 = aiState[0]?.fb?.overall;
    const b2 = aiState[1]?.fb?.overall;
    if (b1 && b2) return roundHalf((b1 + 2 * b2) / 3);
    if (b2) return b2;
    if (b1) return b1;
    return estimateWritingHeuristic(stats1, stats2);
  }, [aiState, stats1, stats2]);

  const submitAll = useCallback(() => {
    if (submitted) return;
    setSubmitted(true);
    onDone(computedBand, words1 + words2);
    window.scrollTo({ top: 0 });
  }, [submitted, onDone, computedBand, words1, words2]);

  useEffect(() => {
    if (left === 0 && !submitted) submitAll();
  }, [left, submitted, submitAll]);

  const runAi = async (idx: 0 | 1) => {
    setAiState((prev) => ({ ...prev, [idx]: { state: 'loading' } }));
    const res = await checkWriting({
      task: tasks[idx].task,
      prompt: tasks[idx].prompt,
      essay: texts[idx],
      language: lang,
    });
    if (res.ok) {
      const nextAi = { ...aiState, [idx]: { state: 'done' as const, fb: res.feedback } };
      setAiState(nextAi);
      const b1 = nextAi[0]?.fb?.overall;
      const b2 = nextAi[1]?.fb?.overall;
      const updated = b1 && b2 ? roundHalf((b1 + 2 * b2) / 3) : b2 ?? b1 ?? res.feedback.overall;
      onDone(updated, words1 + words2);
    } else {
      setAiState((prev) => ({ ...prev, [idx]: { state: 'failed', reason: res.reason } }));
    }
  };

  const task = tasks[activeTask];
  const curWords = activeTask === 0 ? words1 : words2;
  const curStats = activeTask === 0 ? stats1 : stats2;
  const curAi = aiState[activeTask];

  return (
    <div className="il-view">
      <TopBar onBack={onExit} label={`${t(['Пробный тест', 'Сынақ тест'])} №${testN}`}>
        <span className="il-timer" data-over={!submitted && left < 300}>
          <Timer aria-hidden="true" /> {submitted ? formatClock(elapsed) : formatClock(left)}
        </span>
      </TopBar>

      {submitted && (
        <section className="il-paper il-step il-stack--lg" data-tone={computedBand >= 6.5 ? 'green' : 'yellow'}>
          <div className="il-row" style={{ gap: 22 }}>
            <div className="il-score" data-tone={computedBand >= 6.5 ? 'green' : 'yellow'}>
              <span>{formatBand(computedBand)}<small>Writing</small></span>
            </div>
            <div className="il-stack" style={{ flex: 1, minWidth: 220 }}>
              <h2 className="il-card-title">Writing (Academic): band {formatBand(computedBand)}</h2>
              <p className="il-muted">
                {t([
                  'Базовый ориентир рассчитан по структуре и объёму. Запусти AI-экзаменатор на Task 1 и Task 2 ниже для точной оценки по официальным критериям.',
                  'Бастапқы бағдар құрылым мен көлем бойынша есептелді. Ресми критерийлермен дәл баға алу үшін төменде Task 1 мен Task 2-ні AI-емтихан алушыға тексерт.',
                ])}
              </p>
              {marathon && onNextSection && (
                <div className="il-btn-row" style={{ marginTop: 4 }}>
                  <button type="button" className="b-btn" onClick={onNextSection}>
                    {t(['Перейти к Speaking →', 'Speaking бөліміне өту →'])}
                  </button>
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      <div className="il-between">
        <div className="il-seg" role="tablist">
          <button type="button" role="tab" aria-pressed={activeTask === 0} onClick={() => setActiveTask(0)}>
            Task 1 · {words1}/150 {t(['слов', 'сөз'])}
          </button>
          <button type="button" role="tab" aria-pressed={activeTask === 1} onClick={() => setActiveTask(1)}>
            Task 2 · {words2}/250 {t(['слов', 'сөз'])}
          </button>
        </div>
        {!submitted && (
          <button type="button" className="b-btn b-btn--sm" onClick={submitAll} disabled={words1 + words2 < 40}>
            {t(['Завершить Writing (60 мин)', 'Writing-ті аяқтау (60 мин)'])}
          </button>
        )}
      </div>

      <section className="il-paper il-stack--lg" data-tone="yellow">
        <div className="il-row">
          <span className="il-chip il-chip--ink">Task {task.task}</span>
          <span className="il-chip il-chip--paper">{t(task.kind)}</span>
          <span className="il-chip il-chip--paper">{t([`Минимум ${task.minWords} слов`, `Кемінде ${task.minWords} сөз`])}</span>
        </div>
        <p className="il-h3" lang="en" style={{ lineHeight: 1.5 }}>{task.prompt}</p>
        {task.chart && <MockChart chart={task.chart} />}
      </section>

      <div className="il-write">
        <div className="il-stack">
          <textarea
            className="il-input il-editor"
            lang="en"
            spellCheck={false}
            readOnly={submitted}
            value={texts[activeTask]}
            placeholder={t(['Пиши академический ответ здесь…', 'Академиялық жауабыңды осында жаз…'])}
            onChange={(e) => {
              const v = e.target.value;
              setTexts((prev) => (activeTask === 0 ? [v, prev[1]] : [prev[0], v]));
            }}
          />
          <div className="il-between">
            <span className="il-count" data-ok={curWords >= task.minWords}>
              {curWords} / {task.minWords} {t(['слов', 'сөз'])}
            </span>
            <span className="il-muted">{t(['Черновик сохраняется автоматически', 'Жоба автоматты түрде сақталады'])}</span>
          </div>

          {submitted && (
            <div className="il-btn-row">
              <button
                type="button"
                className="b-btn"
                disabled={curWords < 40 || curAi?.state === 'loading'}
                onClick={() => runAi(activeTask)}
              >
                {curAi?.state === 'loading' ? <Loader2 size={17} className="il-spin" aria-hidden="true" /> : <Bot size={17} aria-hidden="true" />}
                {curAi?.state === 'loading'
                  ? t(['AI проверяет…', 'AI тексеруде…'])
                  : t([`Проверить Task ${task.task} у AI-экзаменатора`, `Task ${task.task} жауабын AI-мен тексеру`])}
              </button>
            </div>
          )}
        </div>

        <aside className="il-stack">
          <div className="il-sheet il-stack">
            <h3 className="il-h3">{t(['План Band 8', 'Band 8 жоспары'])}</h3>
            <ol style={{ margin: 0, paddingLeft: 20, display: 'grid', gap: 8, font: '600 14px/1.5 var(--b-font-text)', color: 'var(--b-text-2)' }}>
              {task.plan.map((s, idx) => <li key={idx}>{t(s)}</li>)}
            </ol>
          </div>
        </aside>
      </div>

      {curAi?.state === 'failed' && curAi.reason && (
        <div className="il-note il-note--warn">
          {t(AI_FAILURE_TEXT[curAi.reason])}{' '}
          {curAi.reason === 'paywall' && (
            <button type="button" className="il-link" onClick={() => onLocked('AI-экзаменатор без лимита')}>
              {t(['Открыть полный курс', 'Толық курсты ашу'])}
            </button>
          )}
        </div>
      )}

      {curAi?.state === 'done' && curAi.fb && (
        <section className="il-paper il-step il-stack--lg" data-tone="green">
          <div className="il-row">
            <div className="il-score" data-tone="green">
              <span>{formatBand(curAi.fb.overall)}<small>AI band</small></span>
            </div>
            <div className="il-stack" style={{ flex: 1 }}>
              <h3 className="il-card-title">{t([`Оценка AI для Task ${task.task}`, `Task ${task.task} бойынша AI бағасы`])}</h3>
              {!access && <p className="il-muted">{t(['Полный курс даёт безлимитные AI-проверки всех эссе.', 'Толық курс барлық эссені шектеусіз AI-тексеруге мүмкіндік береді.'])}</p>}
            </div>
          </div>
          {curAi.fb.fixes.map((fix, i) => (
            <div className="il-fix" key={i}>
              <del lang="en">{fix.quote}</del>
              <ins lang="en">{fix.better}</ins>
              <span>{fix.issue}</span>
            </div>
          ))}
        </section>
      )}

      {submitted && (
        <>
          <section className="il-sheet il-stack">
            <h3 className="il-h3">{t([`Структурный разбор Task ${task.task}`, `Task ${task.task} құрылымдық талдау`])}</h3>
            <ul className="il-checks">
              {curStats.checks.map((c, idx) => (
                <li key={idx} data-ok={c.ok}>
                  {c.ok ? <CheckCircle2 aria-hidden="true" /> : <AlertTriangle aria-hidden="true" />}
                  <span>
                    {t(c.label)}
                    {c.detail && <small>{t(c.detail)}</small>}
                  </span>
                </li>
              ))}
            </ul>
          </section>

          <details className="il-details">
            <summary>{t([`Образцовый ответ Band 8.5 · Task ${task.task}`, `Band 8.5 үлгі жауап · Task ${task.task}`])}</summary>
            <div>
              <p className="il-model" lang="en">{task.model}</p>
            </div>
          </details>
        </>
      )}
    </div>
  );
}

/** Full 3-Part Speaking Mock Exam (Part 1 + 1-min Cue Card Prep + Part 2 + Part 3). */
function MockSpeakingSession({
  testN,
  onExit,
  onDone,
}: {
  testN: number;
  onExit: () => void;
  onDone: (band: number, words: number) => void;
}) {
  const { t, lang } = useIeltsLang();
  const exam = useMemo(() => getMockExtra(testN).speaking, [testN]);
  const steps = useMemo(() => {
    const list: Array<{ part: 1 | 2 | 3; prompt: string; bullets?: string[]; topic: Bi }> = [];
    exam.part1.forEach((q) => list.push({ part: 1, prompt: q, topic: exam.part1Topic }));
    list.push({ part: 2, prompt: exam.part2Title, bullets: exam.part2Bullets, topic: ['Cue Card · 2 минуты', 'Cue Card · 2 минут'] });
    exam.part3.forEach((q) => list.push({ part: 3, prompt: q, topic: exam.part3Topic }));
    return list;
  }, [exam]);

  const [idx, setIdx] = useState(0);
  const [phase, setPhase] = useState<'ready' | 'prep' | 'recording' | 'review'>('ready');
  const [clock, setClock] = useState(0);
  const [notes, setNotes] = useState('');
  const [answers, setAnswers] = useState<Record<number, { text: string; seconds: number; audioUrl?: string }>>({});
  const [live, setLive] = useState('');
  const [micError, setMicError] = useState(false);
  const [finished, setFinished] = useState(false);
  const [ai, setAi] = useState<{ state: 'idle' | 'loading' | 'done' | 'failed'; fb?: SpeakingFeedback; reason?: AiFailure }>({ state: 'idle' });

  const voiceRef = useRef<SpeakHandle | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const recRef = useRef<MediaRecorder | null>(null);
  const recognitionRef = useRef<any>(null);
  const recordingRef = useRef(false);
  const startedAtRef = useRef(0);
  const heardRef = useRef({ committed: '', session: '' });
  const createdUrls = useRef<string[]>([]);

  const cur = steps[idx];
  const hardStop = cur.part === 2 ? 120 : cur.part === 3 ? 65 : 40;

  const sayQuestion = useCallback(() => {
    voiceRef.current?.cancel();
    voiceRef.current = speakExaminer(cur.prompt);
  }, [cur.prompt]);

  useEffect(() => {
    if (!finished) sayQuestion();
    return () => voiceRef.current?.cancel();
  }, [sayQuestion, finished]);

  const releaseMic = useCallback(() => {
    recordingRef.current = false;
    try { recognitionRef.current?.stop(); } catch { /* ignore */ }
    recognitionRef.current = null;
    if (recRef.current && recRef.current.state !== 'inactive') {
      try { recRef.current.stop(); } catch { /* ignore */ }
    }
    streamRef.current?.getTracks().forEach((tr) => tr.stop());
    streamRef.current = null;
  }, []);

  useEffect(() => () => {
    releaseMic();
    createdUrls.current.forEach((u) => URL.revokeObjectURL(u));
  }, [releaseMic]);

  const stopRecording = useCallback(() => {
    if (!recordingRef.current) return;
    const secs = Math.max(1, Math.round((Date.now() - startedAtRef.current) / 1000));
    const text = `${heardRef.current.committed} ${heardRef.current.session}`.replace(/\s+/g, ' ').trim();
    releaseMic();
    setClock(secs);
    setAnswers((prev) => ({ ...prev, [idx]: { ...(prev[idx] ?? {}), text, seconds: secs } }));
    setPhase('review');
  }, [idx, releaseMic]);

  useEffect(() => {
    if (phase !== 'prep' && phase !== 'recording') return;
    const startMs = Date.now();
    const id = window.setInterval(() => {
      const s = Math.floor((Date.now() - startMs) / 1000);
      setClock(s);
      if (phase === 'recording' && s >= hardStop) stopRecording();
    }, 250);
    return () => window.clearInterval(id);
  }, [phase, hardStop, stopRecording]);

  const startRecording = async () => {
    voiceRef.current?.cancel();
    setMicError(false);
    setLive('');
    heardRef.current = { committed: '', session: '' };
    let media: MediaStream;
    try {
      media = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch {
      setMicError(true);
      setPhase('ready');
      return;
    }
    streamRef.current = media;
    const stepIndex = idx;
    if (typeof MediaRecorder !== 'undefined') {
      try {
        const chunks: Blob[] = [];
        const mr = new MediaRecorder(media);
        mr.ondataavailable = (ev) => { if (ev.data.size > 0) chunks.push(ev.data); };
        mr.onstop = () => {
          if (!chunks.length) return;
          const url = URL.createObjectURL(new Blob(chunks, { type: mr.mimeType || 'audio/webm' }));
          createdUrls.current.push(url);
          setAnswers((prev) => ({ ...prev, [stepIndex]: { ...(prev[stepIndex] ?? { text: '', seconds: 1 }), audioUrl: url } }));
        };
        mr.start();
        recRef.current = mr;
      } catch {
        recRef.current = null;
      }
    }
    const Recognition = (window as unknown as { SpeechRecognition?: any; webkitSpeechRecognition?: any }).SpeechRecognition
      || (window as unknown as { webkitSpeechRecognition?: any }).webkitSpeechRecognition;
    if (Recognition) {
      try {
        const eng = new Recognition();
        eng.lang = 'en-US';
        eng.continuous = true;
        eng.interimResults = true;
        eng.onresult = (ev: any) => {
          let txt = '';
          for (let i = 0; i < ev.results.length; i++) txt += `${ev.results[i][0].transcript} `;
          heardRef.current.session = txt.trim();
          setLive(`${heardRef.current.committed} ${heardRef.current.session}`.trim());
        };
        eng.onerror = () => {};
        eng.onend = () => {
          heardRef.current.committed = `${heardRef.current.committed} ${heardRef.current.session}`.trim();
          heardRef.current.session = '';
          if (recordingRef.current) {
            try { eng.start(); } catch { /* ignore */ }
          }
        };
        eng.start();
        recognitionRef.current = eng;
      } catch {
        recognitionRef.current = null;
      }
    }
    recordingRef.current = true;
    startedAtRef.current = Date.now();
    setClock(0);
    setPhase('recording');
  };

  const heuristicBand = useMemo(() => {
    return estimateSpeakingHeuristic(
      steps.map((s, si) => ({
        text: answers[si]?.text ?? '',
        seconds: answers[si]?.seconds ?? 0,
        targetMin: s.part === 2 ? 60 : 12,
      })),
    );
  }, [steps, answers]);

  const totalWords = useMemo(
    () => steps.reduce((sum, _, si) => sum + countWords(answers[si]?.text ?? ''), 0),
    [steps, answers],
  );

  const nextQuestion = () => {
    if (idx < steps.length - 1) {
      setIdx(idx + 1);
      setPhase('ready');
      setClock(0);
      setLive('');
      return;
    }
    setFinished(true);
    onDone(heuristicBand, totalWords);
    window.scrollTo({ top: 0 });
  };

  const examineAi = async () => {
    const combined = steps
      .map((s, si) => `Part ${s.part} (${s.prompt}): ${answers[si]?.text || '(no transcript)'}`)
      .join('\n\n');
    setAi({ state: 'loading' });
    const res = await checkSpeaking({
      part: 2,
      question: `${exam.part2Title} + Part 3`,
      transcript: combined,
      seconds: steps.reduce((sum, _, si) => sum + (answers[si]?.seconds ?? 0), 0),
      language: lang,
    });
    if (res.ok) {
      setAi({ state: 'done', fb: res.feedback });
      onDone(res.feedback.overall, totalWords);
    } else {
      setAi({ state: 'failed', reason: res.reason });
    }
  };

  if (finished) {
    const displayBand = ai.fb?.overall ?? heuristicBand;
    return (
      <div className="il-view">
        <TopBar onBack={onExit} label={`${t(['Пробный тест', 'Сынақ тест'])} №${testN}`} />
        <section className="il-paper il-step il-stack--lg" data-tone={displayBand >= 6.5 ? 'green' : 'yellow'}>
          <div className="il-row" style={{ gap: 22 }}>
            <div className="il-score" data-tone={displayBand >= 6.5 ? 'green' : 'yellow'}>
              <span>{formatBand(displayBand)}<small>Speaking</small></span>
            </div>
            <div className="il-stack" style={{ flex: 1, minWidth: 220 }}>
              <h2 className="il-card-title">{t(['Полное интервью завершено!', 'Толық сұхбат аяқталды!'])}</h2>
              <p className="il-muted">
                {t([
                  `Отвечено вопросов: ${steps.length} (Parts 1–3) · слов в расшифровке: ${totalWords}. Запусти AI-экзаменатор для точной оценки беглости, лексики и грамматики.`,
                  `Жауап берілген сұрақтар: ${steps.length} (Parts 1–3) · сөз саны: ${totalWords}. Дәл баға алу үшін AI-емтихан алушыны іске қос.`,
                ])}
              </p>
              <div className="il-btn-row" style={{ marginTop: 4 }}>
                <button type="button" className="b-btn" disabled={totalWords < 15 || ai.state === 'loading'} onClick={examineAi}>
                  {ai.state === 'loading' ? <Loader2 size={17} className="il-spin" aria-hidden="true" /> : <Bot size={17} aria-hidden="true" />}
                  {t(['Оценить у AI-экзаменатора', 'AI-емтихан алушымен бағалау'])}
                </button>
                <button type="button" className="b-btn b-btn--paper" onClick={onExit}>
                  {t(['Открыть сертификат теста', 'Тест сертификатын ашу'])}
                </button>
              </div>
            </div>
          </div>
        </section>

        {ai.state === 'failed' && ai.reason && (
          <div className="il-note il-note--warn">{t(AI_FAILURE_TEXT[ai.reason])}</div>
        )}

        {ai.state === 'done' && ai.fb && (
          <section className="il-paper il-stack--lg" data-tone="green">
            <h3 className="il-h3">{t(['AI-разбор речи', 'AI сөйлеу талдауы'])}</h3>
            <div className="il-crit">
              {([
                ['Fluency and Coherence', ai.fb.criteria.fluency],
                ['Lexical Resource', ai.fb.criteria.lexical],
                ['Grammatical Range', ai.fb.criteria.grammar],
              ] as const).map(([name, c]) => (
                <div className="il-crit-row" key={name}>
                  <div className="il-crit-band">{formatBand(c.band)}</div>
                  <div><strong lang="en">{name}</strong><span>{c.comment}</span></div>
                </div>
              ))}
            </div>
            {ai.fb.betterAnswer && (
              <div className="il-example" lang="en">
                <strong>{t(['Улучшенный пример: ', 'Жақсартылған үлгі: '])}</strong>
                {ai.fb.betterAnswer}
              </div>
            )}
          </section>
        )}

        <section className="il-sheet il-stack">
          <h3 className="il-h3">{t(['Рекомендованные фразы для этого билета', 'Осы билетке арналған тіркестер'])}</h3>
          <div className="il-chips" lang="en">
            {exam.phrases.map((p) => <span key={p} className="il-chip il-chip--paper">{p}</span>)}
          </div>
          <p className="il-muted">{t(exam.modelNote)}</p>
        </section>
      </div>
    );
  }

  return (
    <div className="il-view">
      <TopBar onBack={() => { releaseMic(); onExit(); }} label={`${t(['Пробный тест', 'Сынақ тест'])} №${testN}`}>
        <span className="il-chip il-chip--paper">Part {cur.part} · {idx + 1}/{steps.length}</span>
      </TopBar>

      <div className="il-player">
        <div className="il-steps" aria-hidden="true">
          {steps.map((_, pos) => <i key={pos} data-on={pos < idx ? 'done' : pos === idx ? 'now' : undefined} />)}
        </div>

        <section className="il-paper il-stack--lg" data-tone="pink">
          <p className="b-kicker">Part {cur.part} · {t(cur.topic)}</p>
          <p className="il-card-title" lang="en" style={{ fontSize: 'clamp(19px, 2.5vw, 24px)' }}>{cur.prompt}</p>
          <div>
            <button type="button" className="il-link" onClick={sayQuestion}>
              <Volume2 size={15} aria-hidden="true" style={{ verticalAlign: -2, marginRight: 6 }} />
              {t(['Повторить вопрос голосом', 'Сұрақты қайта тыңдау'])}
            </button>
          </div>
          {cur.bullets && (
            <div className="il-example il-cue" lang="en">
              <strong>You should say:</strong>
              <ul>{cur.bullets.map((b) => <li key={b}>{b}</li>)}</ul>
            </div>
          )}
        </section>

        {phase === 'ready' && (
          <section className="il-sheet il-stack--lg">
            <div className="il-btn-row">
              {cur.part === 2 && (
                <button type="button" className="b-btn b-btn--paper" onClick={() => { voiceRef.current?.cancel(); setClock(0); setPhase('prep'); }}>
                  {t(['1 минута подготовки (Cue Card)', '1 минут дайындық'])}
                </button>
              )}
              <button type="button" className="il-rec" onClick={startRecording}>
                <Mic aria-hidden="true" /> {t(['Ответить в микрофон', 'Микрофонға жауап беру'])}
              </button>
              <button
                type="button"
                className="b-btn b-btn--ghost"
                onClick={() => {
                  setAnswers((p) => ({ ...p, [idx]: p[idx] ?? { text: '', seconds: 0 } }));
                  setPhase('review');
                }}
              >
                {t(['Ввести ответ текстом', 'Мәтінмен жазу'])}
              </button>
            </div>
            {micError && (
              <div className="il-note il-note--warn">
                <MicOff size={15} aria-hidden="true" style={{ verticalAlign: -2, marginRight: 6 }} />
                {t(['Нет доступа к микрофону — используй ввод текста.', 'Микрофонға рұқсат жоқ — жауапты мәтінмен жаз.'])}
              </div>
            )}
          </section>
        )}

        {phase === 'prep' && (
          <section className="il-sheet il-stack--lg">
            <div className="il-between">
              <h3 className="il-h3">{t(['Подготовка (Cue Card)', 'Дайындық уақыты'])}</h3>
              <span className="il-timer" data-over={clock >= 60}>{formatClock(Math.max(0, 60 - clock))}</span>
            </div>
            <textarea
              className="il-input"
              rows={4}
              value={notes}
              placeholder={t(['Ключевые слова для рассказа…', 'Әңгімеге түйінді сөздер…'])}
              onChange={(e) => setNotes(e.target.value)}
            />
            <button type="button" className="il-rec" onClick={startRecording}>
              <Mic aria-hidden="true" /> {t(['Начать ответ (до 2 минут)', 'Жауапты бастау (2 минутқа дейін)'])}
            </button>
          </section>
        )}

        {phase === 'recording' && (
          <section className="il-sheet il-stack--lg">
            <div className="il-between">
              <button type="button" className="il-rec" data-on="true" onClick={stopRecording}>
                <Square aria-hidden="true" /> {t(['Завершить ответ', 'Жауапты аяқтау'])}
              </button>
              <span className="il-timer">{formatClock(clock)} / {formatClock(hardStop)}</span>
            </div>
            {cur.part === 2 && notes && <div className="il-note">{notes}</div>}
            <p className="il-muted" lang="en">{live || t(['Говори уверенно — идёт запись…', 'Сенімді сөйле — жазылып жатыр…'])}</p>
          </section>
        )}

        {phase === 'review' && (
          <section className="il-sheet il-stack--lg">
            {answers[idx]?.audioUrl && <audio className="il-playback" controls src={answers[idx].audioUrl} />}
            <textarea
              className="il-input"
              rows={4}
              lang="en"
              placeholder={t(['Расшифровка или текстовый ответ…', 'Мәтінге түсірілген жауап…'])}
              value={answers[idx]?.text ?? ''}
              onChange={(e) => {
                const txt = e.target.value;
                setAnswers((p) => ({ ...p, [idx]: { ...(p[idx] ?? { seconds: 0 }), text: txt } }));
              }}
            />
            <div className="il-btn-row">
              <button type="button" className="b-btn b-btn--ghost" onClick={() => setPhase('ready')}>
                <RotateCcw size={16} aria-hidden="true" /> {t(['Перезаписать', 'Қайта жазу'])}
              </button>
              <button type="button" className="b-btn" onClick={nextQuestion}>
                {idx < steps.length - 1 ? t(['Следующий вопрос →', 'Келесі сұрақ →']) : t(['Завершить Speaking', 'Speaking-ті аяқтау'])}
              </button>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}

/**
 * Cambridge Computer-Delivered Mock Center:
 * 10 full 4-section IELTS exams (Listening + Reading + Writing + Speaking)
 * with official Band Score TRF Certificate and Full Exam Marathon mode.
 */
export function MockTest({ onBack, access, progress, update, onLocked }: TrainerProps) {
  const { t } = useIeltsLang();
  const [testN, setTestN] = useState(1);
  const [examMode, setExamMode] = useState<ExamMode>('strict');
  const [marathon, setMarathon] = useState(false);
  const [active, setActive] = useState<Part | null>(null);
  const [data, setData] = useState<{ n: number; reading: ReadingSet[]; listening: ListeningSet[] } | null>(null);
  const [loading, setLoading] = useState(false);
  const [savedLocal, setSavedLocal] = useState<Saved>(() => readSaved(1));
  const [toast, showToast] = useToast();

  const def = MOCK_TESTS.find((m) => m.n === testN)!;
  const extra = useMemo(() => getMockExtra(testN), [testN]);
  const cloudMock = progress.mocks?.[String(testN)];
  const saved = useMemo(() => mergeProgress(savedLocal, cloudMock), [savedLocal, cloudMock]);

  const completedSections = (['listening', 'reading', 'writing', 'speaking'] as Part[]).filter((p) => !!saved[p]);
  const allFourDone = completedSections.length === 4;
  const overall = useMemo(() => {
    if (!completedSections.length) return null;
    if (allFourDone) {
      return overallBand(saved.listening!.band, saved.reading!.band, saved.writing!.band, saved.speaking!.band);
    }
    const avg = completedSections.reduce((s, p) => s + saved[p]!.band, 0) / completedSections.length;
    return roundHalf(avg);
  }, [completedSections, allFourDone, saved]);

  const pickTest = (n: number) => {
    const d = MOCK_TESTS.find((m) => m.n === n)!;
    if (!d.load) return;
    if (!d.free && !access) {
      onLocked(`Cambridge Mock Test №${n}`);
      return;
    }
    setTestN(n);
    setSavedLocal(readSaved(n));
  };

  const persistSection = useCallback(
    (part: Part, payload: { raw?: number; total?: number; words?: number; band: number }) => {
      const now = new Date().toISOString();
      const nextLocal: Saved = { ...readSaved(testN), ...saved, [part]: { ...payload, at: now } };
      setSavedLocal(nextLocal);
      writeSaved(testN, nextLocal);

      update((current) => {
        const prevMock = current.mocks?.[String(testN)];
        const merged: MockTestProgress = {
          listening: prevMock?.listening ?? nextLocal.listening,
          reading: prevMock?.reading ?? nextLocal.reading,
          writing: prevMock?.writing ?? nextLocal.writing,
          speaking: prevMock?.speaking ?? nextLocal.speaking,
          [part]: { ...payload, at: now },
          at: now,
        };
        if (merged.listening && merged.reading && merged.writing && merged.speaking) {
          merged.overall = overallBand(
            merged.listening.band,
            merged.reading.band,
            merged.writing.band,
            merged.speaking.band,
          );
        }
        return {
          ...current,
          xp: current.xp + 25,
          mocks: { ...current.mocks, [String(testN)]: merged },
        };
      });
    },
    [testN, saved, update],
  );

  const openSection = async (part: Part, isMarathon = false) => {
    if (!def.free && !access) {
      onLocked(`Cambridge Mock Test №${testN}`);
      return;
    }
    setMarathon(isMarathon);
    if ((part === 'listening' || part === 'reading') && (!data || data.n !== testN)) {
      if (!def.load) return;
      setLoading(true);
      try {
        const d = await def.load();
        setData({ n: testN, ...d });
      } finally {
        setLoading(false);
      }
    }
    setActive(part);
  };

  if (active === 'listening' && data && data.n === testN) {
    return (
      <MockObjectiveSession
        key={`${testN}-l`}
        part="listening"
        testN={testN}
        examMode={examMode}
        marathon={marathon}
        sets={data.listening}
        onExit={() => setActive(null)}
        onDone={(raw) => {
          const band = rawToBand(raw, LISTENING_BANDS);
          persistSection('listening', { raw, total: 40, band });
        }}
        onNextSection={() => openSection('reading', true)}
      />
    );
  }

  if (active === 'reading' && data && data.n === testN) {
    return (
      <MockObjectiveSession
        key={`${testN}-r`}
        part="reading"
        testN={testN}
        examMode={examMode}
        marathon={marathon}
        sets={data.reading}
        onExit={() => setActive(null)}
        onDone={(raw) => {
          const band = rawToBand(raw, READING_ACADEMIC_BANDS);
          persistSection('reading', { raw, total: 40, band });
        }}
        onNextSection={() => openSection('writing', true)}
      />
    );
  }

  if (active === 'writing') {
    return (
      <MockWritingSession
        key={`${testN}-w`}
        testN={testN}
        tasks={extra.writing}
        access={access}
        marathon={marathon}
        onExit={() => setActive(null)}
        onDone={(band, words) => persistSection('writing', { band, words })}
        onNextSection={() => openSection('speaking', true)}
        onLocked={onLocked}
      />
    );
  }

  if (active === 'speaking') {
    return (
      <MockSpeakingSession
        key={`${testN}-s`}
        testN={testN}
        onExit={() => setActive(null)}
        onDone={(band, words) => persistSection('speaking', { band, words })}
      />
    );
  }

  const candidateName = auth.currentUser?.displayName || auth.currentUser?.email || 'UBT SQUAD Student';

  const copyCertificate = async () => {
    if (overall === null) return;
    const summary = [
      `IELTS Academic Mock #${testN} — UBT SQUAD`,
      `Candidate: ${candidateName}`,
      `Overall Band: ${formatBand(overall)} (${cefrOfBand(overall)})`,
      saved.listening ? `Listening: ${formatBand(saved.listening.band)}` : null,
      saved.reading ? `Reading: ${formatBand(saved.reading.band)}` : null,
      saved.writing ? `Writing: ${formatBand(saved.writing.band)}` : null,
      saved.speaking ? `Speaking: ${formatBand(saved.speaking.band)}` : null,
    ]
      .filter(Boolean)
      .join(' | ');
    try {
      await navigator.clipboard.writeText(summary);
      showToast(t(['Сертификат результата скопирован!', 'Нәтиже сертификаты көшірілді!']));
    } catch {
      showToast(summary);
    }
  };

  const sectionCards: Array<{
    id: Part; icon: React.ReactNode; title: string; meta: string; tone: string; text: Bi;
  }> = [
    {
      id: 'listening', icon: <Headphones />, title: '1 · Listening', meta: '4 parts · 40 Q · 30 min', tone: 'pink',
      text: ['Живой звук по 4 частям с ловушками и автопроверкой.', 'Төрт бөлімнен тұратын тірі аудио және автотексеру.'],
    },
    {
      id: 'reading', icon: <BookOpenText />, title: '2 · Reading (Academic)', meta: '3 passages · 40 Q · 60 min', tone: 'orange',
      text: ['Маркер по тексту, навигатор 1–40 и показ доказательств.', 'Мәтінді маркерлеу, 1–40 навигаторы және дәлелді көрсету.'],
    },
    {
      id: 'writing', icon: <PenLine />, title: '3 · Writing (Academic)', meta: 'Task 1 + Task 2 · 60 min', tone: 'yellow',
      text: ['График + эссе, таймер, подсчёт слов и AI-экзаменатор.', 'График + эссе, таймер, сөз санау және AI-емтихан алушы.'],
    },
    {
      id: 'speaking', icon: <Mic />, title: '4 · Speaking (Interview)', meta: 'Parts 1 · 2 · 3 · ~14 min', tone: 'green',
      text: ['Голосовой экзаменатор, карточка 1 мин + запись всех частей.', 'Дауыстық емтихан алушы, 1 мин дайындық және 3 бөлім.'],
    },
  ];

  return (
    <div className="il-view">
      <TopBar onBack={onBack} label="IELTS" />

      <div className="il-stack">
        <div className="il-row">
          <span className="il-chip il-chip--tone" data-tone="blue">Cambridge Computer-Delivered Format</span>
          <span className="il-chip il-chip--paper">{t(['Тема:', 'Тақырыбы:'])} {t(extra.theme)}</span>
        </div>
        <h1 className="il-h2">{t(['Полный пробный IELTS', 'Толық сынақ IELTS'])} №{testN}</h1>
        <p className="il-lead">
          {t([
            'Все 4 секции экзамена в формате Cambridge Computer-Delivered: Listening, Reading с жёлтым маркером и навигатором 1–40, Writing Task 1+2 с графиками и полный Speaking 1–3. Тест №1 открыт бесплатно целиком.',
            'Cambridge Computer-Delivered форматындағы барлық 4 бөлім: Listening, маркері мен 1–40 навигаторы бар Reading, графигі бар Writing Task 1+2 және толық Speaking 1–3. №1 тест тегін ашық.',
          ])}
        </p>
      </div>

      {/* Test selector 1..10 */}
      <div className="il-between">
        <div className="il-seg" role="tablist" aria-label={t(['Номер теста', 'Тест нөмірі'])} style={{ flexWrap: 'wrap' }}>
          {MOCK_TESTS.map((m) => {
            const loc = mergeProgress(readSaved(m.n), progress.mocks?.[String(m.n)]);
            const doneParts = (['listening', 'reading', 'writing', 'speaking'] as Part[]).filter((p) => !!loc[p]).length;
            return (
              <button key={m.n} type="button" role="tab" aria-pressed={testN === m.n} disabled={!m.load} onClick={() => pickTest(m.n)}>
                №{m.n}
                {!m.free && !access ? ' 🔒' : doneParts > 0 ? ` (${doneParts}/4)` : ''}
              </button>
            );
          })}
        </div>

        <div className="il-seg" role="group" aria-label={t(['Режим сдачи', 'Тапсыру режимі'])}>
          <button type="button" aria-pressed={examMode === 'strict'} onClick={() => setExamMode('strict')}>
            {t(['Экзамен (Strict)', 'Емтихан (Strict)'])}
          </button>
          <button type="button" aria-pressed={examMode === 'practice'} onClick={() => setExamMode('practice')}>
            {t(['Практика', 'Практика'])}
          </button>
        </div>
      </div>

      {/* Marathon CTA */}
      <div className="il-paper il-between" data-tone="blue">
        <div className="il-stack" style={{ gap: 4 }}>
          <strong>{t(['Полный экзаменационный марафон (4 в 1)', 'Толық емтихан марафоны (4-і 1-де)'])}</strong>
          <span className="il-muted">
            {t([
              'Пройди Listening → Reading → Writing → Speaking подряд и получи официальный лист результатов Test Report Form.',
              'Listening → Reading → Writing → Speaking бөлімдерін бірінен соң бірін тапсырып, ресми Test Report Form сертификатын ал.',
            ])}
          </span>
        </div>
        <button type="button" className="b-btn" disabled={loading} onClick={() => openSection('listening', true)}>
          <Zap size={17} aria-hidden="true" />
          {loading ? t(['Загрузка…', 'Жүктелуде…']) : t([`Начать тест №${testN} целиком`, `№${testN} тестті толық бастау`])}
        </button>
      </div>

      {/* 4 Section Cards */}
      <div className="il-setlist">
        {sectionCards.map((c) => {
          const score = saved[c.id];
          return (
            <button key={c.id} type="button" className="il-set" data-tone={c.tone} disabled={loading} onClick={() => openSection(c.id, false)}>
              <div className="il-row">
                <span className="il-chip il-chip--tone">{c.meta}</span>
                {def.free ? <FreeChip t={t} /> : !access ? <span className="il-chip"><Lock size={13} aria-hidden="true" /></span> : null}
              </div>
              <strong>{c.title}</strong>
              <span className="il-muted">{loading ? t(['Загрузка…', 'Жүктелуде…']) : t(c.text)}</span>
              {score && (
                <span className="il-chip il-chip--paper">
                  {score.raw !== undefined ? `${score.raw}/${score.total ?? 40} · ` : ''}
                  band {formatBand(score.band)}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Official-Style Test Report Form (TRF Certificate) */}
      {overall !== null && (
        <section className="il-paper il-trf" data-tone={allFourDone ? 'green' : 'yellow'} aria-label="Test Report Form">
          <div className="il-between">
            <div className="il-stack" style={{ gap: 4 }}>
              <span className="il-chip il-chip--ink">
                <Award size={14} aria-hidden="true" />
                {allFourDone ? 'FULL EXAM COMPLETE · CAMBRIDGE TRF' : t([`ПРЕДВАРИТЕЛЬНЫЙ ОТЧЁТ (${completedSections.length}/4 СЕКЦИЙ)`, `АЛДЫН АЛА ЕСЕП (${completedSections.length}/4 БӨЛІМ)`])}
              </span>
              <h2 className="il-card-title">IELTS Mock Test №{testN} Report Form</h2>
              <p className="il-muted">{candidateName} · {new Date().toISOString().slice(0, 10)}</p>
            </div>
            <div className="il-trf-overall">
              <span>OVERALL</span>
              <strong>{formatBand(overall)}</strong>
              <small>CEFR {cefrOfBand(overall)}</small>
            </div>
          </div>

          <div className="il-trf-grid">
            {(['listening', 'reading', 'writing', 'speaking'] as Part[]).map((sec) => (
              <div key={sec} className="il-trf-box" data-done={saved[sec] ? 'true' : undefined}>
                <span>{sec.toUpperCase()}</span>
                <strong>{saved[sec] ? formatBand(saved[sec]!.band) : '—'}</strong>
              </div>
            ))}
          </div>

          <div className="il-btn-row">
            <button type="button" className="b-btn b-btn--sm b-btn--paper" onClick={copyCertificate}>
              <Copy size={15} aria-hidden="true" />
              {t(['Скопировать результат для портфолио/чата', 'Нәтижені көшіріп алу'])}
            </button>
          </div>
        </section>
      )}

      {toast}
    </div>
  );
}
