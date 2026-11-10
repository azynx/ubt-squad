import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, RotateCcw } from 'lucide-react';
import { useIeltsLang } from './i18n';
import type { Lesson, Tone } from './types';
import { ExerciseView, Rich, TopBar } from './ui';

const CARD_TONES: Tone[] = ['yellow', 'pink', 'green', 'blue'];

/**
 * One lesson: theory cards, then practice with an explanation after every
 * answer, then the result. `onComplete` fires once per run with the share of
 * first answers that were right.
 */
export function IeltsLessonPlayer({
  lesson, onExit, onComplete, nextTitle, onNext,
}: {
  lesson: Lesson;
  onExit: () => void;
  onComplete: (score: number) => void;
  nextTitle?: string;
  onNext?: () => void;
}) {
  const { t } = useIeltsLang();
  const [run, setRun] = useState(0);
  const [step, setStep] = useState(0);
  const [results, setResults] = useState<boolean[]>([]);
  const reported = useRef(-1);

  const cards = lesson.cards.length;
  const total = cards + lesson.practice.length;
  const finished = step >= total;
  const inPractice = step >= cards && !finished;
  const practiceIndex = step - cards;
  const answered = inPractice && results.length > practiceIndex;
  const canAdvance = !finished && (!inPractice || answered);
  const right = results.filter(Boolean).length;
  const score = lesson.practice.length ? right / lesson.practice.length : 1;

  useEffect(() => {
    if (!finished || reported.current === run) return;
    reported.current = run;
    onComplete(score);
  }, [finished, run, score, onComplete]);

  const advance = () => canAdvance && setStep((current) => current + 1);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Enter') return;
      const target = event.target as HTMLElement | null;
      if (target && /^(INPUT|TEXTAREA|BUTTON|A|SELECT)$/.test(target.tagName)) return;
      if (canAdvance) setStep((current) => current + 1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [canAdvance]);

  const restart = () => {
    setResults([]);
    setStep(0);
    setRun((current) => current + 1);
  };

  const card = !finished && !inPractice ? lesson.cards[step] : null;

  return (
    <div className="il-view">
      <TopBar onBack={onExit} label={t(['К курсу', 'Курсқа'])}>
        <span className="il-chip il-chip--paper">{lesson.cefr}</span>
      </TopBar>

      <div className="il-player">
        <div className="il-stack">
          <p className="b-kicker">
            {finished
              ? t(['Итог урока', 'Сабақ қорытындысы'])
              : inPractice
                ? `${t(['Практика', 'Практика'])} ${practiceIndex + 1} / ${lesson.practice.length}`
                : `${t(['Теория', 'Теория'])} ${step + 1} / ${cards}`}
          </p>
          <div className="il-steps" aria-hidden="true">
            {Array.from({ length: total }, (_, index) => (
              <i key={index} data-on={index < step ? 'done' : index === step ? 'now' : undefined} />
            ))}
          </div>
          <h1 className="il-h3">{t(lesson.title)}</h1>
        </div>

        {card && (
          <article className="il-paper il-step il-stack--lg" key={`card-${run}-${step}`} data-tone={card.tone || CARD_TONES[step % CARD_TONES.length]}>
            <h2 className="il-card-title">{t(card.title)}</h2>
            <Rich text={t(card.body)} />
            {card.example && <div className="il-example" lang="en">{card.example}</div>}
          </article>
        )}

        {inPractice && (
          <section className="il-sheet il-step" key={`practice-${run}-${step}`}>
            <ExerciseView
              exercise={lesson.practice[practiceIndex]}
              onResult={(correct) => setResults((current) => (current.length > practiceIndex ? current : [...current, correct]))}
            />
          </section>
        )}

        {finished && (
          <section className="il-paper il-step il-stack--lg" data-tone={score >= 0.75 ? 'green' : 'yellow'} key={`result-${run}`}>
            <div className="il-row" style={{ gap: 22 }}>
              <div className="il-score" data-tone={score >= 0.75 ? 'green' : 'yellow'}>
                <span>
                  {right}/{lesson.practice.length}
                  <small>{t(['верно', 'дұрыс'])}</small>
                </span>
              </div>
              <div className="il-stack" style={{ flex: 1, minWidth: 220 }}>
                <h2 className="il-card-title">
                  {score >= 0.75
                    ? t(['Урок пройден', 'Сабақ өтілді'])
                    : t(['Урок пройден, но стоит повторить', 'Сабақ өтілді, бірақ қайталаған жөн'])}
                </h2>
                <p className="il-muted">
                  {score >= 0.75
                    ? t(['Закрепи стратегию в тренажёре, пока она свежая.', 'Стратегияны ұмытпай тұрып, тренажёрде бекіт.'])
                    : t(['Перечитай карточки и пройди практику ещё раз: ошибки покажут, что именно осталось непонятным.', 'Карточкаларды қайта оқып, практиканы тағы бір өт: қателер нақты не түсініксіз қалғанын көрсетеді.'])}
                </p>
              </div>
            </div>
            <div className="il-example">
              <strong>{t(['Запомни: ', 'Есте сақта: '])}</strong>
              {t(lesson.takeaway)}
            </div>
            <div className="il-btn-row">
              {onNext && (
                <button type="button" className="b-btn" onClick={onNext}>
                  {t(['Следующий урок', 'Келесі сабақ'])} <ArrowRight size={18} aria-hidden="true" />
                </button>
              )}
              <button type="button" className="b-btn b-btn--paper" onClick={onExit}>
                {t(['К курсу', 'Курсқа'])}
              </button>
              <button type="button" className="b-btn b-btn--ghost" onClick={restart}>
                <RotateCcw size={16} aria-hidden="true" /> {t(['Пройти заново', 'Қайта өту'])}
              </button>
            </div>
            {onNext && nextTitle && (
              <p className="il-muted">
                {t(['Дальше:', 'Әрі қарай:'])} {nextTitle}
              </p>
            )}
          </section>
        )}

        {!finished && (
          <div className="il-foot">
            <button type="button" className="il-link" disabled={step === 0} style={{ visibility: step === 0 || inPractice ? 'hidden' : 'visible' }} onClick={() => setStep((current) => Math.max(0, current - 1))}>
              {t(['Назад', 'Артқа'])}
            </button>
            <button type="button" className="b-btn" disabled={!canAdvance} onClick={advance}>
              {inPractice
                ? practiceIndex === lesson.practice.length - 1
                  ? t(['Завершить урок', 'Сабақты аяқтау'])
                  : t(['Дальше', 'Әрі қарай'])
                : step === cards - 1
                  ? t(['К практике', 'Практикаға'])
                  : t(['Понятно, дальше', 'Түсінікті, әрі қарай'])}
              <ArrowRight size={18} aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
