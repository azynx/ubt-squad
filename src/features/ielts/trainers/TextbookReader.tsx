import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, BookOpen, Check, Lock, Volume2 } from 'lucide-react';
import { TEXTBOOK_PLAN, TEXTBOOKS, type TextbookLevel, type TextbookUnit } from '../data/textbook';
import { useIeltsLang } from '../i18n';
import { speakText, type SpeakHandle } from '../speech';
import { ExerciseView, FreeChip, LockChip, Rich, TopBar } from '../ui';
import type { TrainerProps } from './shared';
import { PaidItem } from '../PaidItem';
import { FREE_UNITS } from '../paidSpec';

const KEY = 'ielts-textbook-v1';
type Done = Record<string, { score: number; at: string }>;
const readDone = (): Done => { try { return JSON.parse(localStorage.getItem(KEY) ?? '{}'); } catch { return {}; } };
const writeDone = (d: Done) => { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch { /* storage blocked */ } };

const STEPS = [['Текст', 'Мәтін'], ['Слова', 'Сөздер'], ['Грамматика', 'Грамматика'], ['Практика', 'Жаттығу']] as const;

function UnitView({ book, unit, onExit, onDone, nextTitle, onNext }: {
  book: TextbookLevel; unit: TextbookUnit; onExit: () => void; onDone: (score: number) => void; nextTitle?: string; onNext?: () => void;
}) {
  const { t, lang } = useIeltsLang();
  const [step, setStep] = useState(0);
  const [ex, setEx] = useState(0);
  const [results, setResults] = useState<boolean[]>([]);
  const [reading, setReading] = useState(false);
  const voice = useRef<SpeakHandle | null>(null);
  useEffect(() => () => voice.current?.cancel(), []);
  useEffect(() => { window.scrollTo({ top: 0 }); }, [step]);
  const finished = results.length === unit.exercises.length;
  const score = results.filter(Boolean).length;
  const index = book.units.findIndex((u) => u.id === unit.id) + 1;

  const listen = () => {
    if (reading) { voice.current?.cancel(); setReading(false); return; }
    setReading(true);
    voice.current = speakText(unit.text.join(' '), { rate: 0.9, onEnd: () => setReading(false) });
  };

  return (
    <div className="il-view">
      <TopBar onBack={() => { voice.current?.cancel(); onExit(); }} label={`${book.cefr} · ${t(book.title)}`} />
      <div className="il-stack">
        <p className="b-kicker">{t(['Юнит', 'Юнит'])} {index} · {t(unit.topic)}</p>
        <h1 className="il-h2" lang="en">{unit.title}</h1>
      </div>
      <div className="il-seg" role="tablist">
        {STEPS.map((s, i) => <button key={i} type="button" role="tab" aria-pressed={step === i} onClick={() => setStep(i)}>{i + 1}. {t(s)}</button>)}
      </div>

      {step === 0 && (
        <article className="il-paper il-stack--lg" data-tone="blue">
          {unit.text.map((p, i) => <p key={i} lang="en" className="il-tb-text">{p}</p>)}
          <div className="il-btn-row">
            <button type="button" className="b-btn b-btn--paper" onClick={listen}><Volume2 size={18} aria-hidden="true" /> {reading ? t(['Остановить', 'Тоқтату']) : t(['Послушать текст', 'Мәтінді тыңдау'])}</button>
            <button type="button" className="b-btn" onClick={() => setStep(1)}>{t(['К словам', 'Сөздерге'])} <ArrowRight size={18} aria-hidden="true" /></button>
          </div>
        </article>
      )}

      {step === 1 && (
        <section className="il-paper il-stack--lg" data-tone="yellow">
          <p className="il-muted">{t(['Нажми на слово, чтобы услышать произношение.', 'Айтылуын есту үшін сөзді бас.'])}</p>
          <div className="il-tb-words">
            {unit.words.map(([en, ru, kk]) => (
              <button key={en} type="button" className="il-tb-word" onClick={() => speakText(en, { rate: 0.85 })}>
                <b lang="en">{en}</b><span>{lang === 'ru' ? ru : kk}</span><small>{lang === 'ru' ? kk : ru}</small>
              </button>
            ))}
          </div>
          <div className="il-btn-row"><button type="button" className="b-btn" onClick={() => setStep(2)}>{t(['К грамматике', 'Грамматикаға'])} <ArrowRight size={18} aria-hidden="true" /></button></div>
        </section>
      )}

      {step === 2 && (
        <section className="il-paper il-stack--lg" data-tone="green">
          <h2 className="il-card-title">{t(unit.grammar.title)}</h2>
          <Rich text={t(unit.grammar.body)} />
          {unit.grammar.table && (
            <table className="il-tb-table">
              <tbody>{unit.grammar.table.map(([form, example]) => <tr key={form}><th lang="en">{form}</th><td lang="en">{example}</td></tr>)}</tbody>
            </table>
          )}
          {unit.grammar.mistakes && (
            <div className="il-stack">
              <h3 className="il-h3">{t(['Частые ошибки', 'Жиі қателер'])}</h3>
              {unit.grammar.mistakes.map(([wrong, right]) => (
                <p key={wrong} className="il-tb-mistake" lang="en"><s>{wrong}</s> → <b>{right}</b></p>
              ))}
            </div>
          )}
          <div className="il-btn-row"><button type="button" className="b-btn" onClick={() => setStep(3)}>{t(['К практике', 'Жаттығуға'])} <ArrowRight size={18} aria-hidden="true" /></button></div>
        </section>
      )}

      {step === 3 && !finished && (
        <section className="il-paper il-stack--lg il-player" data-tone="pink">
          <p className="b-kicker">{t(['Задание', 'Тапсырма'])} {ex + 1} / {unit.exercises.length}</p>
          <ExerciseView key={`${unit.id}-${ex}`} exercise={unit.exercises[ex]} onResult={(ok) => setResults((r) => [...r, ok])} />
          {results.length > ex && (
            <div className="il-btn-row">
              <button type="button" className="b-btn" onClick={() => {
                if (ex + 1 < unit.exercises.length) setEx(ex + 1);
                else onDone(Math.round((score / unit.exercises.length) * 100));
              }}>{ex + 1 < unit.exercises.length ? t(['Дальше', 'Келесі']) : t(['Завершить юнит', 'Юнитті аяқтау'])} <ArrowRight size={18} aria-hidden="true" /></button>
            </div>
          )}
        </section>
      )}

      {step === 3 && finished && (
        <section className="il-paper il-stack--lg" data-tone="green">
          <h2 className="il-card-title"><Check size={20} aria-hidden="true" /> {t(['Юнит пройден', 'Юнит өтілді'])}: {score}/{unit.exercises.length}</h2>
          <p className="il-rich">{t(unit.canDo)}</p>
          <div className="il-btn-row">
            {onNext ? <button type="button" className="b-btn" onClick={onNext}>{t(['Следующий юнит', 'Келесі юнит'])}: {nextTitle} <ArrowRight size={18} aria-hidden="true" /></button>
              : <button type="button" className="b-btn" onClick={onExit}>{t(['К книге', 'Кітапқа'])}</button>}
          </div>
        </section>
      )}
    </div>
  );
}


/** «Проверь себя»: the end-of-book test. Pass = the level is confirmed; otherwise it lists the units to review. */
function FinalTest({ book, onExit, onDone, onOpenUnit }: {
  book: TextbookLevel; onExit: () => void; onDone: (pct: number) => void; onOpenUnit: (index: number) => void;
}) {
  const { t } = useIeltsLang();
  const test = book.finalTest!;
  const [i, setI] = useState(0);
  const [results, setResults] = useState<boolean[]>([]);
  const finished = results.length === test.items.length && i >= test.items.length;
  useEffect(() => { window.scrollTo({ top: 0 }); }, [i]);
  const right = results.filter(Boolean).length;
  const pct = Math.round((right / test.items.length) * 100);
  const pass = pct >= test.passPct;
  const weakUnits = [...new Set(test.items.filter((_, k) => results[k] === false).map((x) => x.unit))]
    .map((id) => book.units.findIndex((u) => u.id === id)).filter((k) => k >= 0).sort((a, b) => a - b);

  return (
    <div className="il-view">
      <TopBar onBack={onExit} label={`${book.cefr} · ${t(['Финальный тест', 'Қорытынды тест'])}`} />
      {!finished ? (
        <section className="il-paper il-stack--lg il-player" data-tone="yellow">
          <p className="b-kicker">{t(['Проверь себя: ты реально', 'Өзіңді тексер: сен шынымен'])} {book.cefr}? · {i + 1} / {test.items.length}</p>
          <div className="il-bar il-bar--dark"><i style={{ width: `${(i / test.items.length) * 100}%` }} /></div>
          <ExerciseView key={i} exercise={test.items[i].exercise} onResult={(ok) => setResults((r) => [...r, ok])} />
          {results.length > i && (
            <div className="il-btn-row">
              <button type="button" className="b-btn" onClick={() => {
                const next = i + 1;
                setI(next);
                if (next >= test.items.length) onDone(Math.round((results.filter(Boolean).length / test.items.length) * 100));
              }}>{i + 1 < test.items.length ? t(['Дальше', 'Келесі']) : t(['Узнать результат', 'Нәтижені білу'])} <ArrowRight size={18} aria-hidden="true" /></button>
            </div>
          )}
        </section>
      ) : (
        <section className="il-paper il-stack--lg" data-tone={pass ? 'green' : 'pink'}>
          <div className="il-row" style={{ gap: 22 }}>
            <div className="il-score" data-tone={pass ? 'green' : 'yellow'}><span>{pct}%<small>{right}/{test.items.length}</small></span></div>
            <div className="il-stack" style={{ flex: 1, minWidth: 220 }}>
              <h2 className="il-card-title">{pass
                ? t([`Уровень ${book.cefr} подтверждён!`, `${book.cefr} деңгейі расталды!`])
                : t([`Пока не ${book.cefr}: нужно ${test.passPct}%`, `Әзірге ${book.cefr} емес: ${test.passPct}% керек`])}</h2>
              <p className="il-rich">{pass
                ? t(['Ты уверенно владеешь грамматикой, словами и ситуациями этого уровня. Можно переходить к следующей книге.', 'Сен осы деңгейдің грамматикасын, сөздерін және жағдаяттарын сенімді меңгердің. Келесі кітапқа өтуге болады.'])
                : t(['Ничего страшного — ниже юниты, где были ошибки. Повтори их и пройди тест ещё раз.', 'Ештеңе етпейді — төменде қате кеткен юниттер. Оларды қайталап, тестті қайта тапсыр.'])}</p>
            </div>
          </div>
          {weakUnits.length > 0 && (
            <div className="il-stack">
              <h3 className="il-h3">{t(['Повторить', 'Қайталау'])}</h3>
              <div className="il-btn-row">
                {weakUnits.map((k) => (
                  <button key={k} type="button" className="b-btn b-btn--paper" onClick={() => onOpenUnit(k)}>
                    {t(['Юнит', 'Юнит'])} {k + 1}: <span lang="en">{book.units[k].title}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
          <div className="il-btn-row"><button type="button" className="b-btn" onClick={onExit}>{t(['К книге', 'Кітапқа'])}</button></div>
        </section>
      )}
    </div>
  );
}

/** «Учебник A1–C2»: one book per level; every unit = text, words, grammar with mistakes, practice. */
export function TextbookReader({ access, update, onBack, onLocked }: TrainerProps) {
  const { t } = useIeltsLang();
  const [done, setDone] = useState<Done>(readDone);
  const [bookId, setBookId] = useState<string | null>(null);
  const [unitIndex, setUnitIndex] = useState<number | null>(null);
  const [testing, setTesting] = useState(false);
  const book = TEXTBOOKS.find((b) => b.cefr === bookId);
  const canOpen = (i: number) => access || i < FREE_UNITS;

  if (book && testing && book.finalTest) {
    return (
      <FinalTest book={book} onExit={() => setTesting(false)} onOpenUnit={(k) => { setTesting(false); canOpen(k) ? setUnitIndex(k) : onLocked(); }}
        onDone={(pct) => {
          const key = `final-${book.cefr}`;
          const nextDone = { ...done, [key]: { score: Math.max(done[key]?.score ?? 0, pct), at: new Date().toISOString() } };
          setDone(nextDone); writeDone(nextDone);
          if (pct >= book.finalTest!.passPct) update((c) => ({ ...c, xp: c.xp + 50 }));
        }} />
    );
  }

  if (book && unitIndex !== null) {
    const unit = book.units[unitIndex];
    const next = unitIndex + 1 < book.units.length ? unitIndex + 1 : null;
    return (
      <PaidItem key={unit.id} pack="textbook" item={unit} onBack={() => setUnitIndex(null)} onLocked={onLocked}>
      {(full) => <UnitView book={book} unit={full} onExit={() => setUnitIndex(null)}
        nextTitle={next !== null ? book.units[next].title : undefined}
        onNext={next !== null ? () => (canOpen(next) ? setUnitIndex(next) : onLocked()) : undefined}
        onDone={(score) => {
          const first = !done[unit.id];
          const nextDone = { ...done, [unit.id]: { score: Math.max(done[unit.id]?.score ?? 0, score), at: new Date().toISOString() } };
          setDone(nextDone); writeDone(nextDone);
          if (first) update((c) => ({ ...c, xp: c.xp + 15 }));
        }} />}
      </PaidItem>
    );
  }

  if (book) {
    const passed = book.units.filter((u) => done[u.id]).length;
    return (
      <div className="il-view">
        <TopBar onBack={() => setBookId(null)} label={t(['Все книги', 'Барлық кітап'])} />
        <div className="il-stack">
          <p className="b-kicker">{book.cefr} · IELTS ≈ {book.band}</p>
          <h1 className="il-h2">{t(book.title)}</h1>
          <p className="il-lead">{t(book.goal)}</p>
          <p className="il-muted">{t(['Пройдено юнитов', 'Өтілген юнит'])}: {passed} / {book.units.length}</p>
          <div className="il-bar il-bar--dark"><i style={{ width: `${(passed / book.units.length) * 100}%` }} /></div>
        </div>
        <div className="il-setlist">
          {book.units.map((u, i) => (
            <button key={u.id} type="button" className="il-set" data-tone={done[u.id] ? 'green' : book.tone} onClick={() => (canOpen(i) ? setUnitIndex(i) : onLocked())}>
              <div className="il-row">
                <span className="il-chip il-chip--tone">{t(['Юнит', 'Юнит'])} {i + 1}</span>
                {i < FREE_UNITS ? <FreeChip t={t} /> : !access && <LockChip t={t} />}
                {done[u.id] && <span className="il-chip il-chip--paper"><Check size={13} aria-hidden="true" /> {done[u.id].score}%</span>}
              </div>
              <strong lang="en">{u.title}</strong>
              <span className="il-muted">{t(u.topic)}</span>
            </button>
          ))}
          {book.finalTest && (
            <button type="button" className="il-set" data-tone="yellow" onClick={() => setTesting(true)}>
              <div className="il-row">
                <span className="il-chip il-chip--tone">{t(['Финал', 'Финал'])}</span>
                <FreeChip t={t} />
                {done[`final-${book.cefr}`] && <span className="il-chip il-chip--paper">{t(['лучший', 'үздік'])}: {done[`final-${book.cefr}`].score}%</span>}
              </div>
              <strong>{t(['Проверь себя: ты реально', 'Өзіңді тексер: сен шынымен'])} {book.cefr}?</strong>
              <span className="il-muted">{book.finalTest.items.length} {t(['заданий по всей книге · зачёт от', 'тапсырма бүкіл кітап бойынша · өту шегі'])} {book.finalTest.passPct}%</span>
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="il-view">
      <TopBar onBack={onBack} label="IELTS" />
      <div className="il-stack">
        <p className="b-kicker"><BookOpen size={14} aria-hidden="true" style={{ verticalAlign: -2, marginRight: 6 }} />{t(['Учебник по уровням', 'Деңгей бойынша оқулық'])}</p>
        <h1 className="il-h2">{t(['Книги A1 → C2', 'A1 → C2 кітаптары'])}</h1>
        <p className="il-lead">{t([
          'Шесть книг — шесть уровней. Каждый юнит: текст с озвучкой, словарь с переводом, грамматика с таблицей и частыми ошибками, упражнения с разбором каждого ответа.',
          'Алты кітап — алты деңгей. Әр юнит: дыбысталатын мәтін, аудармасы бар сөздік, кестесі мен жиі қателері бар грамматика, әр жауабы талданатын жаттығулар.',
        ])}</p>
      </div>
      <div className="il-setlist">
        {TEXTBOOK_PLAN.map((p) => {
          const ready = TEXTBOOKS.find((b) => b.cefr === p.cefr);
          const passed = ready ? ready.units.filter((u) => done[u.id]).length : 0;
          return (
            <button key={p.cefr} type="button" className="il-set" data-tone={ready ? ready.tone : 'blue'} disabled={!ready} onClick={() => ready && setBookId(p.cefr)}>
              <div className="il-row">
                <span className="il-chip il-chip--tone">{p.cefr}</span>
                <span className="il-chip il-chip--paper">IELTS ≈ {p.band}</span>
                {!ready && <span className="il-chip il-chip--paper"><Lock size={12} aria-hidden="true" /> {t(['пишется', 'жазылуда'])}</span>}
              </div>
              <strong>{t(p.title)}</strong>
              <span className="il-muted">{ready ? `${ready.units.length} ${t(['юнитов', 'юнит'])} · ${t(['пройдено', 'өтілді'])} ${passed}` : t(['Книга готовится', 'Кітап дайындалуда'])}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
