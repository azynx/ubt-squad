import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, BookOpen, Check, ChevronRight, ClipboardList, FileText, Layers, Lock, PlayCircle, Star, Video, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { OFFICIAL_SPECIFICATIONS } from '../../curriculum/specifications';
import { SUBJECTS, loadSubjectContent, loadSubjectKonspekt, loadSubjectQuestions, subjectMeta, type SubjectMeta } from '../../data/subjects/registry';
import type { KonspektTopic, LessonBlock, SubjectContent, SubjectQuestion } from '../../data/subjects/types';
import { KonspektView, MODE_LABEL, ModePicker, NotesBook, markTopicRead, readStudyMode, saveStudyMode, type StudyMode } from './StudyMode';
import { LessonPlayer } from './LessonPlayer';
import { Visual } from './Visual';
import { VideoCard } from './VideoCard';
import { blockScores, doneBlocks, recordTopicAnswers, saveBlock } from './progress';
import { FREE_LIMITS, ProGate, dailyLeft, takeDaily, usePro } from '../unt/gate';
import { OPEN_SUBJECT_KEY, takeOpenTopic } from '../subjectHub/routing';
import { TelegramPromo } from '../../components/promo/TelegramPromo';
import './learn.css';
import './map.css'; // after learn.css: it restyles the shared player and sheet

export const SUBJECT_COLORS: Record<SubjectMeta['color'], string> = {
  lime: '#7ac70c', yellow: '#e5a800', pink: '#ce82ff', purple: '#8e6cf0', teal: '#00b8a9',
  orange: '#ff9600', blue: '#1cb0f6', coral: '#ff4b4b', mint: '#2bb673',
};
/** Little scenery along each subject's road, so every map feels like its own world. */
const DECOR: Record<string, string[]> = {
  history: ['🏰', '🐎', '🏹', '📜', '⛺', '🦅'], math_literacy: ['📊', '🧮', '📈', '🎲'], reading_literacy: ['📖', '🔖', '✏️', '📰'],
  math: ['📐', '➗', '🔺', '🧮', '📏'], physics: ['⚡', '🧲', '🔭', '🚀', '💡', '🪐'], chemistry: ['⚗️', '🧪', '🔥', '💎', '🫧'],
  biology: ['🌿', '🍄', '🦋', '🌻', '🐞', '🌳'], geography: ['🏔️', '🌋', '🧭', '🌊', '🏜️', '🌲'], world_history: ['🗿', '🏛️', '⚔️', '👑', '🛡️'],
  law: ['⚖️', '📜', '🏛️', '🔏'], cs: ['💻', '🤖', '🧩', '💾', '🛰️'], english: ['🗣️', '💬', '🇬🇧', '🎧'], kazakh_lang: ['✍️', '🪶', '📝', '💬'],
  kazakh_literature: ['📜', '🪕', '🐎', '🌾'], russian_lang: ['🔤', '✍️', '📝', '💬'], russian_literature: ['🪶', '📚', '🕯️', '🎭'],
};
const specOf = (id: string) => OFFICIAL_SPECIFICATIONS.find((s) => s.subjectId === id);
const clean = (s: string) => s.replace(/\s+/g, ' ').trim();
const topicCount = (id: string) => specOf(id)?.sections.reduce((n, s) => n + s.topics.length, 0) ?? 0;
const starsOf = (score: number) => (score >= 90 ? 3 : score >= 70 ? 2 : 1);
/** Ids sent to the XP endpoint may hold only these characters. */
const rewardId = (id: string) => id.replace(/[^A-Za-z0-9_@.:-]/g, '_').slice(0, 160);

function shuffle<T>(xs: readonly T[]): T[] {
  const a = [...xs];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/**
 * A test is a lesson made only of choice steps (multiple-answer items wait for their own step kind).
 * topics[i] is the official topic of step i, so every answer can be counted for the knowledge map.
 */
function testBlock(id: string, title: string, qs: SubjectQuestion[], count: number): { block: LessonBlock; topics: string[] } {
  const picked = shuffle(qs.filter((q) => !Array.isArray(q.answer))).slice(0, count);
  return {
    block: {
      id, title, goal: '',
      steps: picked.map((q) => ({ kind: 'choice' as const, prompt: q.text, options: q.options, answer: q.answer as number, explain: q.explanation })),
    },
    topics: picked.map((q) => q.topicId),
  };
}

type Run = { block: LessonBlock; mode: 'lesson' | 'test'; save?: string; topicId?: string; topics?: string[] };

export function SubjectsFolder({ onBack }: { onBack: () => void }) {
  // A subject picked on the dashboard opens straight away (read once, then forgotten).
  const [subjectId, setSubjectId] = useState<string | null>(() => {
    try {
      const id = sessionStorage.getItem(OPEN_SUBJECT_KEY);
      sessionStorage.removeItem(OPEN_SUBJECT_KEY);
      return id && subjectMeta(id) ? id : null;
    } catch { return null; }
  });
  const [filter, setFilter] = useState<'all' | 'mandatory' | 'profile'>('all');
  if (subjectId) return <Course subjectId={subjectId} onBack={() => setSubjectId(null)} />;
  const list = SUBJECTS.filter((s) => filter === 'all' || (filter === 'mandatory' ? s.mandatory : !s.mandatory));
  return (
    <div className="ln-page gm-list-page">
      <button type="button" className="gm-chip-btn" onClick={onBack}><ArrowLeft size={18} aria-hidden="true" />Папкалар</button>
      <header className="gm-list-head">
        <span className="ln-kicker">ҰБТ спецификациясы 2026</span>
        <h1>Пәндер</h1>
        <p>Пәнді таңда: әр тақырып — картадағы бір аялдама. Видео, 1 минуттық сабақ, конспект және тест.</p>
        <div className="gm-seg" role="group" aria-label="Пән түрі">
          {([['all', 'Барлығы'], ['mandatory', 'Міндетті'], ['profile', 'Бейіндік']] as const).map(([id, label]) => (
            <button key={id} type="button" aria-pressed={filter === id} onClick={() => setFilter(id)}>{label}</button>
          ))}
        </div>
      </header>
      <div className="gm-tiles">
        {list.map((s, i) => {
          const done = doneBlocks(s.id).size;
          return (
            <button key={s.id} type="button" className="gm-tile" style={{ '--a': SUBJECT_COLORS[s.color], '--i': i } as React.CSSProperties} onClick={() => setSubjectId(s.id)}>
              <span className="gm-orb" aria-hidden="true">{s.emoji}</span>
              <span className="gm-tile-text">
                <strong>{s.kk}</strong>
                <small>{s.mandatory && <span className="gm-tile-tag">Міндетті</span>}{topicCount(s.id)} тақырып{done ? ` · ${done} сабақ ✓` : ''}</small>
              </span>
              <ChevronRight className="gm-tile-go" size={20} aria-hidden="true" />
            </button>
          );
        })}
      </div>
      <TelegramPromo />
    </div>
  );
}

function Course({ subjectId, onBack }: { subjectId: string; onBack: () => void }) {
  const meta = subjectMeta(subjectId)!;
  const spec = specOf(subjectId);
  const accent = SUBJECT_COLORS[meta.color];
  const decor = DECOR[subjectId] ?? ['⭐'];
  const [content, setContent] = useState<SubjectContent | null>(null);
  const [questions, setQuestions] = useState<SubjectQuestion[] | null>(null);
  // A topic picked on the knowledge map opens straight away (read once, then forgotten).
  const [openTopic, setOpenTopic] = useState<string | null>(() => takeOpenTopic(subjectId));
  const [run, setRun] = useState<Run | null>(null);
  const [version, setVersion] = useState(0);
  const [mode, setMode] = useState<StudyMode | null>(readStudyMode);
  const [picking, setPicking] = useState(() => readStudyMode() === null);
  const [konspekt, setKonspekt] = useState<Record<string, KonspektTopic>>({});
  const { rewardSubjectLesson, rewardSubjectTest } = useApp();
  const shown: StudyMode = mode ?? 'mix';
  const pick = (m: StudyMode) => { saveStudyMode(m); setMode(m); setPicking(false); };

  useEffect(() => {
    let alive = true;
    loadSubjectContent(subjectId).then((c) => alive && setContent(c));
    loadSubjectKonspekt(subjectId).then((k) => alive && setKonspekt(k)).catch(() => {});
    loadSubjectQuestions(subjectId).then((q) => alive && setQuestions(q)).catch(() => alive && setQuestions([]));
    window.scrollTo({ top: 0 });
    return () => { alive = false; };
  }, [subjectId]);

  const scores = useMemo(() => blockScores(subjectId), [subjectId, version]); // eslint-disable-line react-hooks/exhaustive-deps
  const done = useMemo(() => doneBlocks(subjectId), [subjectId, version]); // eslint-disable-line react-hooks/exhaustive-deps
  const allBlocks = content ? Object.values(content.topics).flatMap((t) => t.blocks) : [];
  const topics = spec?.sections.flatMap((s) => s.topics) ?? [];
  const topicName = (id: string) => clean(topics.find((t) => t.id === id)?.officialName ?? '');
  const blocksOf = (id: string) => content?.topics[id]?.blocks ?? [];
  const isTopicDone = (id: string) => { const b = blocksOf(id); return b.length > 0 && b.every((x) => done.has(x.id)); };
  const nextTopic = topics.find((t) => blocksOf(t.id).length > 0 && !isTopicDone(t.id))?.id;
  const pct = allBlocks.length ? Math.round((done.size / allBlocks.length) * 100) : 0;

  const { pro } = usePro();
  const [gate, setGate] = useState<string | null>(null);
  const startTest = (title: string, pool: SubjectQuestion[], count: number, id: string) => {
    if (!pool.length) return;
    if (!pro && !takeDaily('topic-tests', FREE_LIMITS.topicTestsPerDay)) {
      setGate(`Тегін тарифте күніне ${FREE_LIMITS.topicTestsPerDay} тест. Сабақтар мен видеолар шектеусіз. Pro-да тесттер де шексіз.`);
      return;
    }
    setRun({ ...testBlock(id, title, pool, count), mode: 'test' });
  };

  let n = 0; // running index along the whole road, so the wave continues across sections
  return (
    <div className="ln-page gm" style={{ '--a': accent, '--ln-accent': accent } as React.CSSProperties}>
      <header className="gm-hero">
        <button type="button" className="gm-chip-btn" onClick={onBack}><ArrowLeft size={18} aria-hidden="true" />Пәндер</button>
        <div className="gm-hero-main">
          <span className="gm-orb gm-orb--big" aria-hidden="true">{meta.emoji}</span>
          <div className="gm-hero-title">
            <span className="ln-kicker">{meta.mandatory ? 'Міндетті пән' : 'Бейіндік пән'}</span>
            <h1>{meta.kk}</h1>
          </div>
          <div className="gm-ring" style={{ '--p': pct / 100 } as React.CSSProperties} aria-label={`${pct}% өтілді`}><strong>{pct}%</strong></div>
        </div>
        <div className="gm-stats">
          <span><b>{topics.length}</b> тақырып</span>
          <span><b>{done.size}/{allBlocks.length}</b> сабақ</span>
          <span><b>{questions ? questions.length : '…'}</b> сұрақ</span>
        </div>
        <button type="button" className="gm-mode-chip" onClick={() => setPicking(true)}>
          <Layers size={16} aria-hidden="true" />{MODE_LABEL[shown]}<small>· ауыстыру</small>
        </button>
        <div className="gm-hero-actions">
          {nextTopic && (
            <button type="button" className="gm-btn" onClick={() => setOpenTopic(nextTopic)}>
              <PlayCircle size={20} aria-hidden="true" /><span>Жалғастыру<small>{topicName(nextTopic)}</small></span>
            </button>
          )}
          <button type="button" className="gm-btn gm-btn--glass" disabled={!questions?.length}
            onClick={() => startTest(`${meta.kk}: жалпы тест`, questions ?? [], 20, `test-${subjectId}`)}>
            <ClipboardList size={18} aria-hidden="true" /><span>Жалпы тест<small>20 сұрақ{!pro ? ` · бүгін ${dailyLeft('topic-tests', FREE_LIMITS.topicTestsPerDay)} тегін` : ''}</small></span>
          </button>
        </div>
      </header>

      {shown === 'notes' ? (
        <NotesBook
          sections={(spec?.sections ?? []).map((sec) => ({
            id: sec.id,
            name: clean(sec.officialName),
            topics: sec.topics.map((t) => ({ id: t.id, name: clean(t.officialName) })),
            testCount: questions?.filter((q) => sec.topics.some((t) => t.id === q.topicId)).length ?? 0,
          }))}
          hasNotes={(id) => !!konspekt[id] || blocksOf(id).some((b) => b.steps.some((st) => st.kind === 'card'))}
          onOpen={setOpenTopic}
          onSectionTest={(si) => {
            const sec = spec!.sections[si];
            startTest(clean(sec.officialName), questions?.filter((q) => sec.topics.some((t) => t.id === q.topicId)) ?? [], 10, `test-${sec.id}`);
          }}
        />
      ) : (
      <div className="gm-world">
        {spec?.sections.map((sec, si) => {
          const pool = questions?.filter((q) => sec.topics.some((t) => t.id === q.topicId)) ?? [];
          const items = sec.topics.length + 1; // topics + the section chest
          const ROW = 128;
          const xs = Array.from({ length: items }, () => 50 + 24 * Math.sin(n++ * 0.85));
          const ys = xs.map((_, i) => 100 + i * ROW);
          const height = ys[ys.length - 1] + 84;
          const road = xs.map((x, i) => (i === 0 ? `M ${x} ${ys[0]}` : `C ${xs[i - 1]} ${ys[i - 1] + ROW / 2} ${x} ${ys[i] - ROW / 2} ${x} ${ys[i]}`)).join(' ');
          const secDone = sec.topics.filter((t) => isTopicDone(t.id)).length;
          return (
            <section key={sec.id} className="gm-section" aria-label={clean(sec.officialName)}>
              <div className="gm-sign">
                <span className="gm-sign-no">{si + 1}</span>
                <div><small>{si + 1}-бөлім · {secDone}/{sec.topics.length}</small><strong>{clean(sec.officialName)}</strong></div>
              </div>
              <div className="gm-track" style={{ height }}>
                <svg className="gm-road" viewBox={`0 0 100 ${height}`} preserveAspectRatio="none" aria-hidden="true">
                  <path d={road} className="gm-road-base" vectorEffect="non-scaling-stroke" />
                  <path d={road} className="gm-road-line" vectorEffect="non-scaling-stroke" />
                </svg>
                <ol className="gm-nodes">
                  {sec.topics.map((t, i) => {
                    const blocks = blocksOf(t.id);
                    const passed = blocks.filter((b) => done.has(b.id));
                    const state = !blocks.length ? 'soon' : isTopicDone(t.id) ? 'done' : t.id === nextTopic ? 'next' : passed.length ? 'started' : 'todo';
                    const avg = passed.length ? passed.reduce((s, b) => s + (scores.get(b.id) ?? 0), 0) / passed.length : 0;
                    const stars = state === 'done' ? starsOf(avg) : 0;
                    return (
                      <li key={t.id} className="gm-node" data-state={state} style={{ left: `${xs[i]}%`, top: ys[i] }}>
                        {state === 'next' && <span className="gm-flag">Осыдан баста!</span>}
                        {state === 'done' && (
                          <span className="gm-stars" aria-label={`${stars} жұлдыз`}>
                            {[1, 2, 3].map((k) => <Star key={k} size={14} aria-hidden="true" fill={k <= stars ? 'currentColor' : 'none'} data-on={k <= stars || undefined} />)}
                          </span>
                        )}
                        <button type="button" className="gm-node-btn" onClick={() => setOpenTopic(t.id)}
                          aria-label={`${clean(t.officialName)}: ${blocks.length ? `${passed.length}/${blocks.length} сабақ` : 'дайындалуда'}`}>
                          {state === 'done' ? <Check size={30} strokeWidth={3.5} aria-hidden="true" />
                            : state === 'soon' ? <BookOpen size={24} aria-hidden="true" />
                            : <span className="gm-node-no">{i + 1}</span>}
                          {state === 'started' && <i className="gm-node-arc" style={{ '--p': passed.length / blocks.length } as React.CSSProperties} />}
                        </button>
                        <span className="gm-node-name">{clean(t.officialName)}</span>
                        {i % 2 === 0 && <span className="gm-decor" data-side={xs[i] > 50 ? 'l' : 'r'} aria-hidden="true">{decor[(si * 3 + i) % decor.length]}</span>}
                      </li>
                    );
                  })}
                  <li className="gm-node gm-node--chest" data-state={pool.length ? 'todo' : 'soon'} style={{ left: `${xs[items - 1]}%`, top: ys[items - 1] }}>
                    <button type="button" className="gm-node-btn" disabled={!pool.length}
                      onClick={() => startTest(clean(sec.officialName), pool, 10, `test-${sec.id}`)} aria-label={`${si + 1}-бөлім тесті, 10 сұрақ`}>
                      <span aria-hidden="true">🎁</span>
                    </button>
                    <span className="gm-node-name">Бөлім тесті · 10 сұрақ</span>
                  </li>
                </ol>
              </div>
            </section>
          );
        })}
        {content?.textbookListUrl && (
          <a className="gm-books" href={content.textbookListUrl} target="_blank" rel="noreferrer">
            <BookOpen size={18} aria-hidden="true" /><span>Сабақтар ҰТО ұсынған оқулықтар бойынша<small>Ресми тізім (PDF) ↗</small></span>
          </a>
        )}
      </div>
      )}

      {openTopic && !run && (
        <TopicSheet
          name={topicName(openTopic)}
          mode={shown}
          konspekt={konspekt[openTopic]}
          onRead={() => markTopicRead(openTopic)}
          topic={content?.topics[openTopic]}
          done={done}
          questions={questions?.filter((q) => q.topicId === openTopic) ?? []}
          onLesson={(b) => setRun({ block: b, mode: 'lesson', save: b.id, topicId: openTopic })}
          onTest={(qs) => startTest(`Тест: ${topicName(openTopic)}`, qs, 10, `test-${openTopic}`)}
          onClose={() => setOpenTopic(null)}
        />
      )}
      {gate && <ProGate reason={gate} onClose={() => setGate(null)} />}
      {picking && <ModePicker current={mode} subject={meta.kk} onPick={pick} onClose={() => (mode ? setPicking(false) : pick('mix'))} />}
      {run && (
        <LessonPlayer block={run.block} mode={run.mode} videos={run.topicId ? content?.topics[run.topicId]?.videos : undefined}
          onDone={(score) => {
            if (run.save) { saveBlock(subjectId, run.save, score); rewardSubjectLesson(subjectId, rewardId(run.save)); }
            if (run.mode === 'test') {
              const total = run.block.steps.length;
              rewardSubjectTest(subjectId, rewardId(run.block.id), Math.round((score / 100) * total), total);
            }
          }}
          onAnswer={run.topics ? (step, ok) => recordTopicAnswers([{ topicId: run.topics![step], ok }]) : undefined}
          onClose={() => { setRun(null); setVersion((v) => v + 1); }} />
      )}
    </div>
  );
}

/**
 * One topic as a clear route. The steps follow the student's study mode:
 * «Конспект + Duolingo» reads the notes first, then lessons and the test; «Duolingo» skips the notes;
 * «Конспект» opens straight on the notes, with the test after them.
 */
function TopicSheet({ name, mode, konspekt, onRead, topic, done, questions, onLesson, onTest, onClose }: {
  name: string;
  mode: StudyMode;
  konspekt?: KonspektTopic;
  onRead: () => void;
  topic: SubjectContent['topics'][string] | undefined;
  done: Set<string>;
  questions: SubjectQuestion[];
  onLesson: (b: LessonBlock) => void;
  onTest: (qs: SubjectQuestion[]) => void;
  onClose: () => void;
}) {
  const [view, setView] = useState<'route' | 'notes' | 'video'>(mode === 'notes' ? 'notes' : 'route');
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { window.removeEventListener('keydown', onKey); document.body.style.overflow = overflow; };
  }, [onClose]);
  useEffect(() => { if (view === 'notes') onRead(); }, [view]); // eslint-disable-line react-hooks/exhaustive-deps
  const blocks = topic?.blocks ?? [];
  const videos = topic?.videos ?? [];
  const passed = blocks.filter((b) => done.has(b.id)).length;
  const next = blocks.find((b) => !done.has(b.id)) ?? blocks[0];
  const cards = blocks.flatMap((b) => b.steps.flatMap((s) => (s.kind === 'card' ? [{ block: b.title, ...s }] : [])));
  const hasNotes = !!konspekt || cards.length > 0;
  const testCount = Math.min(10, questions.length);
  const sources = view === 'notes' && konspekt ? konspekt.sources : topic?.sources;

  const notesStep = (n: number) => (
    <li key="notes" data-off={!hasNotes || undefined}>
      <span className="gm-route-dot"><FileText size={18} aria-hidden="true" /></span>
      <button type="button" className="gm-route-card" disabled={!hasNotes} onClick={() => setView('notes')}>
        <strong>{n}. Конспект</strong>
        <small>{konspekt ? 'Толық теория: анықтамалар, даталар, формулалар, мысалдар' : cards.length ? 'Сабақтардағы теория бір бетте' : 'Конспект дайындалуда'}</small>
        <ChevronRight size={18} aria-hidden="true" />
      </button>
    </li>
  );
  const videoStep = (n: number) => (
    <li key="video" data-off={!videos.length || undefined}>
      <span className="gm-route-dot"><Video size={18} aria-hidden="true" /></span>
      <button type="button" className="gm-route-card" disabled={!videos.length} onClick={() => setView('video')}>
        <strong>{n}. Видео қара</strong>
        <small>{videos.length ? `Тақырыпты мұғалім түсіндіреді · ${videos.length} видео` : 'Бұл тақырыпқа видео әлі жоқ'}</small>
        <ChevronRight size={18} aria-hidden="true" />
      </button>
    </li>
  );
  const lessonsStep = (n: number) => (
    <li key="lessons" data-off={!blocks.length || undefined}>
      <span className="gm-route-dot"><PlayCircle size={18} aria-hidden="true" /></span>
      <div className="gm-route-card gm-route-card--open">
        <strong>{n}. Минуттық сабақтар</strong>
        <small>{blocks.length ? 'Қысқа түсіндіру + тапсырма. Қате кетсе, ИИ қарапайым түсіндіреді.' : 'Сабақтар дайындалуда'}</small>
        {blocks.length > 0 && (
          <div className="gm-lessons">
            {blocks.map((b, i) => (
              <button key={b.id} type="button" className="gm-lesson" data-done={done.has(b.id) || undefined} data-next={b === next || undefined} onClick={() => onLesson(b)}>
                <span className="gm-lesson-dot">{done.has(b.id) ? <Check size={16} strokeWidth={3} aria-hidden="true" /> : i + 1}</span>
                <span className="gm-lesson-text"><strong>{b.title}</strong><small>{b.goal}</small></span>
                <span className="gm-lesson-go">{done.has(b.id) ? 'Қайталау' : b === next ? 'Бастау' : '~1 мин'}</span>
              </button>
            ))}
          </div>
        )}
      </div>
    </li>
  );
  const testStep = (n: number) => (
    <li key="test" data-off={!questions.length || undefined}>
      <span className="gm-route-dot">{questions.length ? <ClipboardList size={18} aria-hidden="true" /> : <Lock size={16} aria-hidden="true" />}</span>
      <button type="button" className="gm-route-card" disabled={!questions.length} onClick={() => onTest(questions)}>
        <strong>{n}. Тақырып тесті</strong>
        <small>{questions.length ? `${testCount} сұрақ · ҰБТ форматында` : 'Сұрақтар дайындалуда'}</small>
        <ChevronRight size={18} aria-hidden="true" />
      </button>
    </li>
  );
  const route = mode === 'duo' ? [videoStep, lessonsStep, testStep] : mode === 'notes' ? [notesStep, videoStep, testStep] : [notesStep, videoStep, lessonsStep, testStep];

  return (
    <div className="gm-sheet-wrap" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="gm-sheet" role="dialog" aria-modal="true" aria-label={name}>
        <span className="gm-grab" aria-hidden="true" />
        <div className="gm-sheet-head">
          {view !== 'route' && <button type="button" className="ln-x" onClick={() => setView('route')} aria-label="Артқа"><ArrowLeft /></button>}
          <div>
            <span className="ln-kicker">{view === 'notes' ? 'Конспект' : view === 'video' ? 'Видеосабақ' : blocks.length && mode !== 'notes' ? `${passed}/${blocks.length} сабақ өтілді` : 'Тақырып'}</span>
            <h2>{name}</h2>
          </div>
          <button type="button" className="ln-x" onClick={onClose} aria-label="Жабу"><X /></button>
        </div>

        {view === 'route' && <ol className="gm-route">{route.map((step, i) => step(i + 1))}</ol>}

        {view === 'route' && mode !== 'duo' && hasNotes && (
          <button type="button" className="gm-btn gm-btn--wide" onClick={() => setView('notes')}>
            <FileText size={20} aria-hidden="true" />{mode === 'mix' ? 'Конспектті оқып баста' : 'Конспектті оқу'}
          </button>
        )}
        {view === 'route' && next && (mode === 'duo' || (mode === 'mix' && !hasNotes)) && (
          <button type="button" className="gm-btn gm-btn--wide" onClick={() => onLesson(next)}>
            <PlayCircle size={20} aria-hidden="true" />{done.has(next.id) ? 'Қайталау' : passed ? 'Жалғастыру' : 'Сабақты бастау'}
          </button>
        )}

        {view === 'video' && <div className="gm-sheet-videos">{videos.map((v, i) => <VideoCard key={v.youtubeId} video={v} autoPlay={i === 0} />)}</div>}

        {view === 'notes' && (
          <article className="gm-notes">
            {konspekt ? <KonspektView topic={konspekt} /> : cards.length ? cards.map((c, i) => (
              <section key={i}>
                {(i === 0 || cards[i - 1].block !== c.block) && <span className="ln-kicker">{c.block}</span>}
                {c.title && <h3>{c.title}</h3>}
                <p>{c.text}</p>
                {c.visual && <Visual visual={c.visual} />}
              </section>
            )) : (
              <div className="sm-empty">
                <strong>Конспект дайындалуда</strong>
                <p>Бұл тақырыптың толық конспекті жақында қосылады. Әзірге видео мен тестті қолдан.</p>
              </div>
            )}
            {mode !== 'notes' && next && (
              <button type="button" className="gm-btn gm-btn--wide" onClick={() => onLesson(next)}><PlayCircle size={20} aria-hidden="true" />Енді тапсырмамен бекіт</button>
            )}
            {(mode === 'notes' || !next) && questions.length > 0 && (
              <button type="button" className="gm-btn gm-btn--wide" onClick={() => onTest(questions)}><ClipboardList size={20} aria-hidden="true" />Тақырып тесті · {testCount} сұрақ</button>
            )}
          </article>
        )}

        {!!sources?.length && view !== 'video' && <p className="ln-sources">Дереккөз: {sources.join('; ')}</p>}
      </div>
    </div>
  );
}
