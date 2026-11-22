import React, { useMemo, useState } from 'react';
import { Check, Flame, Infinity as InfinityIcon } from 'lucide-react';
import { getQuestion, grade } from '../bank';
import { ALL_SKILLS, BENCHMARK, DOMAINS, SECTION_NAME, SKILL_NAME } from '../blueprint';
import { MARGIN } from '../data/margins';
import { WORD_LIST } from '../data/vocab';
import { useSatText } from '../i18n';
import { dailyKey, pickNext, reviewQueue } from '../practice';
import { activity, estimateSection, masteryBySkill, type Mastery } from '../progress';
import type { SatProgress, SkillId } from '../types';
import type { UpdateSat } from '../useSatProgress';
import { AnswerArea, Stimulus, useCrossOut } from '../ui/QuestionBody';
import { MarginNote } from '../ui/Rex';
import { Rich } from '../ui/RichText';

export interface TodayActions {
  endless: () => void;
  placement: () => void;
  review: () => void;
  daily: () => void;
  skill: (skill: SkillId) => void;
  words: () => void;
}

/** The first thing on the page is a real question, not a description of questions. */
function Warmup({ progress, update, endless }: { progress: SatProgress; update: UpdateSat; endless: () => void }) {
  const { t } = useSatText();
  // Fixed for the visit: answering must not swap the question under the student.
  const [question] = useState(() => {
    const picked = pickNext(progress, { skill: Math.random() < 0.5 ? 'words' : 'linear1', difficulty: 1 }, new Set());
    // One tap answers here, so a typed question is asked as multiple choice.
    return picked.options ? picked : getQuestion(picked.id.replace(/\.x$/, '')) ?? picked;
  });
  const [value, setValue] = useState('');
  const [ok, setOk] = useState<boolean | null>(null);
  const [crossed, cross] = useCrossOut(question.id);

  const answer = (next: string) => {
    if (ok !== null) return;
    setValue(next);
    if (!question.options) return;
    const right = grade(question, next);
    setOk(right);
    update((current) => ({ ...current, attempts: [...current.attempts, { q: question.id, at: Date.now(), ok: right, a: next, ms: 0, mode: 'warmup' }] }));
  };

  return (
    <section className="st-warmup" aria-labelledby="sat-warmup">
      <h2 id="sat-warmup">{t('warmup')}</h2>
      <Stimulus question={question} />
      <p className="st-stem" lang="en"><Rich text={question.stem} /></p>
      <AnswerArea question={question} value={value} onChange={answer} crossed={crossed} onCross={cross} verdict={ok === null ? undefined : { ok }} />
      {ok !== null && (
        <div className="st-warmup-done" role="status">
          <p lang="en"><b>{ok ? t('right') : t('wrong')}.</b> <Rich text={question.explain} /></p>
          <button type="button" className="st-btn" onClick={endless}>{t('warmupMore')}</button>
        </div>
      )}
    </section>
  );
}

function Ruler({ progress }: { progress: SatProgress }) {
  const { t } = useSatText();
  const rw = useMemo(() => estimateSection(progress, 'rw'), [progress]);
  const math = useMemo(() => estimateSection(progress, 'math'), [progress]);
  const at = (score: number) => `${((score - 400) / 1200) * 100}%`;
  const both = rw && math ? { score: rw.score + math.score, low: rw.low + math.low, high: rw.high + math.high } : null;

  return (
    <section className="st-block st-ruler-block" aria-labelledby="sat-ruler">
      <h2 id="sat-ruler">{t('ruler')}</h2>
      {both && (
        <p className="st-ruler-score">
          <b>{both.score}</b>
          <span>{t('range')} {both.low}–{both.high}</span>
        </p>
      )}
      <div className="st-ruler" role="img" aria-label={both ? `${both.score}, ${t('target')} ${progress.profile.target}` : t('rulerEmpty')}>
        {Array.from({ length: 25 }, (_, i) => 400 + i * 50).map((score) => (
          <i key={score} data-major={score % 200 === 0} style={{ left: at(score) }}>
            {score % 200 === 0 && <span>{score}</span>}
          </i>
        ))}
        {both && <span className="st-ruler-range" style={{ left: at(both.low), width: `${((both.high - both.low) / 1200) * 100}%` }} />}
        {both && <span className="st-ruler-now" style={{ left: at(both.score) }} />}
        <span className="st-ruler-target" style={{ left: at(Math.max(400, progress.profile.target)) }}>
          <em className="st-hand">{t('target')}</em>
        </span>
      </div>
      <div className="st-ruler-sections">
        {([['rw', rw], ['math', math]] as const).map(([section, value]) => (
          <p key={section}>
            <span lang="en">{SECTION_NAME[section]}</span>
            <b>{value ? value.score : '–'}</b>
            {value && <small>{t('benchmark')}: {BENCHMARK[section]}</small>}
          </p>
        ))}
      </div>
      <p className="st-muted">{both ? t('estimateNote') : t('rulerEmpty')}</p>
    </section>
  );
}

function SkillMap({ mastery, onSkill }: { mastery: Map<SkillId, Mastery>; onSkill: (skill: SkillId) => void }) {
  const { t } = useSatText();
  return (
    <section className="st-block" aria-labelledby="sat-skills">
      <h2 id="sat-skills">{t('skillMap')}</h2>
      <p className="st-muted">{t('skillMapText')}</p>
      <div className="st-domains">
        {DOMAINS.map((domain) => (
          <div key={domain.id} className="st-domain" data-section={domain.section}>
            <h3 lang="en">{domain.name}<small>{Math.round(domain.share * 100)}%</small></h3>
            <ul>
              {domain.skills.map((skill) => {
                const value = mastery.get(skill);
                // Five bubbles; none is filled without answers behind it.
                const filled = value ? Math.max(1, Math.round(value.level * 5)) : 0;
                return (
                  <li key={skill}>
                    <button type="button" onClick={() => onSkill(skill)}>
                      <span lang="en">{SKILL_NAME[skill]}</span>
                      <span className="st-fill" aria-label={value ? `${value.right}/${value.count}` : t('notTried')}>
                        {[1, 2, 3, 4, 5].map((n) => <i key={n} data-on={n <= filled} />)}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}

export function Today({ progress, update, actions }: { progress: SatProgress; update: UpdateSat; actions: TodayActions }) {
  const { t } = useSatText();
  const now = Date.now();
  const day = useMemo(() => activity(progress), [progress]);
  const mastery = useMemo(() => masteryBySkill(progress), [progress]);
  const [joke] = useState(() => MARGIN.idle[Math.floor(Math.random() * MARGIN.idle.length)]);
  const due = reviewQueue(progress, now, 99).length;
  const goal = progress.profile.dailyGoal;

  const weakest = useMemo(
    () => ALL_SKILLS.filter((skill) => (mastery.get(skill)?.count ?? 0) >= 2).sort((a, b) => mastery.get(a)!.level - mastery.get(b)!.level)[0],
    [mastery],
  );
  const placed = progress.mocks.length > 0 || progress.attempts.filter((attempt) => attempt.mode === 'placement').length >= 16;
  const dailyToday = progress.attempts.filter((attempt) => attempt.mode === 'daily' && dailyKey(attempt.at) === dailyKey(now)).length >= 5;
  const cards = WORD_LIST.filter((word) => !progress.cards[word.word] || progress.cards[word.word].due <= now).length;

  const tasks = [
    !placed && { id: 'placement', title: t('taskPlacement'), text: t('taskPlacementText'), run: actions.placement, done: false },
    due > 0 && { id: 'review', title: t('taskReview'), text: `${due} ${t('taskReviewText')}`, run: actions.review, done: false },
    weakest && { id: 'weak', title: t('taskWeak'), text: SKILL_NAME[weakest], run: () => actions.skill(weakest), done: false },
    { id: 'daily', title: t('taskDaily'), text: t('taskDailyText'), run: actions.daily, done: dailyToday },
    cards > 0 && { id: 'words', title: t('taskWords'), text: `${Math.min(cards, 10)} ${t('taskWordsText')}`, run: actions.words, done: false },
  ].filter((task): task is Exclude<typeof task, false | undefined | '' | 0> => !!task);

  return (
    <div className="st-page st-today">
      <div className="st-today-main">
        <Warmup progress={progress} update={update} endless={actions.endless} />
        <section className="st-endless">
          <button type="button" className="st-btn st-btn--big" onClick={actions.endless}>
            <InfinityIcon aria-hidden="true" />
            {t('endless')}
          </button>
          <p>{t('endlessText')}</p>
        </section>
      </div>

      <aside className="st-today-side">
        <section className="st-todo" aria-labelledby="sat-today">
          <header>
            <h2 id="sat-today">{t('todayPage')}</h2>
            {day.streak > 0 && (
              <p className="st-streak"><Flame aria-hidden="true" /><b>{day.streak}</b> {t('streak')}</p>
            )}
          </header>
          <div className="st-goal">
            <progress max={goal} value={Math.min(day.today, goal)} aria-label={t('goalLine')} />
            <p>
              <b>{day.today}</b> /{' '}
              <select
                value={goal}
                aria-label={t('goalSetting')}
                onChange={(event) => {
                  const dailyGoal = Number(event.target.value);
                  update((current) => ({ ...current, profile: { ...current.profile, dailyGoal, at: Date.now() } }));
                }}
              >
                {[...new Set([10, 20, 30, 50, goal])].sort((a, b) => a - b).map((n) => <option key={n} value={n}>{n}</option>)}
              </select>{' '}
              {t('goalLine')}
            </p>
          </div>
          <ul>
            {tasks.map((task) => (
              <li key={task.id} data-done={task.done}>
                <button type="button" onClick={task.run}>
                  <span className="st-checkbox" aria-hidden="true">{task.done && <Check />}</span>
                  <span className="st-todo-text"><b>{task.title}</b><small>{task.text}</small></span>
                  <span className="st-todo-go">{task.done ? t('done') : t('start')}</span>
                </button>
              </li>
            ))}
          </ul>
        </section>
        <MarginNote text={joke} mood={day.today >= goal ? 'proud' : 'calm'} size={104} />
      </aside>

      <Ruler progress={progress} />
      <SkillMap mastery={mastery} onSkill={actions.skill} />
    </div>
  );
}
