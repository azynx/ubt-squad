import React, { useMemo } from 'react';
import { getQuestion } from '../bank';
import { SKILL_NAME } from '../blueprint';
import { useSatText } from '../i18n';
import { reviewQueue } from '../practice';
import { mistakesOf } from '../progress';
import type { MissReason, SatProgress } from '../types';
import { MarginNote } from '../ui/Rex';
import { Rich } from '../ui/RichText';

const REASONS: MissReason[] = ['concept', 'careless', 'trap', 'time'];

export function ReviewPage({ progress, onReview }: { progress: SatProgress; onReview: (ids: string[]) => void }) {
  const { t, day } = useSatText();
  const now = Date.now();
  const mistakes = useMemo(() => mistakesOf(progress).filter((mistake) => getQuestion(mistake.q)), [progress]);
  const due = reviewQueue(progress, now);
  const tally = REASONS.map((reason) => ({ reason, count: Object.values(progress.reasons).filter((item) => item.reason === reason).length }));
  const most = Math.max(1, ...tally.map((item) => item.count));

  return (
    <div className="st-page">
      <header className="st-page-head">
        <h2>{t('reviewTitle')}</h2>
        <p>{t('reviewText')}</p>
      </header>

      {mistakes.length === 0 ? (
        <MarginNote text={t('noMistakes')} mood="proud" size={130} />
      ) : (
        <>
          <div className="st-review-top">
            {due.length ? (
              <button type="button" className="st-btn st-btn--big" onClick={() => onReview(due)}>{t('reviewNow')} ({due.length})</button>
            ) : (
              <p className="st-muted">{t('noneDue')}</p>
            )}
            {tally.some((item) => item.count > 0) && (
              <div className="st-patterns">
                <h3>{t('patterns')}</h3>
                {tally.map(({ reason, count }) => (
                  <p key={reason}>
                    <span>{t(reason)}</span>
                    <i style={{ width: `${(count / most) * 100}%` }} />
                    <b>{count}</b>
                  </p>
                ))}
              </div>
            )}
          </div>

          <ul className="st-mistakes">
            {mistakes.map((mistake) => {
              const question = getQuestion(mistake.q)!;
              return (
                <li key={mistake.q} data-blind={mistake.blindSpot}>
                  <button type="button" onClick={() => onReview([mistake.q])}>
                    <span className="st-fill" aria-hidden="true">{[1, 2, 3].map((n) => <i key={n} data-on={n <= mistake.box} />)}</span>
                    <span className="st-mistake-text" lang="en">
                      <b>{SKILL_NAME[question.skill]}</b>
                      <span><Rich text={question.passage ?? question.stem} /></span>
                    </span>
                    <small>
                      {mistake.blindSpot && <em>{t('blindSpot')}</em>}
                      {mistake.due <= now ? t('dueNow') : `${t('dueOn')} ${day(new Date(mistake.due).toISOString().slice(0, 10))}`}
                    </small>
                  </button>
                </li>
              );
            })}
          </ul>
        </>
      )}
    </div>
  );
}
