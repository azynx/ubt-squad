import React, { useMemo, useState } from 'react';
import {
  AlertTriangle, ArrowLeft, BookOpen, Calculator, Check, CheckCircle2,
  Copy, ExternalLink, Film, Play, Sparkles, XCircle,
} from 'lucide-react';
import { SAT_LESSONS, type SatLesson } from '../data/lessons';
import { useSatText } from '../i18n';
import type { DomainId, SkillId } from '../types';

const DONE_KEY = 'ubt_sat_lessons_done_v1';

const DOMAIN_LABEL: Record<DomainId, [string, string, string]> = {
  algebra: ['Algebra', 'Алгебра', 'Алгебра'],
  advanced: ['Advanced Math', 'Продв. математика', 'Күрделі математика'],
  data: ['Data & Problem Solving', 'Данные и проценты', 'Деректер мен пайыз'],
  geometry: ['Geometry & Trig', 'Геометрия и триг.', 'Геометрия және триг.'],
  conventions: ['English Conventions', 'Грамматика и пунктуация', 'Грамматика және тыныс белгісі'],
  expression: ['Expression of Ideas', 'Логика и синтез', 'Ойды жеткізу және синтез'],
  craft: ['Craft & Structure', 'Слова и структура', 'Сөздер және құрылым'],
  ideas: ['Information & Ideas', 'Идеи и доказательства', 'Идеялар және дәлелдер'],
};

function readDone(): string[] {
  try {
    const raw = JSON.parse(localStorage.getItem(DONE_KEY) || '[]');
    return Array.isArray(raw) ? raw.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

function writeDone(ids: string[]) {
  try {
    localStorage.setItem(DONE_KEY, JSON.stringify(ids));
  } catch {
    /* ignore storage quota errors */
  }
}

type Filter = 'all' | 'math' | 'rw' | 'desmos' | 'video';

export default function LessonsPage({ onPractice }: { onPractice: (skill: SkillId) => void }) {
  const { tri } = useSatText();
  const [filter, setFilter] = useState<Filter>('all');
  const [doneIds, setDoneIds] = useState<string[]>(readDone);
  const [active, setActive] = useState<SatLesson | null>(null);
  const [picked, setPicked] = useState<Record<number, number>>({});
  const [copied, setCopied] = useState(false);

  const doneSet = useMemo(() => new Set(doneIds), [doneIds]);

  const markDone = (id: string, nextDone = true) => {
    setDoneIds((prev) => {
      const s = new Set(prev);
      if (nextDone) s.add(id);
      else s.delete(id);
      const arr = Array.from(s);
      writeDone(arr);
      return arr;
    });
  };

  const openLesson = (lesson: SatLesson) => {
    setActive(lesson);
    setPicked({});
    setCopied(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const chooseDrill = (drillIdx: number, optIdx: number) => {
    if (!active || picked[drillIdx] !== undefined) return;
    const next = { ...picked, [drillIdx]: optIdx };
    setPicked(next);
    if (Object.keys(next).length >= active.drills.length) {
      markDone(active.id, true);
    }
  };

  const copyDesmos = async (expr: string) => {
    try {
      await navigator.clipboard.writeText(expr);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      /* clipboard may be blocked in insecure contexts */
    }
  };

  const visibleLessons = useMemo(() => {
    return SAT_LESSONS.filter((l) => {
      if (filter === 'math') return l.section === 'math';
      if (filter === 'rw') return l.section === 'rw';
      if (filter === 'desmos') return Boolean(l.desmos);
      if (filter === 'video') return Boolean(l.video);
      return true;
    });
  }, [filter]);

  // ==================== LESSON STUDIO VIEW ====================
  if (active) {
    const isDone = doneSet.has(active.id);
    const activeIdx = SAT_LESSONS.findIndex((l) => l.id === active.id);
    const nextLesson = activeIdx >= 0 && activeIdx + 1 < SAT_LESSONS.length ? SAT_LESSONS[activeIdx + 1] : null;

    return (
      <section className="st-page" aria-label={tri(active.title)}>
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
          <button
            type="button"
            className="st-btn st-btn--ghost"
            onClick={() => setActive(null)}
            style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
          >
            <ArrowLeft size={16} />
            {tri(['All 24 lessons', 'Все 24 урока', 'Барлық 24 сабақ'])}
          </button>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
            <span
              style={{
                padding: '4px 10px',
                borderRadius: 999,
                fontSize: 12,
                fontWeight: 700,
                background: active.section === 'math' ? 'rgba(134,170,255,0.16)' : 'rgba(243,154,183,0.16)',
                color: active.section === 'math' ? 'var(--st-blue)' : 'var(--st-eraser)',
              }}
            >
              {active.section === 'math' ? 'MATH' : 'R&W'} · {tri(DOMAIN_LABEL[active.domain])}
            </span>
            <button
              type="button"
              className="st-btn st-btn--ghost"
              onClick={() => markDone(active.id, !isDone)}
              style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
            >
              <CheckCircle2 size={15} color={isDone ? 'var(--st-green)' : undefined} />
              {isDone
                ? tri(['Completed', 'Пройдено', 'Өтілді'])
                : tri(['Mark done', 'Отметить пройденным', 'Өтілді деп белгілеу'])}
            </button>
          </div>
        </div>

        <header className="st-page-head">
          <h2>{tri(active.title)}</h2>
          <p>{tri(active.summary)}</p>
        </header>

        {/* Core Strategy & Theory */}
        <div className="st-warmup" style={{ gap: 12 }}>
          <h3 style={{ display: 'flex', alignItems: 'center', gap: 8, margin: 0 }}>
            <BookOpen size={17} />
            {tri(['Core Concept & Exam Strategy', 'Главная теория и стратегия SAT', 'Негізгі теория және SAT стратегиясы'])}
          </h3>
          <ul style={{ margin: 0, paddingLeft: 20, display: 'grid', gap: 10, lineHeight: 1.55 }}>
            {active.theory.map((point, idx) => (
              <li key={idx} style={{ color: 'var(--st-ink)' }}>{tri(point)}</li>
            ))}
          </ul>

          {active.formulas && active.formulas.length > 0 && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, paddingTop: 6 }}>
              {active.formulas.map((f) => (
                <code
                  key={f}
                  style={{
                    padding: '6px 10px',
                    borderRadius: 8,
                    background: 'var(--st-page-2, #f1f5f9)',
                    border: '1px solid var(--st-edge)',
                    fontSize: 13,
                    fontWeight: 600,
                  }}
                >
                  {f}
                </code>
              ))}
            </div>
          )}
        </div>

        {/* Classic SAT Trap */}
        <div
          style={{
            padding: 14,
            borderRadius: 12,
            border: '1.5px solid var(--st-pencil)',
            background: 'var(--st-mark)',
            color: 'var(--st-ink)',
            display: 'grid',
            gap: 6,
          }}
        >
          <strong style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: 'var(--st-ink)', fontSize: 14 }}>
            <AlertTriangle size={16} />
            {tri(['Classic Digital SAT Trap', 'Главная ловушка Digital SAT', 'Digital SAT басты тұзағы'])}
          </strong>
          <p style={{ margin: 0, fontSize: 14.5, lineHeight: 1.5 }}>{tri(active.trap)}</p>
        </div>

        {/* Desmos Shortcut Box */}
        {active.desmos && (
          <div
            style={{
              padding: 16,
              borderRadius: 12,
              border: '1.5px solid var(--st-blue)',
              background: 'rgba(134, 170, 255, 0.10)',
              color: 'var(--st-ink)',
              display: 'grid',
              gap: 10,
            }}
          >
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
              <strong style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: 'var(--st-blue)', fontSize: 14 }}>
                <Calculator size={16} />
                {tri(['Desmos Speedrun Shortcut', 'Чит-код в калькуляторе Desmos', 'Desmos калькуляторы лайфхагы'])}
              </strong>
              <a
                href="https://www.desmos.com/testing/cb-sat-ap/graphing"
                target="_blank"
                rel="noreferrer"
                style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--st-blue)', display: 'inline-flex', alignItems: 'center', gap: 4 }}
              >
                {tri(['Open Official SAT Desmos', 'Открыть SAT Desmos', 'SAT Desmos ашу'])} <ExternalLink size={12} />
              </a>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <code
                style={{
                  flex: 1,
                  minWidth: 200,
                  padding: '8px 12px',
                  borderRadius: 8,
                  background: '#0f172a',
                  color: '#e2e8f0',
                  fontSize: 13.5,
                  fontFamily: 'ui-monospace, SFMono-Regular, monospace',
                }}
              >
                {active.desmos.expr}
              </code>
              <button type="button" className="st-btn st-btn--ghost" onClick={() => copyDesmos(active.desmos!.expr)}>
                {copied ? <Check size={14} /> : <Copy size={14} />}
                {copied ? tri(['Copied', 'Скопировано', 'Көшірілді']) : tri(['Copy', 'Копировать', 'Көшіру'])}
              </button>
            </div>
            <p style={{ margin: 0, fontSize: 14, lineHeight: 1.5 }}>{tri(active.desmos.note)}</p>
          </div>
        )}

        {/* Worked Example */}
        <div className="st-warmup" style={{ gap: 10 }}>
          <h3 style={{ margin: 0 }}>
            {tri(['Worked Example', 'Разобранный пример', 'Талданған мысал'])}
          </h3>
          <p style={{ margin: 0, fontWeight: 600, fontSize: 15.5 }} lang="en">{active.worked.prompt}</p>
          <ol style={{ margin: 0, paddingLeft: 20, display: 'grid', gap: 6, lineHeight: 1.5 }}>
            {active.worked.steps.map((s, i) => (
              <li key={i}>{tri(s)}</li>
            ))}
          </ol>
          <div style={{ fontWeight: 700, color: 'var(--st-green)', fontSize: 14.5 }}>
            ✓ {tri(['Answer:', 'Ответ:', 'Жауабы:'])} <span lang="en">{active.worked.answer}</span>
          </div>
        </div>

        {/* Embedded Verified YouTube Video Masterclass */}
        {active.video && (
          <div className="st-warmup" style={{ gap: 10 }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
              <h3 style={{ margin: 0, display: 'inline-flex', alignItems: 'center', gap: 7 }}>
                <Film size={17} />
                {tri(['Video Masterclass', 'Видео-мастер-класс', 'Бейне-мастер-класс'])}
              </h3>
              <a
                href={`https://www.youtube.com/watch?v=${active.video.youtubeId}`}
                target="_blank"
                rel="noreferrer"
                style={{ fontSize: 12.5, display: 'inline-flex', alignItems: 'center', gap: 4 }}
              >
                {active.video.channel} <ExternalLink size={12} />
              </a>
            </div>
            <p style={{ margin: 0, fontSize: 14, color: 'var(--st-ink-2)' }} lang="en">{active.video.title}</p>
            <div style={{ position: 'relative', width: '100%', aspectRatio: '16 / 9', borderRadius: 10, overflow: 'hidden', background: '#0f172a' }}>
              <iframe
                key={active.video.youtubeId}
                src={`https://www.youtube-nocookie.com/embed/${active.video.youtubeId}?rel=0`}
                title={active.video.title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', border: 0 }}
              />
            </div>
          </div>
        )}

        {/* Interactive Drills */}
        <div className="st-block">
          <h3>
            {tri(['Check Yourself (Quick SAT Drills)', 'Проверь себя (мини-практика SAT)', 'Өзіңді тексер (SAT мини-жаттығу)'])}
          </h3>
          {active.drills.map((drill, dIdx) => {
            const choice = picked[dIdx];
            const answered = choice !== undefined;
            const isCorrect = choice === drill.answer;

            return (
              <div key={dIdx} className="st-warmup" style={{ gap: 12 }}>
                <div style={{ fontSize: 15, fontWeight: 600, lineHeight: 1.5 }} lang="en">
                  {dIdx + 1}. {drill.prompt}
                </div>
                <div style={{ display: 'grid', gap: 8 }}>
                  {drill.options.map((opt, oIdx) => {
                    const letter = String.fromCharCode(65 + oIdx);
                    const isPicked = choice === oIdx;
                    const isRight = oIdx === drill.answer;
                    let border = '1.5px solid var(--st-edge)';
                    let bg = 'var(--st-page)';
                    if (answered) {
                      if (isRight) {
                        border = '2px solid var(--st-green)';
                        bg = 'var(--st-green-soft)';
                      } else if (isPicked) {
                        border = '2px solid var(--st-red)';
                        bg = 'var(--st-red-soft)';
                      }
                    }
                    return (
                      <button
                        key={oIdx}
                        type="button"
                        disabled={answered}
                        onClick={() => chooseDrill(dIdx, oIdx)}
                        style={{
                          textAlign: 'left',
                          padding: '10px 12px',
                          borderRadius: 10,
                          border,
                          background: bg,
                          cursor: answered ? 'default' : 'pointer',
                          display: 'flex',
                          gap: 10,
                          alignItems: 'baseline',
                          fontSize: 14.5,
                          color: 'var(--st-ink)',
                        }}
                      >
                        <strong>{letter}.</strong>
                        <span lang="en">{opt}</span>
                      </button>
                    );
                  })}
                </div>
                {answered && (
                  <div
                    style={{
                      padding: '10px 12px',
                      borderRadius: 10,
                      background: isCorrect ? 'var(--st-green-soft)' : 'var(--st-red-soft)',
                      fontSize: 14,
                      lineHeight: 1.5,
                      display: 'flex',
                      gap: 8,
                      alignItems: 'flex-start',
                    }}
                  >
                    {isCorrect ? <CheckCircle2 size={17} color="var(--st-green)" style={{ flexShrink: 0, marginTop: 2 }} /> : <XCircle size={17} color="var(--st-red)" style={{ flexShrink: 0, marginTop: 2 }} />}
                    <span>{tri(drill.explain)}</span>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Action Footer: Jump straight into Adaptive SAT Question Generator for THIS exact skill! */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, justifyContent: 'space-between', alignItems: 'center' }}>
          <button
            type="button"
            className="st-btn"
            onClick={() => onPractice(active.skill)}
            style={{ display: 'inline-flex', alignItems: 'center', gap: 7 }}
          >
            <Play size={16} />
            {tri(['Practice 10 adaptive questions on this skill', 'Решить 10 адаптивных задач по этой теме', 'Осы тақырыптан 10 бейімді есеп шығару'])}
          </button>

          {nextLesson && (
            <button
              type="button"
              className="st-btn st-btn--ghost"
              onClick={() => openLesson(nextLesson)}
            >
              {tri(['Next:', 'Далее:', 'Келесі:'])} {tri(nextLesson.title)} →
            </button>
          )}
        </div>
      </section>
    );
  }

  // ==================== LESSON CATALOG VIEW ====================
  return (
    <section className="st-page" aria-label={tri(['Digital SAT Full Course', 'Полный курс Digital SAT', 'Digital SAT толық курсы'])}>
      <header className="st-page-head">
        <h2>{tri(['Digital SAT Full Course · 24 Lessons', 'Полный курс Digital SAT · 24 урока', 'Digital SAT толық курсы · 24 сабақ'])}</h2>
        <p>
          {tri([
            'All 8 official SAT domains — Math + Desmos Speedruns, Grammar & Punctuation, Logical Transitions, Evidence & Inference, 48 interactive drills, and 12 verified video masterclasses.',
            'Все 8 официальных доменов Digital SAT: математика + чит-коды Desmos, пунктуация, логические связки, доказательства, 48 мини-заданий и 12 проверенных видеоуроков.',
            'Digital SAT-тың барлық 8 ресми бөлімі: математика + Desmos тәсілдері, пунктуация, логикалық байланыстар, 48 мини-жаттығу және 12 тексерілген бейнесабақ.',
          ])}
        </p>
      </header>

      {/* Progress bar */}
      <div className="st-goal">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <strong>
            {tri(['Course progress:', 'Прогресс курса:', 'Курс прогресі:'])} {doneIds.length} / {SAT_LESSONS.length}
          </strong>
          <span>{Math.round((doneIds.length / SAT_LESSONS.length) * 100)}%</span>
        </div>
        <progress value={doneIds.length} max={SAT_LESSONS.length} />
      </div>

      {/* Filter Bar */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
        {([
          ['all', ['All (24)', 'Все (24)', 'Бәрі (24)']],
          ['math', ['Math (14)', 'Математика (14)', 'Математика (14)']],
          ['rw', ['Reading & Writing (10)', 'Reading & Writing (10)', 'Оқу және жазу (10)']],
          ['desmos', ['⚡ Desmos Hacks', '⚡ Фишки Desmos', '⚡ Desmos тәсілдері']],
          ['video', ['🎬 Video Lessons (12)', '🎬 Видеоуроки (12)', '🎬 Бейнесабақтар (12)']],
        ] as const).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setFilter(id)}
            className={`st-btn ${filter === id ? '' : 'st-btn--ghost'}`}
            style={{ fontSize: 13.5, padding: '7px 13px' }}
          >
            {tri([...label])}
          </button>
        ))}
      </div>

      {/* Lessons Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(275px, 1fr))', gap: 14 }}>
        {visibleLessons.map((lesson, idx) => {
          const isDone = doneSet.has(lesson.id);
          return (
            <button
              key={lesson.id}
              type="button"
              onClick={() => openLesson(lesson)}
              className="st-warmup"
              style={{
                textAlign: 'left',
                cursor: 'pointer',
                gap: 10,
                padding: 16,
                alignContent: 'space-between',
                borderColor: isDone ? '#16a34a' : undefined,
              }}
            >
              <div style={{ display: 'grid', gap: 8 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
                  <span
                    style={{
                      fontSize: 11,
                      fontWeight: 700,
                      padding: '3px 8px',
                      borderRadius: 999,
                      background: lesson.section === 'math' ? 'rgba(134,170,255,0.16)' : 'rgba(243,154,183,0.16)',
                      color: lesson.section === 'math' ? 'var(--st-blue)' : 'var(--st-eraser)',
                    }}
                  >
                    {lesson.section === 'math' ? 'MATH' : 'R&W'} · {tri(DOMAIN_LABEL[lesson.domain])}
                  </span>
                  {isDone ? (
                    <CheckCircle2 size={17} color="var(--st-green)" />
                  ) : (
                    <span style={{ fontSize: 12, color: 'var(--st-ink-2)' }}>#{idx + 1} · {lesson.minutes}m</span>
                  )}
                </div>

                <strong style={{ fontSize: 16, lineHeight: 1.35, color: 'var(--st-ink)' }}>
                  {tri(lesson.title)}
                </strong>
                <p style={{ margin: 0, fontSize: 13.5, color: 'var(--st-ink-2)', lineHeight: 1.45 }}>
                  {tri(lesson.summary)}
                </p>
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, paddingTop: 4 }}>
                {lesson.desmos && (
                  <span style={{ fontSize: 11.5, padding: '2px 8px', borderRadius: 6, background: 'rgba(134,170,255,0.16)', color: 'var(--st-blue)', fontWeight: 600 }}>
                    ⚡ Desmos
                  </span>
                )}
                {lesson.video && (
                  <span style={{ fontSize: 11.5, padding: '2px 8px', borderRadius: 6, background: 'var(--st-red-soft)', color: 'var(--st-red)', fontWeight: 600 }}>
                    🎬 Video
                  </span>
                )}
                <span style={{ fontSize: 11.5, padding: '2px 8px', borderRadius: 6, background: 'var(--st-page-2, #f1f5f9)', color: 'var(--st-ink-2)', fontWeight: 600 }}>
                  <Sparkles size={11} style={{ verticalAlign: -1, marginRight: 3 }} />
                  {lesson.drills.length} {tri(['drills', 'задачи', 'жаттығу'])}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Transparent Open-License Attribution */}
      <p style={{ fontSize: 12, color: 'var(--st-ink-2)', margin: '6px 0 0' }}>
        Open Educational Attribution: Algebra foundations adapted from ORCCA (CC BY 4.0, PCCMathSAC/orcca), Desmos workflows from Awesome Digital SAT (CC0-1.0), plus official free YouTube masterclasses.
      </p>
    </section>
  );
}
// ai-studio-resync: 2026-12-14
