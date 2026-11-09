import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, BookOpen, CheckCircle2, ClipboardList, PlayCircle, Star, Trophy, Video, X } from 'lucide-react';
import { OFFICIAL_SPECIFICATIONS } from '../../curriculum/specifications';
import { SUBJECTS, loadSubjectContent, loadSubjectQuestions, subjectMeta, type SubjectMeta } from '../../data/subjects/registry';
import type { LessonBlock, SubjectContent, SubjectQuestion, VideoLesson } from '../../data/subjects/types';
import { LessonPlayer } from './LessonPlayer';
import { doneBlocks, saveBlock } from './progress';
import { FREE_LIMITS, ProGate, dailyLeft, takeDaily, usePro } from '../unt/gate';

export const SUBJECT_COLORS: Record<SubjectMeta['color'], string> = {
  lime: '#7ac70c', yellow: '#e5a800', pink: '#ce82ff', purple: '#8e6cf0', teal: '#00b8a9',
  orange: '#ff9600', blue: '#1cb0f6', coral: '#ff4b4b', mint: '#2bb673',
};
const specOf = (id: string) => OFFICIAL_SPECIFICATIONS.find((s) => s.subjectId === id);
const clean = (s: string) => s.replace(/\s+/g, ' ').trim();
const topicCount = (id: string) => specOf(id)?.sections.reduce((n, s) => n + s.topics.length, 0) ?? 0;

function shuffle<T>(xs: readonly T[]): T[] {
  const a = [...xs];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** A test is a lesson made only of choice steps (multiple-answer items wait for their own step kind). */
function testBlock(id: string, title: string, qs: SubjectQuestion[], count: number): LessonBlock {
  return {
    id, title, goal: '',
    steps: shuffle(qs.filter((q) => !Array.isArray(q.answer))).slice(0, count)
      .map((q) => ({ kind: 'choice' as const, prompt: q.text, options: q.options, answer: q.answer as number, explain: q.explanation })),
  };
}

type Run = { block: LessonBlock; mode: 'lesson' | 'test'; save?: string };

export function SubjectsFolder({ onBack }: { onBack: () => void }) {
  const [subjectId, setSubjectId] = useState<string | null>(null);
  const [filter, setFilter] = useState<'all' | 'mandatory' | 'profile'>('all');
  if (!subjectId) {
    const list = SUBJECTS.filter((s) => filter === 'all' || (filter === 'mandatory' ? s.mandatory : !s.mandatory));
    return (
      <div className="ln-page">
        <button type="button" className="ln-back" onClick={onBack}><ArrowLeft size={18} aria-hidden="true" />Папкалар</button>
        <div className="ln-head">
          <div>
            <span className="ln-kicker">ҰБТ спецификациясы 2026</span>
            <h1>Пәндер</h1>
          </div>
          <div className="ln-filter" role="group" aria-label="Пән түрі">
            {([['all', 'Барлығы'], ['mandatory', 'Міндетті'], ['profile', 'Бейіндік']] as const).map(([id, label]) => (
              <button key={id} type="button" aria-pressed={filter === id} onClick={() => setFilter(id)}>{label}</button>
            ))}
          </div>
        </div>
        <div className="ln-subjects">
          {list.map((s) => {
            const done = doneBlocks(s.id).size;
            return (
              <button key={s.id} type="button" className="ln-subject" style={{ '--s': SUBJECT_COLORS[s.color] } as React.CSSProperties} onClick={() => setSubjectId(s.id)}>
                <span className="ln-subject-icon" aria-hidden="true">{s.emoji}</span>
                <span className="ln-subject-text">
                  <strong>{s.kk}</strong>
                  <small>{topicCount(s.id)} тақырып{done ? ` · ${done} сабақ өтілді` : ''}</small>
                </span>
              </button>
            );
          })}
        </div>
      </div>
    );
  }
  return <Course subjectId={subjectId} onBack={() => setSubjectId(null)} />;
}

function Course({ subjectId, onBack }: { subjectId: string; onBack: () => void }) {
  const meta = subjectMeta(subjectId)!;
  const spec = specOf(subjectId);
  const accent = SUBJECT_COLORS[meta.color];
  const [content, setContent] = useState<SubjectContent | null>(null);
  const [questions, setQuestions] = useState<SubjectQuestion[] | null>(null);
  const [openTopic, setOpenTopic] = useState<string | null>(null);
  const [run, setRun] = useState<Run | null>(null);
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let alive = true;
    loadSubjectContent(subjectId).then((c) => alive && setContent(c));
    loadSubjectQuestions(subjectId).then((q) => alive && setQuestions(q)).catch(() => alive && setQuestions([]));
    window.scrollTo({ top: 0 });
    return () => { alive = false; };
  }, [subjectId]);

  const done = useMemo(() => doneBlocks(subjectId), [subjectId, version]); // eslint-disable-line react-hooks/exhaustive-deps
  const allBlocks = content ? Object.values(content.topics).flatMap((t) => t.blocks) : [];
  const topicName = (id: string) => clean(spec?.sections.flatMap((s) => s.topics).find((t) => t.id === id)?.officialName ?? '');
  const topics = spec?.sections.flatMap((s) => s.topics) ?? [];
  const isTopicDone = (id: string) => { const b = content?.topics[id]?.blocks ?? []; return b.length > 0 && b.every((x) => done.has(x.id)); };
  const nextTopic = topics.find((t) => (content?.topics[t.id]?.blocks.length ?? 0) > 0 && !isTopicDone(t.id))?.id;
  let nodeIndex = 0;

  const { pro } = usePro();
  const [gate, setGate] = useState<string | null>(null);
  const startTest = (title: string, pool: SubjectQuestion[], count: number, id: string) => {
    if (!pool.length) return;
    if (!pro && !takeDaily('topic-tests', FREE_LIMITS.topicTestsPerDay)) {
      setGate(`Тегін тарифте күніне ${FREE_LIMITS.topicTestsPerDay} тест. Сабақтар мен видеолар шектеусіз. Pro-да тесттер де шексіз.`);
      return;
    }
    setRun({ block: testBlock(id, title, pool, count), mode: 'test' });
  };

  return (
    <div className="ln-page" style={{ '--ln-accent': accent } as React.CSSProperties}>
      <button type="button" className="ln-back" onClick={onBack}><ArrowLeft size={18} aria-hidden="true" />Пәндер</button>
      <div className="ln-course">
        <div>
          {spec?.sections.map((sec, si) => (
            <section key={sec.id} aria-label={clean(sec.officialName)}>
              <div className="ln-unit">
                <div>
                  <small>{si + 1}-бөлім</small>
                  <strong>{clean(sec.officialName)}</strong>
                </div>
                <button type="button" className="ln-unit-btn" disabled={!questions?.some((q) => sec.topics.some((t) => t.id === q.topicId))}
                  onClick={() => startTest(clean(sec.officialName), questions!.filter((q) => sec.topics.some((t) => t.id === q.topicId)), 10, `test-${sec.id}`)}>
                  <ClipboardList size={16} aria-hidden="true" />Тест
                </button>
              </div>
              <ol className="ln-path">
                {sec.topics.map((t) => {
                  const blocks = content?.topics[t.id]?.blocks ?? [];
                  const passed = blocks.filter((b) => done.has(b.id)).length;
                  const state = isTopicDone(t.id) ? 'done' : t.id === nextTopic ? 'next' : 'todo';
                  const x = Math.sin(nodeIndex++ * 0.9);
                  return (
                    <li key={t.id} className="ln-node" data-state={state} style={{ '--x': x } as React.CSSProperties}>
                      {state === 'next' && <span className="ln-node-start">Баста</span>}
                      <button type="button" className="ln-node-btn" onClick={() => setOpenTopic(t.id)} aria-label={clean(t.officialName)}>
                        {state === 'done' ? <CheckCircle2 size={30} aria-hidden="true" /> : blocks.length ? <Star size={30} fill="currentColor" aria-hidden="true" /> : <BookOpen size={28} aria-hidden="true" />}
                      </button>
                      <span className="ln-node-label" title={clean(t.officialName)}>
                        <span className="ln-node-name">{clean(t.officialName)}</span>
                        <small>{blocks.length ? `${passed}/${blocks.length} сабақ` : 'дайындалуда'}</small>
                      </span>
                    </li>
                  );
                })}
              </ol>
            </section>
          ))}
        </div>

        <aside className="ln-course-side">
          <div className="ln-card">
            <div className="ln-row" style={{ marginBottom: 14 }}>
              <span className="ln-subject-icon" style={{ '--s': accent } as React.CSSProperties} aria-hidden="true">{meta.emoji}</span>
              <div>
                <span className="ln-kicker">{meta.mandatory ? 'Міндетті пән' : 'Бейіндік пән'}</span>
                <h1 className="ln-side-title" style={{ fontSize: 20, marginTop: 4 }}>{meta.kk}</h1>
              </div>
            </div>
            <div className="ln-bar" aria-label={`${done.size} / ${allBlocks.length} сабақ`}><i style={{ width: `${allBlocks.length ? (done.size / allBlocks.length) * 100 : 0}%` }} /></div>
            <div className="ln-stat-row" style={{ marginTop: 12 }}>
              <div className="ln-stat"><strong>{topics.length}</strong><small>тақырып</small></div>
              <div className="ln-stat"><strong>{done.size}/{allBlocks.length}</strong><small>сабақ</small></div>
              <div className="ln-stat"><strong>{questions ? questions.length : '…'}</strong><small>сұрақ</small></div>
            </div>
          </div>
          <div className="ln-card">
            <h2 className="ln-side-title"><Trophy size={18} aria-hidden="true" /> Жалпы тест</h2>
            <p className="ln-side-text">Барлық тақырыптан аралас 20 сұрақ.{!pro && ` Бүгін тағы ${dailyLeft('topic-tests', FREE_LIMITS.topicTestsPerDay)} тегін тест.`}</p>
            <button type="button" className="ln-btn ln-btn--wide" disabled={!questions?.length}
              onClick={() => startTest(`${meta.kk}: жалпы тест`, questions ?? [], 20, `test-${subjectId}`)}>Бастау</button>
          </div>
          {content?.textbookListUrl && (
            <div className="ln-card">
              <h2 className="ln-side-title">Оқулықтар</h2>
              <p className="ln-side-text">Сабақтар ҰТО ұсынған оқулықтар бойынша құрылады.</p>
              <a className="ln-link" href={content.textbookListUrl} target="_blank" rel="noreferrer">Ресми тізім (PDF) ↗</a>
            </div>
          )}
        </aside>
      </div>

      {openTopic && !run && (
        <TopicSheet
          name={topicName(openTopic)}
          topic={content?.topics[openTopic]}
          done={done}
          questions={questions?.filter((q) => q.topicId === openTopic) ?? []}
          onLesson={(b) => setRun({ block: b, mode: 'lesson', save: b.id })}
          onTest={(qs) => startTest(`Тест: ${topicName(openTopic)}`, qs, 10, `test-${openTopic}`)}
          onClose={() => setOpenTopic(null)}
        />
      )}
      {gate && <ProGate reason={gate} onClose={() => setGate(null)} />}
      {run && (
        <LessonPlayer block={run.block} mode={run.mode}
          onDone={(score) => { if (run.save) saveBlock(subjectId, run.save, score); }}
          onClose={() => { setRun(null); setVersion((v) => v + 1); }} />
      )}
    </div>
  );
}

function TopicSheet({ name, topic, done, questions, onLesson, onTest, onClose }: {
  name: string;
  topic: SubjectContent['topics'][string] | undefined;
  done: Set<string>;
  questions: SubjectQuestion[];
  onLesson: (b: LessonBlock) => void;
  onTest: (qs: SubjectQuestion[]) => void;
  onClose: () => void;
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);
  const blocks = topic?.blocks ?? [];
  const next = blocks.find((b) => !done.has(b.id)) ?? blocks[0];
  return (
    <div className="ln-sheet-wrap" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="ln-sheet" role="dialog" aria-modal="true" aria-label={name}>
        <div className="ln-sheet-head">
          <div>
            <span className="ln-kicker">{blocks.length ? `${blocks.filter((b) => done.has(b.id)).length}/${blocks.length} сабақ өтілді` : 'Тақырып'}</span>
            <h2>{name}</h2>
          </div>
          <button type="button" className="ln-x" onClick={onClose} aria-label="Жабу"><X /></button>
        </div>
        {next ? (
          <button type="button" className="ln-btn ln-btn--wide" onClick={() => onLesson(next)} autoFocus>
            <PlayCircle size={20} aria-hidden="true" />{done.has(next.id) ? 'Қайталау' : blocks.some((b) => done.has(b.id)) ? 'Жалғастыру' : 'Бастау'}
          </button>
        ) : (
          <p className="ln-empty"><strong>Сабақтар дайындалуда</strong>Тест пен видеосабақтарды қазір де қолдана аласың.</p>
        )}
        {blocks.length > 0 && (
          <div className="ln-blocks">
            {blocks.map((b, i) => (
              <button key={b.id} type="button" className="ln-block" data-done={done.has(b.id) || undefined} onClick={() => onLesson(b)}>
                <span className="ln-block-dot">{done.has(b.id) ? '✓' : i + 1}</span>
                <span className="ln-block-text"><strong>{b.title}</strong><small>{b.goal} · ~1 мин</small></span>
              </button>
            ))}
          </div>
        )}
        <button type="button" className="ln-btn ln-btn--ghost ln-btn--wide" disabled={!questions.length} onClick={() => onTest(questions)}>
          <ClipboardList size={18} aria-hidden="true" />Тақырып тесті{questions.length ? ` · ${Math.min(10, questions.length)} сұрақ` : ''}
        </button>
        {!!topic?.videos?.length && (
          <div className="ln-videos">
            <span className="ln-kicker"><Video size={14} aria-hidden="true" /> Видеосабақтар</span>
            {topic.videos.map((v) => <VideoCard key={v.youtubeId} video={v} />)}
          </div>
        )}
        {!!topic?.sources?.length && <p className="ln-sources">Дереккөз: {topic.sources.join('; ')}</p>}
      </div>
    </div>
  );
}

/** Thumbnail first; the YouTube player (privacy mode) loads only after a click. */
function VideoCard({ video }: { video: VideoLesson }) {
  const [on, setOn] = useState(false);
  return (
    <figure className="ln-video">
      {on ? (
        <iframe src={`https://www.youtube-nocookie.com/embed/${video.youtubeId}?autoplay=1${video.start ? `&start=${video.start}` : ''}`}
          title={video.title} allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen />
      ) : (
        <button type="button" onClick={() => setOn(true)} aria-label={`Көру: ${video.title}`}>
          <img src={`https://i.ytimg.com/vi/${video.youtubeId}/hqdefault.jpg`} alt="" loading="lazy" />
          <PlayCircle className="ln-video-play" size={56} aria-hidden="true" />
        </button>
      )}
      <figcaption><strong>{video.title}</strong><small>{video.channel} · {video.lang.toUpperCase()}</small></figcaption>
    </figure>
  );
}
