import React, { useEffect, useRef, useState } from 'react';
import { BookOpen, Check, Volume2 } from 'lucide-react';
import { BOOK, type BookChapter } from '../data/book';
import { useIeltsLang } from '../i18n';
import { speakText, type SpeakHandle } from '../speech';
import { ChoiceOptions, FreeChip, LockChip, TopBar } from '../ui';
import type { TrainerProps } from './shared';
import { PaidItem } from '../PaidItem';
import { FREE_CHAPTERS } from '../paidSpec';

const KEY = 'ielts-book-v1';
type BookState = Record<string, string>; // chapter id → date it was finished

const readState = (): BookState => {
  try { return JSON.parse(localStorage.getItem(KEY) ?? '{}') as BookState; } catch { return {}; }
};
const writeState = (state: BookState) => {
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* storage blocked: progress lives for this visit only */ }
};
const todayIso = () => new Date().toISOString().slice(0, 10);

function ChapterView({ chapter, number, onDone, onExit, nextTitle, onNext }: {
  chapter: BookChapter; number: number; onDone: (score: number) => void; onExit: () => void; nextTitle?: string; onNext?: () => void;
}) {
  const { t, lang } = useIeltsLang();
  const [picked, setPicked] = useState<Record<number, number>>({});
  const [checked, setChecked] = useState(false);
  const [reading, setReading] = useState<number | null>(null);
  const voice = useRef<SpeakHandle | null>(null);
  const stop = () => { voice.current?.cancel(); voice.current = null; setReading(null); };
  useEffect(() => () => voice.current?.cancel(), []);
  const score = chapter.questions.filter((q, i) => picked[i] === q.answer).length;
  const all = chapter.questions.every((_, i) => picked[i] !== undefined);

  const read = (index: number) => {
    const same = reading === index;
    stop();
    if (same) return;
    setReading(index);
    voice.current = speakText(chapter.paragraphs[index], { rate: 0.9, onEnd: () => setReading((r) => (r === index ? null : r)) });
  };

  return (
    <div className="il-view">
      <TopBar onBack={() => { stop(); onExit(); }} label={BOOK.title} />
      <article className="il-paper il-stack--lg il-player" data-tone="blue">
        <p className="b-kicker">{chapter.cefr} · {t(['Глава', 'Тарау'])} {number}/{BOOK.chapters.length}</p>
        <h1 className="il-card-title" lang="en">{chapter.title}</h1>
        {chapter.paragraphs.map((text, index) => (
          <div key={index} className="il-book-par">
            <p lang="en">{text}</p>
            <button type="button" className="il-link" onClick={() => read(index)} aria-pressed={reading === index}>
              <Volume2 size={14} aria-hidden="true" style={{ verticalAlign: -2, marginRight: 6 }} />
              {reading === index ? t(['Остановить', 'Тоқтату']) : t(['Послушать абзац', 'Абзацты тыңдау'])}
            </button>
          </div>
        ))}
      </article>

      <section className="il-paper il-stack" data-tone="yellow">
        <h2 className="il-h3">{t(['Словарик главы', 'Тарау сөздігі'])}</h2>
        <dl className="il-glossary">
          {chapter.glossary.map(([en, ru, kk]) => (
            <div key={en}><dt lang="en">{en}</dt><dd>{lang === 'ru' ? ru : kk}</dd></div>
          ))}
        </dl>
      </section>

      <section className="il-paper il-stack" data-tone="green">
        <h2 className="il-h3">{t(['Проверь понимание', 'Түсінгеніңді тексер'])}</h2>
        {chapter.questions.map((q, i) => (
          <div key={i} className="il-stack">
            <p lang="en"><strong>{i + 1}. {q.question}</strong></p>
            <ChoiceOptions options={q.options} picked={picked[i] ?? null} answer={q.answer} revealed={checked}
              onPick={(value) => setPicked((current) => ({ ...current, [i]: value }))} t={t} />
            {checked && <p className="il-muted">{t(q.why)}</p>}
          </div>
        ))}
        <div className="il-btn-row">
          {!checked ? (
            <button type="button" className="b-btn" disabled={!all} onClick={() => { setChecked(true); onDone(score); }}>
              {t(['Проверить', 'Тексеру'])}
            </button>
          ) : (
            <>
              <span className="il-chip il-chip--paper"><Check size={14} aria-hidden="true" /> {score}/{chapter.questions.length}</span>
              {onNext ? (
                <button type="button" className="b-btn" onClick={onNext}>{t(['Следующая глава', 'Келесі тарау'])}: {nextTitle}</button>
              ) : (
                <button type="button" className="b-btn" onClick={onExit}>{t(['К оглавлению', 'Мазмұнға'])}</button>
              )}
            </>
          )}
        </div>
      </section>
    </div>
  );
}

/** «Книга»: a graded reader, one chapter a day, with audio, a glossary and questions. */
export function BookReader({ access, update, onBack, onLocked }: TrainerProps) {
  const { t } = useIeltsLang();
  const [state, setState] = useState<BookState>(readState);
  const [open, setOpen] = useState<number | null>(null);
  const done = BOOK.chapters.filter((chapter) => state[chapter.id]).length;
  const readToday = Object.values(state).includes(todayIso());
  const nextIndex = BOOK.chapters.findIndex((chapter) => !state[chapter.id]);
  const canOpen = (index: number) => access || index < FREE_CHAPTERS;

  if (open !== null) {
    const chapter = BOOK.chapters[open];
    const after = open + 1 < BOOK.chapters.length ? open + 1 : null;
    return (
      <PaidItem key={chapter.id} pack="book" item={chapter} onBack={() => setOpen(null)} onLocked={onLocked}>
      {(full) => <ChapterView chapter={full} number={open + 1} onExit={() => setOpen(null)}
        nextTitle={after !== null ? BOOK.chapters[after].title.replace(/^Chapter \d+\.\s*/, '') : undefined}
        onNext={after !== null ? () => (canOpen(after) ? setOpen(after) : onLocked()) : undefined}
        onDone={(score) => {
          const first = !state[chapter.id];
          const next = { ...state, [chapter.id]: state[chapter.id] ?? todayIso() };
          setState(next);
          writeState(next);
          if (first) update((current) => ({ ...current, xp: current.xp + 10 + score * 2 }));
        }} />}
      </PaidItem>
    );
  }

  return (
    <div className="il-view">
      <TopBar onBack={onBack} label="IELTS" />
      <div className="il-stack">
        <p className="b-kicker"><BookOpen size={14} aria-hidden="true" style={{ verticalAlign: -2, marginRight: 6 }} />{t(['Книга для чтения · B1 → B2', 'Оқуға арналған кітап · B1 → B2'])}</p>
        <h1 className="il-h2" lang="en">{BOOK.title}</h1>
        <p className="il-lead">{t(BOOK.blurb)}</p>
        <p className="il-muted">
          {t([`Прочитано глав: ${done} из ${BOOK.chapters.length}`, `Оқылған тарау: ${done} / ${BOOK.chapters.length}`])}
          {' · '}
          {readToday ? t(['сегодня глава уже прочитана ✓', 'бүгінгі тарау оқылды ✓']) : t(['сегодня ещё не читал', 'бүгін әлі оқымадың'])}
        </p>
        <div className="il-bar il-bar--dark"><i style={{ width: `${(done / BOOK.chapters.length) * 100}%` }} /></div>
      </div>
      <div className="il-setlist">
        {BOOK.chapters.map((chapter, index) => (
          <button key={chapter.id} type="button" className="il-set" data-tone={state[chapter.id] ? 'green' : index === nextIndex ? 'yellow' : 'blue'}
            onClick={() => (canOpen(index) ? setOpen(index) : onLocked())}>
            <div className="il-row">
              <span className="il-chip il-chip--tone">{chapter.cefr}</span>
              {index < FREE_CHAPTERS ? <FreeChip t={t} /> : !access && <LockChip t={t} />}
              {state[chapter.id] && <span className="il-chip il-chip--paper"><Check size={13} aria-hidden="true" /> {t(['прочитано', 'оқылды'])}</span>}
            </div>
            <strong lang="en">{chapter.title}</strong>
            <span className="il-muted">
              {index === nextIndex ? t(['Глава на сегодня · ~5 минут', 'Бүгінгі тарау · ~5 минут']) : t(['~5 минут · словарик и 3 вопроса', '~5 минут · сөздік және 3 сұрақ'])}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
