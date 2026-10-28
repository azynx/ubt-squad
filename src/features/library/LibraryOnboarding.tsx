import React, { useState } from 'react';
import { Check } from 'lucide-react';
import { AnimatePresence, m, useReducedMotion } from '../../design/motion/Motion';
import { BookCover } from './BookCover';
import { LIBRARY_BOOKS, type BookId } from './books';
import { LEVELS, WEEK_DAYS, WEEK_DAY_NAMES, type LibraryPlan, type SelfLevel } from './libraryPlan';

const STEPS = ['Пән', 'Уақыт', 'Демалыс', 'Деңгей'];
const MINUTES = [15, 30, 45, 60];

/**
 * First visit: four calm questions instead of a test. The answers only set up
 * the shelf and the daily plan; everything can be changed later.
 */
export function LibraryOnboarding({ initial, onDone, onSkip }: { initial: LibraryPlan | null; onDone: (plan: LibraryPlan) => void; onSkip: () => void }) {
  const reduce = useReducedMotion();
  const [step, setStep] = useState(0);
  const [mainBook, setMainBook] = useState<BookId | null>(initial?.mainBook ?? null);
  const [minutes, setMinutes] = useState(initial?.minutes ?? 30);
  const [restDays, setRestDays] = useState<number[]>(initial?.restDays ?? [6]);
  const [levels, setLevels] = useState<Partial<Record<BookId, SelfLevel>>>(initial?.levels ?? {});

  const canNext = step !== 0 || mainBook !== null;
  const last = step === STEPS.length - 1;

  const toggleDay = (day: number) => setRestDays(days => (days.includes(day) ? days.filter(d => d !== day) : [...days, day].sort()));

  const next = () => {
    if (!last) return setStep(s => s + 1);
    onDone({ mainBook: mainBook!, minutes, restDays, levels, savedAt: new Date().toISOString() });
  };

  return (
    <section className="lb-quiz" aria-labelledby="lb-quiz-q">
      <div className="lb-quiz-card">
        <ol className="lb-quiz-steps" aria-label="Қадамдар">
          {STEPS.map((label, i) => (
            <li key={label} data-state={i < step ? 'done' : i === step ? 'now' : 'next'} aria-current={i === step ? 'step' : undefined}>
              {i < step ? <Check size={13} strokeWidth={3} /> : i + 1}
              <span>{label}</span>
            </li>
          ))}
        </ol>

        <AnimatePresence mode="wait" initial={false}>
          <m.div
            key={step}
            className="lb-quiz-body"
            initial={reduce ? { opacity: 0 } : { opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, x: -24 }}
            transition={{ duration: 0.22 }}
          >
            {step === 0 && (
              <>
                <h2 id="lb-quiz-q">Қай пәнге көбірек көңіл бөлгің келеді?</h2>
                <p className="lb-quiz-hint">Бұл кітап сөреде бірінші тұрады. Басқа кітаптарды да кез келген уақытта оқи аласың.</p>
                <div className="lb-quiz-books" role="radiogroup" aria-label="Негізгі пән">
                  {LIBRARY_BOOKS.map(book => (
                    <button key={book.id} type="button" role="radio" aria-checked={mainBook === book.id} className="lb-quiz-book" onClick={() => setMainBook(book.id)}>
                      <BookCover id={book.id} title={book.title} />
                      <span className="lb-quiz-book-name">{book.title}</span>
                    </button>
                  ))}
                </div>
              </>
            )}

            {step === 1 && (
              <>
                <h2 id="lb-quiz-q">Күніне қанша уақыт оқи аласың?</h2>
                <p className="lb-quiz-hint">Аз болса да күн сайын оқыған жақсы. Кейін өзгертуге болады.</p>
                <p className="lb-pledge">
                  Мен күніне
                  <span className="lb-pledge-num">{minutes}</span>
                  минут оқимын
                </p>
                <div className="lb-chips" role="radiogroup" aria-label="Минут">
                  {MINUTES.map(min => (
                    <button key={min} type="button" role="radio" aria-checked={minutes === min} className="lb-chip" onClick={() => setMinutes(min)}>
                      {min} минут
                    </button>
                  ))}
                </div>
              </>
            )}

            {step === 2 && (
              <>
                <h2 id="lb-quiz-q">Қай күндері демаласың?</h2>
                <p className="lb-quiz-hint">Демалыс та жоспардың бөлігі. Бұл күндері жоспар тапсырма бермейді.</p>
                <div className="lb-days" role="group" aria-label="Демалыс күндері">
                  {WEEK_DAYS.map((day, i) => (
                    <button key={day} type="button" aria-pressed={restDays.includes(i)} aria-label={WEEK_DAY_NAMES[i]} className="lb-day" onClick={() => toggleDay(i)}>
                      {day}
                    </button>
                  ))}
                </div>
                <button type="button" className="lb-link" aria-pressed={restDays.length === 0} onClick={() => setRestDays([])}>
                  Демалыссыз оқимын
                </button>
              </>
            )}

            {step === 3 && (
              <>
                <h2 id="lb-quiz-q">Әр пәннен өзіңді қалай бағалайсың?</h2>
                <p className="lb-quiz-hint">Тест жоқ. Өз сезіміңді айт, кейін бәрін өзгерте аласың.</p>
                <div className="lb-levels">
                  {LIBRARY_BOOKS.map(book => (
                    <fieldset key={book.id} className="lb-level-row" data-book={book.id}>
                      <legend>{book.title}</legend>
                      <div className="lb-chips">
                        {LEVELS.map(level => (
                          <button
                            key={level.id}
                            type="button"
                            aria-pressed={levels[book.id] === level.id}
                            className="lb-chip"
                            onClick={() => setLevels(prev => ({ ...prev, [book.id]: level.id }))}
                          >
                            {level.label}
                          </button>
                        ))}
                      </div>
                    </fieldset>
                  ))}
                </div>
              </>
            )}
          </m.div>
        </AnimatePresence>

        <div className="lb-quiz-actions">
          {step === 0 ? (
            <button type="button" className="lb-link" onClick={onSkip}>
              Кейін толтырамын
            </button>
          ) : (
            <button type="button" className="lb-link" onClick={() => setStep(s => s - 1)}>
              Артқа
            </button>
          )}
          <button type="button" className="b-btn" disabled={!canNext} onClick={next}>
            {last ? 'Жоспарды сақтау' : 'Келесі'}
          </button>
        </div>
      </div>
    </section>
  );
}
