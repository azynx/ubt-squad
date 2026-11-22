import React, { useState } from 'react';
import { ExternalLink } from 'lucide-react';
import { getQuestion, grade, keyText } from '../bank';
import { OFFICIAL, SECTION_NAME, SKILL_NAME, TEST } from '../blueprint';
import type { ExamState } from '../exam';
import { useSatText } from '../i18n';
import type { MockResult, SatProgress } from '../types';
import { Layer } from '../ui/Layer';
import { Stimulus } from '../ui/QuestionBody';
import { Rex } from '../ui/Rex';
import { Rich } from '../ui/RichText';

function facts(size: 'full' | 'mini') {
  const { modules, breakSeconds } = TEST[size];
  return {
    questions: (modules.rw.questions + modules.math.questions) * 2,
    minutes: ((modules.rw.seconds + modules.math.seconds) * 2) / 60,
    rest: breakSeconds / 60,
  };
}

interface Props {
  progress: SatProgress;
  saved: ExamState | null;
  onStart: (size: 'full' | 'mini') => void;
  onResume: () => void;
  onDiscard: () => void;
}

export function MockPage({ progress, saved, onStart, onResume, onDiscard }: Props) {
  const { t, day } = useSatText();
  return (
    <div className="st-page">
      <header className="st-page-head">
        <h2>{t('mockTitle')}</h2>
        <p>{t('mockText')}</p>
      </header>

      {saved && (
        <div className="st-resume">
          <b>{t('resume')}</b>
          <div className="st-actions">
            <button type="button" className="st-btn" onClick={onResume}>{t('start')}</button>
            <button type="button" className="st-btn st-btn--plain" onClick={onDiscard}>{t('discard')}</button>
          </div>
        </div>
      )}

      <div className="st-tests">
        {(['full', 'mini'] as const).map((size) => {
          const info = facts(size);
          return (
            <section key={size} className="st-test" data-size={size}>
              <h3>{t(size)}</h3>
              <p className="st-test-time"><b>{info.minutes}</b> {t('minutesWord')}</p>
              <table className="st-table">
                <tbody>
                  {(['rw', 'math'] as const).map((section) => (
                    <tr key={section}>
                      <th scope="row" lang="en">{SECTION_NAME[section]}</th>
                      <td>2 × {TEST[size].modules[section].questions}</td>
                      <td>2 × {TEST[size].modules[section].seconds / 60} min</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <p className="st-muted">{info.questions} {t('questionsWord')}, {info.rest} {t('breakWord')}</p>
              <button type="button" className={`st-btn${size === 'mini' ? ' st-btn--plain' : ''}`} disabled={!!saved} onClick={() => onStart(size)}>
                {t('startMock')}
              </button>
            </section>
          );
        })}
      </div>

      <section className="st-block">
        <h3>{t('history')}</h3>
        {progress.mocks.length ? (
          <ol className="st-history">
            {[...progress.mocks].reverse().map((mock) => (
              <li key={mock.id}>
                <b>{mock.rw + mock.math}</b>
                <span>RW {mock.rw}, Math {mock.math}</span>
                <small>{day(new Date(mock.at).toISOString().slice(0, 10), true)}, {t(mock.size)}, {mock.correct}/{mock.total}</small>
              </li>
            ))}
          </ol>
        ) : (
          <p className="st-muted">{t('noMocks')}</p>
        )}
      </section>

      <a className="st-link" href={OFFICIAL.bluebook} target="_blank" rel="noopener noreferrer">
        <ExternalLink aria-hidden="true" />
        {t('official')}
      </a>
    </div>
  );
}

export function MockReport({ state, result, onClose }: { state: ExamState; result: MockResult; onClose: () => void }) {
  const { t } = useSatText();
  const [onlyWrong, setOnlyWrong] = useState(true);
  return (
    <Layer label={t('scoreTitle')} onClose={onClose}>
      {(close) => (
        <div className="st-scroll">
          <div className="st-report">
            <header className="st-report-head">
              <Rex mood={result.rw + result.math >= 1200 ? 'proud' : 'focus'} size={130} />
              <div>
                <h2>{t('scoreTitle')}</h2>
                <p className="st-report-total">{result.rw + result.math}</p>
                <p className="st-muted">{t('estimateNote')}</p>
              </div>
            </header>
            <div className="st-report-sections">
              {(['rw', 'math'] as const).map((section) => (
                <p key={section}>
                  <span lang="en">{SECTION_NAME[section]}</span>
                  <b>{result[section]}</b>
                  <small>{t(result.route[section])}</small>
                </p>
              ))}
            </div>
            <div className="st-report-filter">
              <h3>{t('reviewAnswers')}</h3>
              <label>
                <input type="checkbox" checked={onlyWrong} onChange={(event) => setOnlyWrong(event.target.checked)} />
                {t('onlyWrong')}
              </label>
            </div>
            {state.modules.map((module, m) => (
              <section key={m} className="st-block">
                <h4>{SECTION_NAME[module.section]}, {t('module')} {(m % 2) + 1}</h4>
                {module.ids.map((id, i) => {
                  const question = getQuestion(id)!;
                  const given = module.answers[id];
                  const ok = grade(question, given);
                  if (onlyWrong && ok) return null;
                  return (
                    <details key={id} className="st-answer">
                      <summary>
                        <span className="st-tick" data-ok={ok} aria-hidden="true" />
                        <span lang="en">{i + 1}. {SKILL_NAME[question.skill]}</span>
                        <b>{given || '–'}</b>
                      </summary>
                      <Stimulus question={question} />
                      <p className="st-stem" lang="en"><Rich text={question.stem} /></p>
                      <p lang="en">
                        <b>{question.options ? `${question.answer}. ` : ''}</b>
                        <Rich text={keyText(question)} />
                      </p>
                      <p className="st-explain" lang="en"><Rich text={question.explain} /></p>
                    </details>
                  );
                })}
              </section>
            ))}
            <button type="button" className="st-btn" onClick={close}>{t('backHome')}</button>
          </div>
        </div>
      )}
    </Layer>
  );
}
