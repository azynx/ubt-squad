import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Headphones, BookOpenText, Lock, Play, Timer, X } from 'lucide-react';
import { formatBand, LISTENING_BANDS, rawToBand, READING_ACADEMIC_BANDS } from '../band';
import { isAccepted } from '../data/build';
import { MOCK_TESTS } from '../data/mocks';
import { adultMemesOk, memeFinale } from '../../memes/memeBus';
import type { MemeImage } from '../../memes/types';
import { useIeltsLang } from '../i18n';
import { speakLines, type SpeakHandle } from '../speech';
import type { ListeningQuestion, ListeningSet, ReadingQuestion, ReadingSet } from '../types';
import { ChoiceOptions, formatClock, FreeChip, TopBar, useElapsed } from '../ui';
import type { TrainerProps } from './shared';

type Part = 'reading' | 'listening';
type Answer = string | number;
const TFNG = ['TRUE', 'FALSE', 'NOT GIVEN'] as const;
const keyOf = (n: number) => (n === 1 ? 'ielts-mock-v1' : `ielts-mock-t${n}`);
type Saved = Partial<Record<Part, { raw: number; band: number; at: string }>>;

const readSaved = (n: number): Saved => { try { return JSON.parse(localStorage.getItem(keyOf(n)) ?? '{}'); } catch { return {}; } };
const writeSaved = (n: number, s: Saved) => { try { localStorage.setItem(keyOf(n), JSON.stringify(s)); } catch { /* storage blocked */ } };

/** One of the owner's memes after the test: a happy one for a high band, a "pain" one otherwise. */
function MemeCard({ good }: { good: boolean }) {
  const [m, setM] = useState<MemeImage | null>(null);
  useEffect(() => {
    let alive = true;
    import('../../memes/memeImages').then(({ MEME_IMAGES }) => {
      const pool = MEME_IMAGES.filter((x) => (x.mood === (good ? 'right' : 'wrong') || x.mood === 'any') && (!x.adult || adultMemesOk()));
      if (alive && pool.length) setM(pool[Math.floor(Math.random() * pool.length)]);
    });
    return () => { alive = false; };
  }, [good]);
  if (!m) return null;
  return (
    <figure className="il-paper" data-tone={good ? 'green' : 'pink'} style={{ margin: 0, display: 'grid', placeItems: 'center', padding: 14 }}>
      <img src={m.src} width={m.w} height={m.h} alt={m.alt} style={{ maxWidth: 'min(360px, 100%)', height: 'auto', borderRadius: 12 }} />
    </figure>
  );
}

const right = (q: ReadingQuestion | ListeningQuestion, v: Answer | undefined) => {
  if (v === undefined || v === '') return false;
  if (q.kind === 'gap') return typeof v === 'string' && isAccepted(v, q.accept);
  return v === q.answer;
};
const promptOf = (q: ReadingQuestion | ListeningQuestion) =>
  q.kind === 'tfng' ? q.statement : q.kind === 'mcq' ? q.question : 'sentence' in q ? q.sentence : q.label;

/** One question in exam style; after submit it shows the key and the explanation. */
function Question({ q, n, value, submitted, onChange, t }: {
  q: ReadingQuestion | ListeningQuestion; n: number; value: Answer | undefined; submitted: boolean; onChange: (v: Answer) => void; t: ReturnType<typeof useIeltsLang>['t'];
}) {
  const ok = right(q, value);
  return (
    <div className="il-q" data-result={submitted ? (ok ? 'right' : 'wrong') : undefined}>
      <span className="il-q-num">{n} · {q.kind === 'tfng' ? 'TRUE / FALSE / NOT GIVEN' : q.kind === 'mcq' ? 'MULTIPLE CHOICE' : 'ONE WORD AND/OR A NUMBER'}</span>
      <p className="il-q-text" lang="en">{promptOf(q)}</p>
      {q.kind === 'tfng' && (
        <div className="il-tfng">
          {TFNG.map((o) => (
            <button key={o} type="button" className="il-opt" disabled={submitted} onClick={() => onChange(o)}
              data-state={submitted ? (o === q.answer ? 'right' : o === value ? 'wrong' : 'dim') : o === value ? 'picked' : undefined}>{o}</button>
          ))}
        </div>
      )}
      {q.kind === 'mcq' && <ChoiceOptions options={q.options} picked={typeof value === 'number' ? value : null} answer={q.answer} revealed={submitted} onPick={onChange} t={t} />}
      {q.kind === 'gap' && (
        <input className="il-input il-input--sm" lang="en" autoComplete="off" autoCapitalize="off" spellCheck={false} readOnly={submitted}
          data-state={submitted ? (ok ? 'right' : 'wrong') : undefined} value={typeof value === 'string' ? value : ''}
          aria-label={`${t(['Ответ', 'Жауап'])} ${n}`} onChange={(e) => onChange(e.target.value)} />
      )}
      {submitted && (
        <p className="il-q-why">
          {ok ? <Check size={15} aria-hidden="true" style={{ verticalAlign: -2, color: 'var(--b-green-fg)' }} /> : <X size={15} aria-hidden="true" style={{ verticalAlign: -2, color: 'var(--b-coral-fg)' }} />}{' '}
          {!ok && q.kind === 'gap' && <>{t(['Ответ:', 'Жауап:'])} <b lang="en">{q.accept[0]}</b>. </>}
          {t(q.why)}
        </p>
      )}
    </div>
  );
}

function MockSession({ part, sets, testN, onExit, onDone }: { part: Part; sets: Array<ReadingSet | ListeningSet>; testN: number; onExit: () => void; onDone: (raw: number) => void }) {
  const { t } = useIeltsLang();
  const limit = part === 'reading' ? 60 * 60 : 30 * 60;
  const [tab, setTab] = useState(0);
  const [answers, setAnswers] = useState<Record<string, Answer>>({});
  const [submitted, setSubmitted] = useState(false);
  const [played, setPlayed] = useState<Record<number, 'playing' | 'done'>>({});
  const voice = useRef<SpeakHandle | null>(null);
  const elapsed = useElapsed(!submitted);
  const left = Math.max(0, limit - elapsed);
  const all = sets.flatMap((s, si) => s.questions.map((q) => ({ key: `${s.id}/${q.id}`, q, si })));
  const raw = useMemo(() => all.filter((x) => right(x.q, answers[x.key])).length, [answers]); // eslint-disable-line react-hooks/exhaustive-deps
  const band = rawToBand(raw, part === 'reading' ? READING_ACADEMIC_BANDS : LISTENING_BANDS);
  const filled = all.filter((x) => answers[x.key] !== undefined && answers[x.key] !== '').length;

  const submit = () => { if (submitted) return; voice.current?.cancel(); setSubmitted(true); onDone(raw); memeFinale(raw / Math.max(1, all.length)); window.scrollTo({ top: 0 }); };
  useEffect(() => { if (left === 0 && !submitted) submit(); }); // time is up
  useEffect(() => () => voice.current?.cancel(), []);

  const play = (si: number) => {
    const set = sets[si] as ListeningSet;
    voice.current?.cancel();
    setPlayed((p) => ({ ...p, [si]: 'playing' }));
    voice.current = speakLines(set.lines, { rate: 0.95, onEnd: () => setPlayed((p) => ({ ...p, [si]: 'done' })) });
  };

  const set = sets[tab];
  let offset = 0;
  for (let i = 0; i < tab; i++) offset += sets[i].questions.length;

  return (
    <div className="il-view">
      <TopBar onBack={() => { voice.current?.cancel(); onExit(); }} label={`${t(['Пробный тест', 'Сынақ тест'])} №${testN}`}>
        <span className="il-timer" data-over={!submitted && left < 300}><Timer aria-hidden="true" /> {submitted ? formatClock(elapsed) : formatClock(left)}</span>
      </TopBar>

      {submitted && (
        <section className="il-paper il-step" data-tone={band >= 6.5 ? 'green' : 'yellow'}>
          <div className="il-row" style={{ gap: 22 }}>
            <div className="il-score" data-tone={band >= 6.5 ? 'green' : 'yellow'}><span>{raw}/40<small>band {formatBand(band)}</small></span></div>
            <div className="il-stack" style={{ flex: 1, minWidth: 220 }}>
              <h2 className="il-card-title">{part === 'reading' ? 'Reading' : 'Listening'}: band {formatBand(band)}</h2>
              <p className="il-muted">{t([
                'Балл пересчитан по шкале, которую публикуют организаторы IELTS. Это ориентир: на настоящем экзамене шкала немного меняется от версии к версии. Ниже — разбор каждой ошибки.',
                'Балл IELTS ұйымдастырушылары жариялайтын шкала бойынша есептелді. Бұл бағдар: нағыз емтиханда шкала нұсқаға қарай сәл өзгереді. Төменде әр қатенің талдауы.',
              ])}</p>
            </div>
          </div>
        </section>
      )}
      {submitted && <MemeCard good={band >= 6.5} />}

      <div className="il-seg" role="tablist" aria-label={part === 'reading' ? 'Passages' : 'Sections'}>
        {sets.map((s, i) => (
          <button key={s.id} type="button" role="tab" aria-pressed={tab === i} onClick={() => setTab(i)}>
            {part === 'reading' ? `Passage ${i + 1}` : `Part ${i + 1}`}
          </button>
        ))}
      </div>

      {part === 'reading' ? (
        <div className="il-read" data-tab="both">
          <article className="il-paper il-read-text" data-tone="blue" lang="en">
            <div className="il-passage">
              <h3>{set.title}</h3>
              {(set as ReadingSet).paragraphs.map((p, i) => <p key={i}><b>{String.fromCharCode(65 + i)}</b>{p}</p>)}
            </div>
          </article>
          <div className="il-read-qs il-stack">
            {set.questions.map((q, i) => (
              <Question key={q.id} q={q} n={offset + i + 1} value={answers[`${set.id}/${q.id}`]} submitted={submitted} t={t}
                onChange={(v) => !submitted && setAnswers((a) => ({ ...a, [`${set.id}/${q.id}`]: v }))} />
            ))}
          </div>
        </div>
      ) : (
        <div className="il-stack">
          <section className="il-paper il-stack" data-tone="pink">
            <p className="b-kicker">{t((set as ListeningSet).context)}</p>
            <p lang="en"><b>{(set as ListeningSet).instruction}</b></p>
            {!submitted && (
              <button type="button" className="b-btn" disabled={!!played[tab]} onClick={() => play(tab)}>
                <Play size={18} aria-hidden="true" />
                {played[tab] === 'playing' ? t(['Идёт запись…', 'Жазба жүріп жатыр…']) : played[tab] === 'done' ? t(['Запись прослушана', 'Жазба тыңдалды']) : t(['Слушать (один раз, как на экзамене)', 'Тыңдау (емтихандағыдай бір рет)'])}
              </button>
            )}
            {submitted && (
              <details>
                <summary>{t(['Расшифровка записи', 'Жазбаның мәтіні'])}</summary>
                <div className="il-stack" lang="en" style={{ marginTop: 10 }}>
                  {(set as ListeningSet).lines.map((l, i) => <p key={i}><b>{l.who === 'N' ? '' : `${l.who}: `}</b>{l.text}</p>)}
                </div>
              </details>
            )}
          </section>
          {set.questions.map((q, i) => (
            <Question key={q.id} q={q} n={offset + i + 1} value={answers[`${set.id}/${q.id}`]} submitted={submitted} t={t}
              onChange={(v) => !submitted && setAnswers((a) => ({ ...a, [`${set.id}/${q.id}`]: v }))} />
          ))}
        </div>
      )}

      {!submitted && (
        <div className="il-btn-row">
          {tab < sets.length - 1 && <button type="button" className="b-btn b-btn--paper" onClick={() => { setTab(tab + 1); window.scrollTo({ top: 0 }); }}>{t(['Дальше', 'Келесі'])} →</button>}
          <button type="button" className="b-btn" onClick={submit}>{t(['Сдать тест', 'Тестті тапсыру'])} · {filled}/40</button>
        </div>
      )}
    </div>
  );
}

/** «Пробный тест»: 10 full tests, each with Listening (40 Q, 30 min) and Reading (40 Q, 60 min). */
export function MockTest({ onBack, access, onLocked }: TrainerProps) {
  const { t } = useIeltsLang();
  const [testN, setTestN] = useState(1);
  const [active, setActive] = useState<Part | null>(null);
  const [data, setData] = useState<{ n: number; reading: ReadingSet[]; listening: ListeningSet[] } | null>(null);
  const [loading, setLoading] = useState(false);
  const [saved, setSaved] = useState<Saved>(() => readSaved(1));
  const def = MOCK_TESTS.find((m) => m.n === testN)!;

  const pick = (n: number) => {
    const d = MOCK_TESTS.find((m) => m.n === n)!;
    if (!d.load) return;
    if (!d.free && !access) { onLocked(); return; }
    setTestN(n); setSaved(readSaved(n));
  };
  const open = async (part: Part) => {
    if (!def.load) return;
    if (!data || data.n !== testN) {
      setLoading(true);
      try { const d = await def.load(); setData({ n: testN, ...d }); } finally { setLoading(false); }
    }
    setActive(part);
  };

  if (active && data && data.n === testN) {
    return <MockSession key={`${testN}-${active}`} part={active} testN={testN} sets={active === 'reading' ? data.reading : data.listening} onExit={() => setActive(null)}
      onDone={(raw) => {
        const band = rawToBand(raw, active === 'reading' ? READING_ACADEMIC_BANDS : LISTENING_BANDS);
        const next = { ...saved, [active]: { raw, band, at: new Date().toISOString() } };
        setSaved(next); writeSaved(testN, next);
      }} />;
  }
  const cards: Array<{ id: Part; icon: React.ReactNode; title: string; meta: string; tone: string; text: [string, string] }> = [
    { id: 'listening', icon: <Headphones />, title: 'Listening', meta: '4 parts · 40 Q · 30 min', tone: 'pink',
      text: ['Четыре части: от анкеты до лекции. Каждая запись звучит один раз.', 'Төрт бөлім: сауалнамадан дәріске дейін. Әр жазба бір рет ойналады.'] },
    { id: 'reading', icon: <BookOpenText />, title: 'Reading (Academic)', meta: '3 passages · 40 Q · 60 min', tone: 'orange',
      text: ['Три текста от простого к сложному, все типы вопросов.', 'Қарапайымнан күрделіге дейінгі үш мәтін, сұрақтардың барлық түрі.'] },
  ];
  return (
    <div className="il-view">
      <TopBar onBack={onBack} label="IELTS" />
      <div className="il-stack">
        <p className="b-kicker">{t(['Как на настоящем экзамене', 'Нағыз емтихандағыдай'])}</p>
        <h1 className="il-h2">{t(['Пробный тест', 'Сынақ тест'])} №{testN}</h1>
        <p className="il-lead">{t([
          'Полные части экзамена: 40 вопросов, таймер, перевод в band по официальной шкале, разбор каждой ошибки и мем в конце. Тексты и записи написаны для курса в формате IELTS.',
          'Емтиханның толық бөлімдері: 40 сұрақ, таймер, ресми шкала бойынша band, әр қатенің талдауы және соңында мем. Мәтіндер мен жазбалар курс үшін IELTS форматында жазылған.',
        ])}</p>
      </div>
      <div className="il-seg" role="tablist" aria-label={t(['Номер теста', 'Тест нөмірі'])} style={{ flexWrap: 'wrap' }}>
        {MOCK_TESTS.map((m) => (
          <button key={m.n} type="button" role="tab" aria-pressed={testN === m.n} disabled={!m.load} onClick={() => pick(m.n)}>
            №{m.n}{!m.load ? ` · ${t(['скоро', 'жақында'])}` : !m.free && !access ? ' 🔒' : ''}
          </button>
        ))}
      </div>
      <div className="il-setlist">
        {cards.map((c) => (
          <button key={c.id} type="button" className="il-set" data-tone={c.tone} disabled={loading} onClick={() => open(c.id)}>
            <div className="il-row"><span className="il-chip il-chip--tone">{c.meta}</span>{def.free ? <FreeChip t={t} /> : !access ? <span className="il-chip"><Lock size={13} aria-hidden="true" /></span> : null}</div>
            <strong>{c.title}</strong>
            <span className="il-muted">{loading ? t(['Загрузка…', 'Жүктелуде…']) : t(c.text)}</span>
            {saved[c.id] && <span className="il-chip il-chip--paper">{t(['Последний результат', 'Соңғы нәтиже'])}: {saved[c.id]!.raw}/40 · band {formatBand(saved[c.id]!.band)}</span>}
          </button>
        ))}
      </div>
    </div>
  );
}
