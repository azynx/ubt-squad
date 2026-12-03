import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft, BookOpen, Check, ChevronRight, ClipboardList,
  Flame, GraduationCap, PlayCircle, Search, Star, X,
} from 'lucide-react';
import { ST_SUBJECT_KEY } from '../stCurator/StCuratorMain';
import { useApp } from '../../context/AppContext';
import { OFFICIAL_SPECIFICATIONS } from '../../curriculum/specifications';
import {
  SUBJECTS,
  loadSubjectContent,
  loadSubjectGrades,
  loadSubjectKonspekt,
  loadSubjectQuestions,
  subjectMeta,
  type SubjectMeta,
} from '../../data/subjects/registry';
import type {
  KonspektTopic,
  LessonBlock,
  LessonStep,
  SubjectContent,
  SubjectQuestion,
  TextbookGradePack,
  TextbookLesson,
} from '../../data/subjects/types';
import { exportChapterPdf } from './pdfExport';
import {
  CourseSyllabus, MODE_TABS, TextbookGradeSyllabus, estimateMinutes,
  markTopicRead, readStudyMode, readTopics, saveStudyMode, toggleTopicRead, type StudyMode,
} from './StudyMode';
import { TopicWorkspace } from './TopicWorkspace';
import { LessonPlayer } from './LessonPlayer';
import { blockScores, bookmarkedTopics, doneBlocks, recordTopicAnswers, saveBlock, toggleBookmark } from './progress';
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
const rewardId = (id: string) => id.replace(/[^A-Za-z0-9_@.:-]/g, '_').slice(0, 160);

function shuffle<T>(xs: readonly T[]): T[] {
  const a = [...xs];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function testBlock(id: string, title: string, qs: SubjectQuestion[], count: number): { block: LessonBlock; topics: string[] } {
  const picked = shuffle(qs).slice(0, count);
  const steps: LessonStep[] = picked.map((q) =>
    Array.isArray(q.answer)
      ? { kind: 'multi' as const, prompt: q.text, options: q.options, answers: q.answer, explain: q.explanation }
      : { kind: 'choice' as const, prompt: q.text, options: q.options, answer: q.answer, explain: q.explanation },
  );
  return {
    block: { id, title, goal: '', steps },
    topics: picked.map((q) => q.topicId),
  };
}

type Run = { block: LessonBlock; mode: 'lesson' | 'test'; save?: string; topicId?: string; topics?: string[] };

export function SubjectsFolder({ onBack }: { onBack: () => void }) {
  const { setActiveTab } = useApp();
  const [subjectId, setSubjectId] = useState<string | null>(() => {
    try {
      const id = sessionStorage.getItem(OPEN_SUBJECT_KEY);
      sessionStorage.removeItem(OPEN_SUBJECT_KEY);
      return id && subjectMeta(id) ? id : null;
    } catch { return null; }
  });
  const [filter, setFilter] = useState<'all' | 'mandatory' | 'profile'>('all');
  const [query, setQuery] = useState('');
  const readSet = useMemo(() => readTopics(), [subjectId]);

  if (subjectId) return <Course subjectId={subjectId} onBack={() => setSubjectId(null)} />;

  const q = query.trim().toLowerCase();
  const list = SUBJECTS.filter((s) => {
    if (filter === 'mandatory' && !s.mandatory) return false;
    if (filter === 'profile' && s.mandatory) return false;
    if (q && !s.kk.toLowerCase().includes(q) && !s.ru.toLowerCase().includes(q)) return false;
    return true;
  });

  return (
    <div className="ln-page gm-list-page">
      <button type="button" className="gm-chip-btn" onClick={onBack}><ArrowLeft size={18} aria-hidden="true" />Папкалар</button>
      <header className="gm-list-head">
        <span className="ln-kicker">ҰБТ SQUAD · 5–11 сынып мектеп бағдарламасы · Толық оқулық курстары</span>
        <h1>Пәндер академиясы</h1>
        <p>Ресми мектеп оқулықтары бойынша 5–11 сынып конспектілері, 01–N ҰБТ факт-кестелері, тренажерлер және PDF-кітаптар.</p>
        <div className="gm-list-controls">
          <div className="gm-seg" role="group" aria-label="Пән түрі">
            {([['all', 'Барлығы (16)'], ['mandatory', 'Міндетті (3)'], ['profile', 'Бейіндік (13)']] as const).map(([id, label]) => (
              <button key={id} type="button" aria-pressed={filter === id} onClick={() => setFilter(id)}>{label}</button>
            ))}
          </div>
          <button
            type="button"
            className="gm-chip-btn"
            style={{ background: 'linear-gradient(135deg, #ffe074, #e5a832)', color: '#161108', fontWeight: 900, border: 'none' }}
            onClick={() => {
              try { sessionStorage.removeItem(ST_SUBJECT_KEY); } catch {}
              setActiveTab('st_curator');
            }}
          >
            <Flame size={16} aria-hidden="true" />
            СТ Тапсыру · Куратор Али
          </button>
          <label className="gm-head-search">
            <Search size={16} aria-hidden="true" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Пәнді іздеу..."
              aria-label="Пәнді іздеу"
            />
            {query && (
              <button type="button" onClick={() => setQuery('')} aria-label="Тазалау"><X size={14} /></button>
            )}
          </label>
        </div>
      </header>
      <div className="gm-tiles">
        {list.map((s, i) => {
          const done = doneBlocks(s.id).size;
          const total = s.textbookLessonCount ?? topicCount(s.id);
          const readCount = specOf(s.id)?.sections.flatMap((sec) => sec.topics).filter((t) => readSet.has(t.id)).length ?? 0;
          const pct = total ? Math.min(100, Math.round((readCount / total) * 100)) : 0;
          return (
            <button key={s.id} type="button" className="gm-tile" style={{ '--a': SUBJECT_COLORS[s.color], '--i': i } as React.CSSProperties} onClick={() => setSubjectId(s.id)}>
              <span className="gm-orb" aria-hidden="true">{s.emoji}</span>
              <span className="gm-tile-text">
                <strong>{s.kk}</strong>
                <small>
                  {s.mandatory && <span className="gm-tile-tag">Міндетті</span>}
                  {s.gradeSpan ? `${s.gradeSpan} · ` : ''}
                  {s.textbookLessonCount ? `${s.textbookLessonCount} параграф` : `${total} тақырып`}
                  {readCount ? ` · ${readCount} оқылды` : ''}
                  {done ? ` · ${done} сабақ ✓` : ''}
                </small>
                <span className="gm-tile-bar" aria-hidden="true"><i style={{ width: `${pct}%` }} /></span>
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
  const [konspekt, setKonspekt] = useState<Record<string, KonspektTopic>>({});
  const [gradePacks, setGradePacks] = useState<TextbookGradePack[]>([]);
  const [curriculumView, setCurriculumView] = useState<'grades' | 'spec'>('grades');
  const [openTopic, setOpenTopic] = useState<string | null>(() => takeOpenTopic(subjectId));
  const [openLessonId, setOpenLessonId] = useState<string | null>(null);
  const [run, setRun] = useState<Run | null>(null);
  const [version, setVersion] = useState(0);
  const [mode, setMode] = useState<StudyMode>(readStudyMode);
  const { rewardSubjectLesson, rewardSubjectTest } = useApp();

  const pickMode = (m: StudyMode) => { saveStudyMode(m); setMode(m); };

  useEffect(() => {
    let alive = true;
    loadSubjectContent(subjectId).then((c) => alive && setContent(c));
    loadSubjectKonspekt(subjectId).then((k) => alive && setKonspekt(k)).catch(() => {});
    loadSubjectGrades(subjectId).then((g) => {
      if (!alive) return;
      setGradePacks(g);
      setCurriculumView(g.length > 0 ? 'grades' : 'spec');
    }).catch(() => {});
    loadSubjectQuestions(subjectId).then((q) => alive && setQuestions(q)).catch(() => alive && setQuestions([]));
    window.scrollTo({ top: 0 });
    return () => { alive = false; };
  }, [subjectId]);

  const scores = useMemo(() => blockScores(subjectId), [subjectId, version]); // eslint-disable-line react-hooks/exhaustive-deps
  const done = useMemo(() => doneBlocks(subjectId), [subjectId, version]); // eslint-disable-line react-hooks/exhaustive-deps
  const readSet = useMemo(() => readTopics(), [subjectId, version]); // eslint-disable-line react-hooks/exhaustive-deps
  const bookmarks = useMemo(() => bookmarkedTopics(), [subjectId, version]); // eslint-disable-line react-hooks/exhaustive-deps

  const allBlocks = content ? Object.values(content.topics).flatMap((t) => t.blocks) : [];
  const flatTopics = useMemo(
    () => (spec?.sections ?? []).flatMap((sec) => sec.topics.map((t) => ({ id: t.id, name: clean(t.officialName), sectionName: clean(sec.officialName) }))),
    [spec],
  );
  const topicById = useMemo(() => new Map(flatTopics.map((t, i) => [t.id, { ...t, index: i }])), [flatTopics]);

  const flatLessons = useMemo(
    () => gradePacks.flatMap((gp) => gp.chapters.flatMap((ch) => ch.lessons)),
    [gradePacks],
  );
  const lessonIndexById = useMemo(
    () => new Map(flatLessons.map((l, i) => [l.id, { lesson: l, index: i }])),
    [flatLessons],
  );

  const blocksOf = (id: string) => content?.topics[id]?.blocks ?? [];
  const isTopicDone = (id: string) => {
    const b = blocksOf(id);
    return b.length > 0 ? b.every((x) => done.has(x.id)) : readSet.has(id);
  };
  const nextTopic = flatTopics.find((t) => !isTopicDone(t.id) && (!!konspekt[t.id] || blocksOf(t.id).length > 0))?.id ?? flatTopics[0]?.id;
  const nextLesson = flatLessons.find((l) => !readSet.has(l.id)) ?? flatLessons[0];

  const hasGrades = gradePacks.length > 0;
  const readLessonCount = flatLessons.filter((l) => readSet.has(l.id)).length;
  const readTopicCount = flatTopics.filter((t) => readSet.has(t.id)).length;
  const pct = hasGrades && curriculumView === 'grades' && flatLessons.length
    ? Math.round((readLessonCount / flatLessons.length) * 100)
    : (allBlocks.length + flatTopics.length)
      ? Math.round(((done.size + readTopicCount) / (allBlocks.length + flatTopics.length)) * 100)
      : 0;

  const { pro } = usePro();
  const [gate, setGate] = useState<string | null>(null);
  const startTest = (title: string, pool: SubjectQuestion[], count: number, id: string) => {
    if (!pool.length) return;
    if (!pro && !takeDaily('topic-tests', FREE_LIMITS.topicTestsPerDay)) {
      setGate(`Тегін тарифте күніне ${FREE_LIMITS.topicTestsPerDay} тест. Сабақтар, конспектілер мен видеолар шектеусіз. Pro-да тесттер де шексіз.`);
      return;
    }
    setRun({ ...testBlock(id, title, pool, count), mode: 'test' });
  };

  const questionsByTopic = useMemo(() => {
    const map = new Map<string, SubjectQuestion[]>();
    for (const q of questions ?? []) {
      const list = map.get(q.topicId);
      if (list) list.push(q);
      else map.set(q.topicId, [q]);
    }
    return map;
  }, [questions]);

  const questionsForLesson = (lesson: TextbookLesson): SubjectQuestion[] => {
    const base = [
      ...(questionsByTopic.get(lesson.officialTopicId) ?? []),
      ...(lesson.secondaryTopicIds ?? []).flatMap((id) => questionsByTopic.get(id) ?? []),
    ];
    if (!lesson.questionKeywords?.length) return base;
    const kws = lesson.questionKeywords.map((k) => k.toLowerCase());
    const matched = base.filter((q) => {
      const hay = `${q.text} ${q.explanation}`.toLowerCase();
      return kws.some((k) => hay.includes(k));
    });
    return matched.length >= 6 ? matched : base;
  };

  const syllabusSections = useMemo(
    () =>
      (spec?.sections ?? []).map((sec) => ({
        id: sec.id,
        name: clean(sec.officialName),
        testCount: questions?.filter((q) => sec.topics.some((t) => t.id === q.topicId)).length ?? 0,
        topics: sec.topics.map((t) => {
          const blocks = blocksOf(t.id);
          const kp = konspekt[t.id];
          const searchParts = kp
            ? [
                ...kp.sections.map((s) => s.heading),
                ...kp.sections.flatMap((s) => (s.terms ?? []).map(([term]) => term)),
              ]
            : [];
          return {
            id: t.id,
            name: clean(t.officialName),
            hasKonspekt: !!kp || blocks.some((b) => b.steps.some((st) => st.kind === 'card')),
            blockCount: blocks.length,
            doneBlockCount: blocks.filter((b) => done.has(b.id)).length,
            questionCount: questionsByTopic.get(t.id)?.length ?? 0,
            videoCount: content?.topics[t.id]?.videos?.length ?? 0,
            minutes: estimateMinutes(kp, blocks.length),
            searchIndex: searchParts.join(' ').toLowerCase(),
          };
        }),
      })),
    [spec, questions, questionsByTopic, konspekt, content, done], // eslint-disable-line react-hooks/exhaustive-deps
  );

  const activeMeta = openTopic ? topicById.get(openTopic) : undefined;
  const prevTopic = activeMeta && activeMeta.index > 0 ? flatTopics[activeMeta.index - 1] : undefined;
  const nextTopicItem = activeMeta && activeMeta.index + 1 < flatTopics.length ? flatTopics[activeMeta.index + 1] : undefined;

  const activeLessonEntry = openLessonId ? lessonIndexById.get(openLessonId) : undefined;
  const activeLesson = activeLessonEntry?.lesson;
  const prevLesson = activeLessonEntry && activeLessonEntry.index > 0 ? flatLessons[activeLessonEntry.index - 1] : undefined;
  const nextLessonItem = activeLessonEntry && activeLessonEntry.index + 1 < flatLessons.length ? flatLessons[activeLessonEntry.index + 1] : undefined;

  let n = 0; // running index along the Duolingo road
  return (
    <div className={`ln-page gm ${mode !== 'duo' ? 'gm--academy' : ''}`} style={{ '--a': accent, '--ln-accent': accent } as React.CSSProperties}>
      <header className="gm-hero">
        <div className="gm-hero-bar">
          <button type="button" className="gm-chip-btn" onClick={onBack}><ArrowLeft size={18} aria-hidden="true" />Пәндер</button>
          <div className="ac-mode-switch" role="tablist" aria-label="Оқу тәсілі">
            {MODE_TABS.map((t) => {
              const Icon = t.icon;
              return (
                <button
                  key={t.id}
                  type="button"
                  role="tab"
                  aria-selected={mode === t.id}
                  className="ac-mode-tab"
                  onClick={() => pickMode(t.id)}
                >
                  <Icon size={15} aria-hidden="true" />
                  <span>{t.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="gm-hero-main">
          <span className="gm-orb gm-orb--big" aria-hidden="true">{meta.emoji}</span>
          <div className="gm-hero-title">
            <span className="ln-kicker">{meta.mandatory ? 'Міндетті пән' : 'Бейіндік пән'} · {meta.gradeSpan || 'ҰБТ 2026'}</span>
            <h1>{meta.kk}</h1>
          </div>
          <div className="gm-ring" style={{ '--p': pct / 100 } as React.CSSProperties} aria-label={`${pct}% өтілді`}><strong>{pct}%</strong></div>
        </div>

        <div className="gm-stats">
          {hasGrades ? (
            <span><b>{readLessonCount}/{flatLessons.length}</b> оқулық §</span>
          ) : (
            <span><b>{readTopicCount}/{flatTopics.length}</b> конспект</span>
          )}
          <span><b>{done.size}/{allBlocks.length}</b> мини-сабақ</span>
          <span><b>{questions ? questions.length : '…'}</b> сұрақ</span>
        </div>

        <div className="gm-hero-actions">
          {hasGrades && curriculumView === 'grades' && nextLesson ? (
            <button type="button" className="gm-btn" onClick={() => setOpenLessonId(nextLesson.id)}>
              <PlayCircle size={20} aria-hidden="true" />
              <span>Оқулықты жалғастыру<small>{nextLesson.grade}-сынып · {nextLesson.paragraph}: {nextLesson.title}</small></span>
            </button>
          ) : nextTopic ? (
            <button type="button" className="gm-btn" onClick={() => setOpenTopic(nextTopic)}>
              <PlayCircle size={20} aria-hidden="true" />
              <span>Жалғастыру<small>{topicById.get(nextTopic)?.name}</small></span>
            </button>
          ) : null}
          <button
            type="button"
            className="gm-btn gm-btn--glass"
            disabled={!questions?.length}
            onClick={() => startTest(`${meta.kk}: жалпы тест`, questions ?? [], 20, `test-${subjectId}`)}
          >
            <ClipboardList size={18} aria-hidden="true" />
            <span>Жалпы тест<small>20 сұрақ{!pro ? ` · бүгін ${dailyLeft('topic-tests', FREE_LIMITS.topicTestsPerDay)} тегін` : ''}</small></span>
          </button>
        </div>
      </header>

      {mode !== 'duo' && hasGrades && (
        <div className="dp-view-switch" role="tablist" aria-label="Бағдарлама құрылымы">
          <button
            type="button"
            role="tab"
            aria-selected={curriculumView === 'grades'}
            onClick={() => setCurriculumView('grades')}
          >
            <GraduationCap size={16} aria-hidden="true" />
            <span>Мектеп оқулығы ({meta.gradeSpan || '5–11 сынып'} · {flatLessons.length} §)</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={curriculumView === 'spec'}
            onClick={() => setCurriculumView('spec')}
          >
            <ClipboardList size={16} aria-hidden="true" />
            <span>ҰБТ 2026 спецификациясы ({flatTopics.length} тақырып)</span>
          </button>
        </div>
      )}

      {mode !== 'duo' ? (
        <>
          {hasGrades && curriculumView === 'grades' ? (
            <TextbookGradeSyllabus
              gradePacks={gradePacks}
              readSet={readSet}
              doneBlocksSet={done}
              bookmarks={bookmarks}
              nextLessonId={nextLesson?.id}
              questionCountOf={(l) => questionsForLesson(l).length}
              onOpenLesson={(l) => setOpenLessonId(l.id)}
              onToggleBookmark={(id) => { toggleBookmark(id); setVersion((v) => v + 1); }}
              onDownloadChapterPdf={(ch) => exportChapterPdf(meta.kk, ch, questionsByTopic)}
              onChapterTest={(ch) => {
                const topicIds = new Set(ch.lessons.map((l) => l.officialTopicId));
                const pool = (questions ?? []).filter((q) => topicIds.has(q.topicId));
                startTest(`${ch.grade}-сынып · ${ch.title}`, pool, 15, `test-${ch.id}`);
              }}
            />
          ) : (
            <CourseSyllabus
              sections={syllabusSections}
              readSet={readSet}
              bookmarks={bookmarks}
              nextTopicId={nextTopic}
              mode={mode}
              onOpen={setOpenTopic}
              onToggleBookmark={(id) => { toggleBookmark(id); setVersion((v) => v + 1); }}
              onSectionTest={(si) => {
                const sec = spec!.sections[si];
                startTest(clean(sec.officialName), questions?.filter((q) => sec.topics.some((t) => t.id === q.topicId)) ?? [], 10, `test-${sec.id}`);
              }}
            />
          )}
          {content?.textbookListUrl && (
            <a className="gm-books" href={content.textbookListUrl} target="_blank" rel="noreferrer">
              <BookOpen size={18} aria-hidden="true" /><span>Сабақтар мен конспектілер ҰТО ұсынған ресми оқулықтар бойынша<small>Оқулықтар тізімі (PDF) ↗</small></span>
            </a>
          )}
        </>
      ) : (
        <div className="gm-world">
          {spec?.sections.map((sec, si) => {
            const pool = questions?.filter((q) => sec.topics.some((t) => t.id === q.topicId)) ?? [];
            const items = sec.topics.length + 1;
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
                      const hasContent = blocks.length > 0 || !!konspekt[t.id];
                      const state = !hasContent ? 'soon' : isTopicDone(t.id) ? 'done' : t.id === nextTopic ? 'next' : passed.length ? 'started' : 'todo';
                      const avg = passed.length ? passed.reduce((s, b) => s + (scores.get(b.id) ?? 0), 0) / passed.length : 0;
                      const stars = state === 'done' ? starsOf(avg || 95) : 0;
                      return (
                        <li key={t.id} className="gm-node" data-state={state} style={{ left: `${xs[i]}%`, top: ys[i] }}>
                          {state === 'next' && <span className="gm-flag">Осыдан баста!</span>}
                          {state === 'done' && (
                            <span className="gm-stars" aria-label={`${stars} жұлдыз`}>
                              {[1, 2, 3].map((k) => <Star key={k} size={14} aria-hidden="true" fill={k <= stars ? 'currentColor' : 'none'} data-on={k <= stars || undefined} />)}
                            </span>
                          )}
                          <button type="button" className="gm-node-btn" onClick={() => setOpenTopic(t.id)}
                            aria-label={`${clean(t.officialName)}: ${blocks.length ? `${passed.length}/${blocks.length} сабақ` : 'конспект'}`}>
                            {state === 'done' ? <Check size={30} strokeWidth={3.5} aria-hidden="true" />
                              : state === 'soon' ? <BookOpen size={24} aria-hidden="true" />
                              : <span className="gm-node-no">{i + 1}</span>}
                            {state === 'started' && <i className="gm-node-arc" style={{ '--p': passed.length / Math.max(1, blocks.length) } as React.CSSProperties} />}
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

      {openLessonId && activeLesson && !run && (
        <TopicWorkspace
          subjectId={subjectId}
          subjectName={meta.kk}
          sectionName={activeLesson.chapterTitle}
          gradeLabel={`${activeLesson.grade}-сынып${activeLesson.stream ? ` · ${activeLesson.stream}` : ''}`}
          paragraphLabel={activeLesson.paragraph}
          topicId={activeLesson.id}
          topicName={activeLesson.title}
          topicIndex={activeLessonEntry!.index}
          totalTopics={flatLessons.length}
          mode={mode}
          konspekt={{
            topicId: activeLesson.officialTopicId,
            keyTakeaways: activeLesson.keyTakeaways,
            factBank: activeLesson.factBank,
            sections: activeLesson.sections,
            examTips: activeLesson.examTips,
            sources: activeLesson.sources,
            updatedAt: activeLesson.updatedAt,
          }}
          topic={{
            blocks: [...activeLesson.blocks, ...(content?.topics[activeLesson.officialTopicId]?.blocks ?? []).slice(0, 2)],
            videos: content?.topics[activeLesson.officialTopicId]?.videos,
            sources: activeLesson.sources,
          }}
          done={done}
          scores={scores}
          isRead={readSet.has(activeLesson.id)}
          isBookmarked={bookmarks.has(activeLesson.id)}
          questions={questionsForLesson(activeLesson)}
          hasPrev={!!prevLesson}
          hasNext={!!nextLessonItem}
          prevName={prevLesson ? `${prevLesson.paragraph} ${prevLesson.title}` : undefined}
          nextName={nextLessonItem ? `${nextLessonItem.paragraph} ${nextLessonItem.title}` : undefined}
          onMarkRead={() => { markTopicRead(activeLesson.id); setVersion((v) => v + 1); }}
          onToggleRead={() => { toggleTopicRead(activeLesson.id); setVersion((v) => v + 1); }}
          onToggleBookmark={() => { toggleBookmark(activeLesson.id); setVersion((v) => v + 1); }}
          onLesson={(b) => setRun({ block: b, mode: 'lesson', save: b.id, topicId: activeLesson.officialTopicId })}
          onTest={(qs) => startTest(`Тест: ${activeLesson.title}`, qs, 15, `test-${activeLesson.id}`)}
          onPrev={() => prevLesson && setOpenLessonId(prevLesson.id)}
          onNext={() => nextLessonItem && setOpenLessonId(nextLessonItem.id)}
          onClose={() => setOpenLessonId(null)}
        />
      )}

      {openTopic && activeMeta && !openLessonId && !run && (
        <TopicWorkspace
          subjectId={subjectId}
          subjectName={meta.kk}
          sectionName={activeMeta.sectionName}
          topicId={openTopic}
          topicName={activeMeta.name}
          topicIndex={activeMeta.index}
          totalTopics={flatTopics.length}
          mode={mode}
          konspekt={konspekt[openTopic]}
          topic={content?.topics[openTopic]}
          done={done}
          scores={scores}
          isRead={readSet.has(openTopic)}
          isBookmarked={bookmarks.has(openTopic)}
          questions={questionsByTopic.get(openTopic) ?? []}
          hasPrev={!!prevTopic}
          hasNext={!!nextTopicItem}
          prevName={prevTopic?.name}
          nextName={nextTopicItem?.name}
          onMarkRead={() => { markTopicRead(openTopic); setVersion((v) => v + 1); }}
          onToggleRead={() => { toggleTopicRead(openTopic); setVersion((v) => v + 1); }}
          onToggleBookmark={() => { toggleBookmark(openTopic); setVersion((v) => v + 1); }}
          onLesson={(b) => setRun({ block: b, mode: 'lesson', save: b.id, topicId: openTopic })}
          onTest={(qs) => startTest(`Тест: ${activeMeta.name}`, qs, 10, `test-${openTopic}`)}
          onPrev={() => prevTopic && setOpenTopic(prevTopic.id)}
          onNext={() => nextTopicItem && setOpenTopic(nextTopicItem.id)}
          onClose={() => setOpenTopic(null)}
        />
      )}

      {gate && <ProGate reason={gate} onClose={() => setGate(null)} />}

      {run && (
        <LessonPlayer
          block={run.block}
          mode={run.mode}
          videos={run.topicId ? content?.topics[run.topicId]?.videos : undefined}
          konspekt={run.topicId ? konspekt[run.topicId] : undefined}
          onDone={(score) => {
            if (run.save) { saveBlock(subjectId, run.save, score); rewardSubjectLesson(subjectId, rewardId(run.save)); }
            if (run.mode === 'test') {
              const total = run.block.steps.length;
              rewardSubjectTest(subjectId, rewardId(run.block.id), Math.round((score / 100) * total), total);
            }
          }}
          onAnswer={run.topics ? (step, ok) => recordTopicAnswers([{ topicId: run.topics![step], ok }]) : undefined}
          onClose={() => { setRun(null); setVersion((v) => v + 1); }}
        />
      )}
    </div>
  );
}
