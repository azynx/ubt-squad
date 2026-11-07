import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, BookOpen, CheckCircle2, ClipboardList, GraduationCap, PlayCircle, Star, Video } from 'lucide-react';
import { OFFICIAL_SPECIFICATIONS } from '../../curriculum/specifications';
import { SUBJECTS, loadSubjectContent, loadSubjectQuestions, subjectMeta, type SubjectMeta } from '../../data/subjects/registry';
import type { LessonBlock, SubjectContent, SubjectQuestion, VideoLesson } from '../../data/subjects/types';
import type { QuestionBankItem } from '../../data/questionBank/types';
import { TrainerPlayer } from '../trainer/TrainerPlayer';
import { bestScore } from '../trainer/pools';
import { LessonPlayer } from './LessonPlayer';
import { doneBlocks, saveBlock } from './progress';
import '../trainer/trainer.css';
import './subjects.css';

const COLORS: Record<SubjectMeta['color'], string> = {
  lime: '#d7f74a', yellow: '#ffe14d', pink: '#ff7ac6', purple: '#b89cff', teal: '#5fe0cf',
  orange: '#ff8a3d', blue: '#7cb7ff', coral: '#ff5c6c', mint: '#5ee38f',
};
const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'] as const;
const specOf = (id: string) => OFFICIAL_SPECIFICATIONS.find((s) => s.subjectId === id);
const clean = (s: string) => s.replace(/\s+/g, ' ').trim();

function shuffle<T>(xs: readonly T[]): T[] {
  const a = [...xs];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Test questions in the trainer player's format. Multiple-answer items wait for their own player. */
function toPlayer(subjectId: string, qs: SubjectQuestion[], topicName: (id: string) => string): QuestionBankItem[] {
  return qs.filter((q) => !Array.isArray(q.answer)).map((q) => {
    const order = shuffle(q.options.map((_, i) => i));
    return {
      id: q.id, subjectId: subjectId as any, sectionId: '', topicId: q.topicId, topicName: topicName(q.topicId),
      questionText: q.text, options: order.map((i, n) => ({ id: LETTERS[n] as any, text: q.options[i] })),
      correctAnswer: LETTERS[order.indexOf(q.answer as number)] as any, explanation: q.explanation,
      difficulty: q.difficulty, sourceType: 'ai_generated', status: 'published', createdAt: '', usageCount: 0,
    };
  });
}

type View = { name: 'grid' } | { name: 'subject'; id: string } | { name: 'topic'; id: string; topicId: string };
type Run =
  | { kind: 'lesson'; block: LessonBlock }
  | { kind: 'test'; title: string; questions: QuestionBankItem[]; bestKey: string };

export function SubjectsMain() {
  const [view, setView] = useState<View>({ name: 'grid' });
  const [content, setContent] = useState<SubjectContent | null>(null);
  const [questions, setQuestions] = useState<SubjectQuestion[] | null>(null);
  const [run, setRun] = useState<Run | null>(null);
  const [filter, setFilter] = useState<'all' | 'mandatory' | 'profile'>('all');
  const [, refresh] = useState(0);

  const subjectId = view.name === 'grid' ? null : view.id;
  useEffect(() => {
    setContent(null); setQuestions(null);
    if (!subjectId) return;
    let alive = true;
    loadSubjectContent(subjectId).then((c) => alive && setContent(c));
    loadSubjectQuestions(subjectId).then((q) => alive && setQuestions(q)).catch(() => alive && setQuestions([]));
    return () => { alive = false; };
  }, [subjectId]);
  useEffect(() => { window.scrollTo({ top: 0 }); }, [view]);

  const meta = subjectId ? subjectMeta(subjectId)! : null;
  const spec = subjectId ? specOf(subjectId) : undefined;
  const topicName = (id: string) => clean(spec?.sections.flatMap((s) => s.topics).find((t) => t.id === id)?.officialName ?? '');
  const accent = meta ? COLORS[meta.color] : COLORS.lime;
  const done = useMemo(() => (subjectId ? doneBlocks(subjectId) : new Set<string>()), [subjectId, run]); // eslint-disable-line react-hooks/exhaustive-deps

  const startTest = (title: string, pool: SubjectQuestion[], count: number, bestKey: string) => {
    const qs = toPlayer(subjectId!, shuffle(pool).slice(0, count), topicName);
    if (qs.length) setRun({ kind: 'test', title, questions: qs, bestKey });
  };

  // ---------------------------------------------------------------- grid
  if (view.name === 'grid') {
    const list = SUBJECTS.filter((s) => filter === 'all' || (filter === 'mandatory' ? s.mandatory : !s.mandatory));
    return (
      <div className="tr-page sj-page">
        <section className="tr-sheet tr-hero sj-hero">
          <span className="tr-doodle tr-doodle--star" aria-hidden="true">✦</span>
          <div className="tr-hero-text">
            <span className="tr-kicker">ҰБТ спецификациясы 2026</span>
            <h1>Пәндер: әр тақырып <mark>блок-блокпен</mark></h1>
            <p>Ресми спецификациядағы тақырыптар, бір минуттық микро-сабақтар, видеосабақтар және әр тақырыпқа тест.</p>
          </div>
        </section>
        <div className="tr-chips" aria-label="Пән түрі">
          {([['all', 'Барлығы'], ['mandatory', 'Міндетті'], ['profile', 'Бейіндік']] as const).map(([id, label]) => (
            <button key={id} type="button" className="tr-chip-btn" aria-pressed={filter === id} onClick={() => setFilter(id)}>{label}</button>
          ))}
        </div>
        <div className="sj-grid">
          {list.map((s, i) => {
            const sp = specOf(s.id);
            const topics = sp?.sections.reduce((n, sec) => n + sec.topics.length, 0) ?? 0;
            const doneCount = doneBlocks(s.id).size;
            return (
              <button key={s.id} type="button" className="sj-subject" style={{ '--sj-accent': COLORS[s.color], animationDelay: `${i * 35}ms` } as React.CSSProperties}
                onClick={() => setView({ name: 'subject', id: s.id })}>
                <span className="sj-subject-emoji" aria-hidden="true">{s.emoji}</span>
                <strong>{s.kk}</strong>
                <span className="sj-subject-meta">{topics} тақырып{doneCount ? ` · ${doneCount} блок өтілді` : ''}</span>
                {s.mandatory && <small className="sj-badge">міндетті</small>}
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  // ---------------------------------------------------------------- subject + topic shared header
  const back = view.name === 'topic' ? () => setView({ name: 'subject', id: view.id }) : () => setView({ name: 'grid' });
  const allBlocks = content ? Object.values(content.topics).flatMap((t) => t.blocks) : [];

  const overlay = run?.kind === 'lesson' ? (
    <LessonPlayer block={run.block} accent={accent}
      onDone={(score) => saveBlock(subjectId!, run.block.id, score)}
      onClose={() => { setRun(null); refresh((n) => n + 1); }} />
  ) : run?.kind === 'test' ? (
    <TrainerPlayer title={run.title} mode="practice" questions={run.questions} bestKey={run.bestKey} xp={false}
      onClose={() => { setRun(null); refresh((n) => n + 1); }} />
  ) : null;

  if (view.name === 'subject') {
    return (
      <div className="tr-page sj-page" style={{ '--sj-accent': accent } as React.CSSProperties}>
        <button type="button" className="tr-btn sj-back" data-color="paper" onClick={back}><ArrowLeft size={18} aria-hidden="true" />Пәндер</button>
        <section className="tr-sheet sj-subject-head">
          <span className="sj-subject-emoji sj-subject-emoji--big" aria-hidden="true">{meta!.emoji}</span>
          <div>
            <span className="tr-kicker">{meta!.mandatory ? 'Міндетті пән' : 'Бейіндік пән'}</span>
            <h1>{meta!.kk}</h1>
            <div className="sj-stats">
              <span><BookOpen size={16} aria-hidden="true" />{spec?.sections.reduce((n, s) => n + s.topics.length, 0)} тақырып</span>
              <span><Star size={16} aria-hidden="true" />{done.size} / {allBlocks.length} блок</span>
              <span><ClipboardList size={16} aria-hidden="true" />{questions ? questions.length : '…'} сұрақ</span>
            </div>
          </div>
          <button type="button" className="tr-btn tr-btn--big" data-color="lime" disabled={!questions?.length}
            onClick={() => startTest(`${meta!.kk} · жалпы тест`, questions ?? [], 20, `subj:${meta!.id}`)}>
            <GraduationCap size={20} aria-hidden="true" />Жалпы тест · 20 сұрақ{bestScore(`subj:${meta!.id}`) ? ` · рекорд ${bestScore(`subj:${meta!.id}`)}%` : ''}
          </button>
        </section>
        {content?.textbookListUrl && (
          <a className="sj-source" href={content.textbookListUrl} target="_blank" rel="noreferrer">
            ҰТО ұсынған оқулықтар тізбесі (PDF) ↗
          </a>
        )}
        {spec?.sections.map((sec) => (
          <section key={sec.id} className="sj-section">
            <h2><span>{sec.officialCode}</span>{clean(sec.officialName)}</h2>
            <div className="sj-topics">
              {sec.topics.map((t) => {
                const tc = content?.topics[t.id];
                const blocks = tc?.blocks ?? [];
                const passed = blocks.filter((b) => done.has(b.id)).length;
                const qn = questions?.filter((q) => q.topicId === t.id).length ?? 0;
                return (
                  <button key={t.id} type="button" className="sj-topic" data-empty={!blocks.length && !qn || undefined}
                    onClick={() => setView({ name: 'topic', id: meta!.id, topicId: t.id })}>
                    <span className="sj-ring" style={{ '--p': blocks.length ? passed / blocks.length : 0 } as React.CSSProperties}>
                      {blocks.length && passed === blocks.length ? <CheckCircle2 size={20} aria-hidden="true" /> : t.officialCode}
                    </span>
                    <span className="sj-topic-text">
                      <strong>{clean(t.officialName)}</strong>
                      <small>
                        {blocks.length ? `${passed}/${blocks.length} блок` : 'Сабақтар дайындалуда'}
                        {tc?.videos?.length ? ` · ${tc.videos.length} видео` : ''}
                        {qn ? ` · ${qn} сұрақ` : ''}
                      </small>
                    </span>
                  </button>
                );
              })}
            </div>
          </section>
        ))}
        {overlay}
      </div>
    );
  }

  // ---------------------------------------------------------------- topic
  const topic = content?.topics[view.topicId];
  const blocks = topic?.blocks ?? [];
  const nextIndex = blocks.findIndex((b) => !done.has(b.id));
  const topicQs = questions?.filter((q) => q.topicId === view.topicId) ?? [];
  const name = topicName(view.topicId);
  return (
    <div className="tr-page sj-page" style={{ '--sj-accent': accent } as React.CSSProperties}>
      <button type="button" className="tr-btn sj-back" data-color="paper" onClick={back}><ArrowLeft size={18} aria-hidden="true" />{meta!.kk}</button>
      <section className="tr-sheet sj-topic-head">
        <span className="tr-kicker">{meta!.kk}</span>
        <h1>{name}</h1>
        <p>{blocks.length ? `${blocks.length} микро-сабақ, әрқайсысы шамамен 1 минут. Ретімен өт — әр блок келесісіне негіз.` : 'Бұл тақырыптың микро-сабақтары дайындалуда.'}</p>
        <div className="tr-actions sj-topic-actions">
          {blocks.length > 0 && (
            <button type="button" className="tr-btn" data-color="lime" onClick={() => setRun({ kind: 'lesson', block: blocks[nextIndex >= 0 ? nextIndex : 0] })}>
              <PlayCircle size={18} aria-hidden="true" />{nextIndex === 0 ? 'Бастау' : nextIndex > 0 ? 'Жалғастыру' : 'Қайталау'}
            </button>
          )}
          <button type="button" className="tr-btn" data-color="purple" disabled={!topicQs.length}
            onClick={() => startTest(`Тест · ${name}`, topicQs, 10, `subj:${view.topicId}`)}>
            <ClipboardList size={18} aria-hidden="true" />Тақырып тесті{topicQs.length ? ` · ${Math.min(10, topicQs.length)} сұрақ` : ''}
          </button>
        </div>
      </section>

      {blocks.length > 0 && (
        <ol className="sj-path" aria-label="Микро-сабақтар">
          {blocks.map((b, i) => {
            const state = done.has(b.id) ? 'done' : i === nextIndex ? 'next' : 'todo';
            return (
              <li key={b.id} className="sj-node" data-state={state} style={{ '--x': Math.sin(i * 1.15) } as React.CSSProperties}>
                <button type="button" onClick={() => setRun({ kind: 'lesson', block: b })} aria-label={`${i + 1}. ${b.title}`}>
                  <span className="sj-node-dot">{state === 'done' ? '✓' : i + 1}</span>
                </button>
                <span className="sj-node-label"><strong>{b.title}</strong><small>{b.goal}</small></span>
              </li>
            );
          })}
        </ol>
      )}

      {!!topic?.videos?.length && (
        <section className="sj-section">
          <h2><Video size={18} aria-hidden="true" />Видеосабақтар</h2>
          <div className="sj-videos">{topic.videos.map((v) => <VideoCard key={v.youtubeId} video={v} />)}</div>
        </section>
      )}
      {!!topic?.sources?.length && <p className="sj-sources">Дереккөз: {topic.sources.join('; ')}</p>}
      {overlay}
    </div>
  );
}

/** Thumbnail first; the YouTube player (privacy mode) loads only after a click. */
function VideoCard({ video }: { video: VideoLesson }) {
  const [on, setOn] = useState(false);
  return (
    <figure className="sj-video">
      {on ? (
        <iframe src={`https://www.youtube-nocookie.com/embed/${video.youtubeId}?autoplay=1${video.start ? `&start=${video.start}` : ''}`}
          title={video.title} allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen />
      ) : (
        <button type="button" onClick={() => setOn(true)} aria-label={`Көру: ${video.title}`}>
          <img src={`https://i.ytimg.com/vi/${video.youtubeId}/hqdefault.jpg`} alt="" loading="lazy" />
          <PlayCircle className="sj-video-play" size={56} aria-hidden="true" />
        </button>
      )}
      <figcaption><strong>{video.title}</strong><small>{video.channel} · {video.lang.toUpperCase()}</small></figcaption>
    </figure>
  );
}
