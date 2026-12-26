import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AlertTriangle, Bot, CheckCircle2, Loader2, Timer, Zap } from 'lucide-react';
import { AI_FAILURE_TEXT, checkWriting, type AiFailure, type WritingFeedback } from '../ai';
import { formatBand } from '../band';
import { WRITING_TASKS } from '../data/writing';
import { useIeltsLang } from '../i18n';
import type { WritingTask } from '../types';
import { formatClock, FreeChip, LockChip, TopBar, useElapsed } from '../ui';
import { analyseWriting, countWords, type WritingStats } from '../writingAnalysis';
import type { TrainerProps } from './shared';
import { PaidItem } from '../PaidItem';

const SERIES_COLORS = ['var(--b-blue)', 'var(--b-pink)', 'var(--b-green)', 'var(--b-orange)'];

function Chart({ chart }: { chart: NonNullable<WritingTask['chart']> }) {
  const width = 560;
  const height = 260;
  const left = 36;
  const bottom = 34;
  const top = 18;
  const max = Math.ceil(Math.max(...chart.rows.flatMap((row) => row.values)) / 10) * 10 || 10;
  const plotH = height - top - bottom;
  const group = (width - left - 8) / chart.rows.length;
  const bar = Math.min(40, (group * 0.78) / chart.series.length);
  const y = (value: number) => top + plotH - (value / max) * plotH;
  return (
    <figure className="il-stack" style={{ margin: 0 }}>
      <figcaption className="il-h3" lang="en">{chart.title}</figcaption>
      <svg className="il-chart" viewBox={`0 0 ${width} ${height}`} role="img" aria-label={chart.title}>
        {[0, 0.5, 1].map((share) => (
          <g key={share}>
            <line x1={left} x2={width - 8} y1={y(max * share)} y2={y(max * share)} stroke="var(--b-on-paper)" strokeOpacity={share === 0 ? 1 : 0.18} strokeWidth={share === 0 ? 2 : 1} />
            <text x={left - 6} y={y(max * share) + 4} textAnchor="end">{max * share}</text>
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

const draftKey = (taskId: string) => `ielts_draft_${taskId}`;

function WritingSession({ task, access, update, onExit, onLocked }: { task: WritingTask; onExit: () => void } & Pick<TrainerProps, 'access' | 'update' | 'onLocked'>) {
  const { t, lang } = useIeltsLang();
  const [text, setText] = useState(() => {
    try {
      return localStorage.getItem(draftKey(task.id)) || '';
    } catch {
      return '';
    }
  });
  const [started, setStarted] = useState(false);
  const [stats, setStats] = useState<WritingStats | null>(null);
  const [ai, setAi] = useState<{ state: 'idle' | 'loading' } | { state: 'done'; feedback: WritingFeedback; freeLeft: number | null } | { state: 'failed'; reason: AiFailure }>({ state: 'idle' });
  const area = useRef<HTMLTextAreaElement>(null);
  const seconds = useElapsed(started);
  const words = useMemo(() => countWords(text), [text]);
  const limit = task.minutes * 60;

  useEffect(() => {
    const id = window.setTimeout(() => {
      try {
        localStorage.setItem(draftKey(task.id), text);
      } catch {
        // Draft stays in memory only.
      }
    }, 500);
    return () => window.clearTimeout(id);
  }, [text, task.id]);

  const log = (band?: number) =>
    update((current) => ({
      ...current,
      xp: current.xp + (band ? 10 : 5),
      writing: [...current.writing, { id: `${task.id}-${Date.now()}`, taskId: task.id, at: new Date().toISOString(), words, band }].slice(-30),
    }));

  const quick = () => {
    setStats(analyseWriting(text, task.task, task.minWords, task.prompt));
    if (!stats) log();
  };

  const examine = async () => {
    setStats(analyseWriting(text, task.task, task.minWords, task.prompt));
    setAi({ state: 'loading' });
    const result = await checkWriting({ task: task.task, prompt: task.prompt, essay: text, language: lang });
    if (result.ok === true) {
      setAi({ state: 'done', feedback: result.feedback, freeLeft: result.freeLeft });
      log(result.feedback.overall);
    } else {
      setAi({ state: 'failed', reason: result.reason });
    }
  };

  const insert = (starter: string) => {
    const clean = starter.replace(/…/g, '').trim();
    setText((current) => `${current}${current && !/\s$/.test(current) ? ' ' : ''}${clean} `);
    setStarted(true);
    area.current?.focus();
  };

  const tooShort = words < Math.round(task.minWords * 0.4);
  const criteria = ai.state === 'done'
    ? ([
        [task.task === 1 ? 'Task Achievement' : 'Task Response', ai.feedback.criteria.task],
        ['Coherence and Cohesion', ai.feedback.criteria.coherence],
        ['Lexical Resource', ai.feedback.criteria.lexical],
        ['Grammatical Range and Accuracy', ai.feedback.criteria.grammar],
      ] as const)
    : [];

  return (
    <div className="il-view">
      <TopBar onBack={onExit} label={t(['Все задания', 'Барлық тапсырма'])}>
        <span className="il-timer" data-over={seconds > limit}>
          <Timer aria-hidden="true" /> {formatClock(seconds)} / {task.minutes}:00
        </span>
      </TopBar>

      <section className="il-paper il-stack--lg" data-tone="yellow">
        <div className="il-row">
          <span className="il-chip il-chip--ink">Task {task.task}</span>
          <span className="il-chip il-chip--paper">{t(task.kind)}</span>
        </div>
        <p className="il-h3" lang="en" style={{ lineHeight: 1.5 }}>{task.prompt}</p>
        {task.chart && <Chart chart={task.chart} />}
        <p className="il-muted">
          {t([`Минимум ${task.minWords} слов · ${task.minutes} минут`, `Кемінде ${task.minWords} сөз · ${task.minutes} минут`])}
        </p>
      </section>

      <div className="il-write">
        <div className="il-stack">
          <textarea
            ref={area}
            className="il-input il-editor"
            lang="en"
            spellCheck={false}
            value={text}
            placeholder={t(['Пиши ответ здесь. Таймер запустится с первой буквой.', 'Жауабыңды осында жаз. Таймер бірінші әріппен іске қосылады.'])}
            aria-label={t(['Твой ответ', 'Сенің жауабың'])}
            onChange={(event) => {
              setText(event.target.value);
              if (!started && event.target.value.trim()) setStarted(true);
            }}
          />
          <div className="il-between">
            <span className="il-count" data-ok={words >= task.minWords}>
              {words} / {task.minWords} {t(['слов', 'сөз'])}
            </span>
            <span className="il-muted">{t(['Черновик сохраняется на этом устройстве', 'Жоба осы құрылғыда сақталады'])}</span>
          </div>
          <div className="il-btn-row">
            <button type="button" className="b-btn b-btn--paper" onClick={quick} disabled={words < 30}>
              <Zap size={18} aria-hidden="true" /> {t(['Быстрый разбор', 'Жылдам талдау'])}
            </button>
            <button type="button" className="b-btn" onClick={examine} disabled={tooShort || ai.state === 'loading'}>
              {ai.state === 'loading' ? <Loader2 size={18} className="il-spin" aria-hidden="true" /> : <Bot size={18} aria-hidden="true" />}
              {ai.state === 'loading' ? t(['Экзаменатор читает…', 'Емтихан алушы оқып жатыр…']) : t(['AI-экзаменатор', 'AI-емтихан алушы'])}
            </button>
          </div>
          {tooShort && (
            <p className="il-muted">
              {t([`AI-экзаменатор проверяет ответы от ${Math.round(task.minWords * 0.4)} слов.`, `AI-емтихан алушы ${Math.round(task.minWords * 0.4)} сөзден бастап тексереді.`])}
            </p>
          )}
        </div>

        <aside className="il-stack">
          <div className="il-sheet il-stack">
            <h2 className="il-h3">{t(['План ответа', 'Жауап жоспары'])}</h2>
            <ol style={{ margin: 0, paddingLeft: 20, display: 'grid', gap: 8, font: '600 14.5px/1.5 var(--b-font-text)', color: 'var(--b-text-2)' }}>
              {task.plan.map((step, index) => <li key={index}>{t(step)}</li>)}
            </ol>
          </div>
          <div className="il-sheet il-stack">
            <h2 className="il-h3">{t(['Фразы-опоры', 'Тірек тіркестер'])}</h2>
            <p className="il-muted">{t(['Нажми, чтобы вставить в текст', 'Мәтінге қою үшін бас'])}</p>
            <div className="il-stack" style={{ gap: 8 }}>
              {task.starters.map((starter) => (
                <button key={starter} type="button" className="il-starter" lang="en" onClick={() => insert(starter)}>{starter}</button>
              ))}
            </div>
          </div>
        </aside>
      </div>

      {ai.state === 'failed' && (
        <div className="il-note il-note--warn" role="status">
          <AlertTriangle size={16} aria-hidden="true" style={{ verticalAlign: -3, marginRight: 8 }} />
          {t(AI_FAILURE_TEXT[ai.reason])}{' '}
          {ai.reason === 'paywall' && (
            <button type="button" className="il-link" onClick={() => onLocked('AI-экзаменатор Writing')}>{t(['Открыть полный курс', 'Толық курсты ашу'])}</button>
          )}
        </div>
      )}

      {ai.state === 'done' && (
        <section className="il-paper il-step il-stack--lg" data-tone="green">
          <div className="il-row" style={{ gap: 22 }}>
            <div className="il-score" data-tone="green">
              <span>
                {formatBand(ai.feedback.overall)}
                <small>band</small>
              </span>
            </div>
            <div className="il-stack" style={{ flex: 1, minWidth: 220 }}>
              <h2 className="il-card-title">{t(['Оценка AI-экзаменатора', 'AI-емтихан алушының бағасы'])}</h2>
              <p className="il-muted">
                {t([
                  'Оценка выставлена по четырём официальным критериям. Это ориентир для подготовки: настоящий экзаменатор может оценить иначе.',
                  'Баға төрт ресми критерий бойынша қойылды. Бұл — дайындыққа арналған бағдар: нағыз емтихан алушы басқаша бағалауы мүмкін.',
                ])}
              </p>
              {ai.freeLeft !== null && !access && (
                <p className="il-muted">{t([`Бесплатных проверок осталось: ${ai.freeLeft}`, `Қалған тегін тексеру: ${ai.freeLeft}`])}</p>
              )}
            </div>
          </div>
          <div className="il-crit">
            {criteria.map(([name, item]) => (
              <div className="il-crit-row" key={name}>
                <div className="il-crit-band">{formatBand(item.band)}</div>
                <div>
                  <strong lang="en">{name}</strong>
                  <span>{item.comment}</span>
                </div>
              </div>
            ))}
          </div>
          {ai.feedback.strengths.length > 0 && (
            <div className="il-stack">
              <h3 className="il-h3">{t(['Что уже хорошо', 'Не жақсы шыққан'])}</h3>
              <ul className="il-ticks">
                {ai.feedback.strengths.map((item, index) => (
                  <li key={index}><CheckCircle2 aria-hidden="true" /> <span>{item}</span></li>
                ))}
              </ul>
            </div>
          )}
          {ai.feedback.fixes.length > 0 && (
            <div className="il-stack">
              <h3 className="il-h3">{t(['Что исправить', 'Нені түзету керек'])}</h3>
              {ai.feedback.fixes.map((fix, index) => (
                <div className="il-fix" key={index}>
                  <del lang="en">{fix.quote}</del>
                  <ins lang="en">{fix.better}</ins>
                  <span>{fix.issue}</span>
                </div>
              ))}
            </div>
          )}
          {ai.feedback.nextStep && (
            <div className="il-example">
              <strong>{t(['Следующий шаг: ', 'Келесі қадам: '])}</strong>
              {ai.feedback.nextStep}
            </div>
          )}
        </section>
      )}

      {stats && (
        <section className="il-sheet il-step il-stack--lg">
          <div className="il-stack">
            <h2 className="il-h3">{t(['Быстрый разбор', 'Жылдам талдау'])}</h2>
            <p className="il-muted">
              {t([
                'Автоматические проверки структуры и стиля. Они не ставят балл и не видят смысл — для этого есть AI-экзаменатор.',
                'Құрылым мен стильдің автоматты тексерулері. Олар балл қоймайды және мағынаны көрмейді — ол үшін AI-емтихан алушы бар.',
              ])}
            </p>
          </div>
          <ul className="il-checks">
            {stats.checks.map((check, index) => (
              <li key={index} data-ok={check.ok}>
                {check.ok ? <CheckCircle2 aria-hidden="true" /> : <AlertTriangle aria-hidden="true" />}
                <span>
                  {t(check.label)}
                  {check.detail && <small>{t(check.detail)}</small>}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {stats ? (
        <details className="il-details">
          <summary>{t(['Образцовый ответ для сравнения', 'Салыстыруға арналған үлгі жауап'])}</summary>
          <div className="il-stack">
            <p className="il-model" lang="en" style={{ color: 'var(--b-text)' }}>{task.model}</p>
            <p className="il-note">{t(task.modelNote)}</p>
          </div>
        </details>
      ) : (
        <p className="il-note">
          {t([
            'Образцовый ответ откроется после первой проверки твоего текста: сначала своя попытка, потом сравнение.',
            'Үлгі жауап мәтініңді алғаш тексергеннен кейін ашылады: алдымен өз талпынысың, содан кейін салыстыру.',
          ])}
        </p>
      )}
    </div>
  );
}

export function WritingLab({ access, progress, update, onBack, onLocked }: TrainerProps) {
  const { t } = useIeltsLang();
  const [active, setActive] = useState<WritingTask | null>(null);

  if (active) return (
    <PaidItem key={active.id} pack="writing" item={active} onBack={() => setActive(null)} onLocked={onLocked}>
      {(full) => <WritingSession task={full} access={access} update={update} onLocked={onLocked} onExit={() => setActive(null)} />}
    </PaidItem>
  );

  const attempts = (taskId: string) => progress.writing.filter((item) => item.taskId === taskId);

  return (
    <div className="il-view">
      <TopBar onBack={onBack} label="IELTS" />
      <div className="il-stack">
        <h1 className="il-h2">Writing</h1>
        <p className="il-lead">
          {t([
            'Пиши на время с планом и фразами-опорами. Быстрый разбор проверит структуру и стиль, AI-экзаменатор оценит по четырём критериям IELTS.',
            'Жоспар мен тірек тіркестерге сүйеніп, уақытпен жаз. Жылдам талдау құрылым мен стильді тексереді, AI-емтихан алушы IELTS-тің төрт критерийі бойынша бағалайды.',
          ])}
        </p>
      </div>
      {([2, 1] as const).map((kind) => (
        <section className="il-stack" key={kind}>
          <h2 className="il-h3">Task {kind} · {kind === 2 ? t(['эссе, 40 минут', 'эссе, 40 минут']) : t(['отчёт по графику, 20 минут', 'график бойынша есеп, 20 минут'])}</h2>
          <div className="il-setlist">
            {WRITING_TASKS.filter((task) => task.task === kind).map((task) => {
              const open = access || !!task.free;
              const done = attempts(task.id);
              const best = Math.max(0, ...done.map((item) => item.band ?? 0));
              return (
                <button key={task.id} type="button" className="il-set" data-tone="yellow" onClick={() => (open ? setActive(task) : onLocked())}>
                  <div className="il-row">
                    {task.free ? <FreeChip t={t} /> : !access && <LockChip t={t} />}
                    <span className="il-chip">{t(task.kind)}</span>
                  </div>
                  <strong lang="en" style={{ fontSize: 15, lineHeight: 1.45 }}>{task.prompt.length > 150 ? `${task.prompt.slice(0, 147)}…` : task.prompt}</strong>
                  <span className="il-muted">
                    {done.length
                      ? `${t(['Попыток:', 'Талпыныс:'])} ${done.length}${best ? ` · band ${formatBand(best)}` : ''}`
                      : t(['Ещё не писал', 'Әлі жазылмаған'])}
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}
