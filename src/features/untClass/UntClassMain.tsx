import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Bell, BookOpen, Check, Coffee, Play, Swords } from 'lucide-react';
import { CLASSMATES, GRADE_LABEL, UNT_SUBJECTS, UPCOMING_SUBJECTS, pickLine, subjectById } from './classmates';
import { Duel, MateFace } from './Duel';
import { LessonPlayer } from './LessonPlayer';
import { ringBell, unlockBell } from './bell';
import { lessonById, lessonsFor } from './lessons';
import { BREAK_MIN, buildSlots, clock, countdown, nowHHMM, phaseAt, phaseKey, useDone, useTimetable, type Slot } from './schedule';
import type { UntSubjectId } from './types';
import '../../design/fonts-hand.css';
import './untClass.css';

type View =
  | { name: 'home' }
  | { name: 'subject'; subject: UntSubjectId }
  | { name: 'lesson'; lessonId: string; endsAt: number; back: View }
  | { name: 'break'; endsAt: number }
  | { name: 'duel'; subject: UntSubjectId };

const BREAK_TIPS = ['Орныңнан тұрып, керіліп ал.', 'Бір стақан су іш.', 'Терезеден алысқа 20 секунд қара, көзің демалсын.', 'Иықтарыңды 10 рет айналдыр.'];

function useNow(ms = 1000) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), ms);
    return () => window.clearInterval(timer);
  }, [ms]);
  return now;
}

type Settings = ReturnType<typeof useTimetable>;

function Timetable({ slots, now, timetable, onOpen, onStartNow }: { slots: Slot[]; now: number; timetable: Settings; onOpen: (slot: Slot) => void; onStartNow: () => void }) {
  const [settings, setSettings] = timetable;
  const phase = phaseAt(now, slots);

  let banner: React.ReactNode;
  if (phase.kind === 'unset') banner = <p>Кестені баста: бірінші қоңырау уақытын таңда немесе қазір бастай бер.</p>;
  else if (phase.kind === 'before') banner = <p>1-сабаққа дейін <b>{countdown(phase.next.startAt - now)}</b></p>;
  else if (phase.kind === 'lesson') banner = <p>Қазір {phase.slot.index + 1}-сабақ: <b>{subjectById(phase.slot.subject).title}</b></p>;
  else if (phase.kind === 'break') banner = <p>Үзіліс. Келесі сабаққа дейін <b>{countdown(phase.endsAt - now)}</b></p>;
  else banner = <p>Бүгінгі сабақтар бітті. Ертеңге уақытты қайта таңда.</p>;

  return (
    <section className="uc-diary" aria-label="Бүгінгі кесте">
      <header className="uc-diary-head">
        <div>
          <small>Күнделік</small>
          <h2>Бүгінгі кесте</h2>
        </div>
        <span className="uc-bell-icon" aria-hidden="true">
          <Bell size={20} />
        </span>
      </header>
      <div className="uc-diary-banner" data-phase={phase.kind}>
        {banner}
        {(phase.kind === 'unset' || phase.kind === 'after') && (
          <button type="button" className="uc-primary uc-small" onClick={onStartNow}>
            <Play size={16} />
            Қазір бастау
          </button>
        )}
        {phase.kind === 'lesson' && (
          <button type="button" className="uc-primary uc-small" onClick={() => onOpen(phase.slot)}>
            Сабаққа кіру
            <ArrowRight size={16} />
          </button>
        )}
      </div>

      {slots.length > 0 && (
        <ol className="uc-slots">
          {slots.map(slot => {
            const live = phase.kind === 'lesson' && phase.slot.index === slot.index;
            const past = now >= slot.endAt;
            const meta = subjectById(slot.subject);
            return (
              <li key={slot.index} data-live={live ? 'yes' : undefined} data-past={past ? 'yes' : undefined} style={{ '--uc-a': meta.colors[0], '--uc-b': meta.colors[1] } as React.CSSProperties}>
                <span className="uc-slot-time">
                  {clock(slot.startAt)}
                  <small>{clock(slot.endAt)}</small>
                </span>
                <span className="uc-slot-main">
                  <small>
                    {slot.index + 1}-сабақ · {meta.title}
                  </small>
                  <strong>{slot.lesson.title}</strong>
                </span>
                {live && <span className="uc-live">Қазір</span>}
              </li>
            );
          })}
        </ol>
      )}

      <div className="uc-diary-settings">
        <label>
          Бірінші қоңырау
          <input type="time" value={settings.start ?? ''} onChange={event => setSettings(prev => ({ ...prev, start: event.target.value || null }))} />
        </label>
        <div className="uc-seg" role="radiogroup" aria-label="Сабақ ұзақтығы">
          {([10, 15] as const).map(min => (
            <button key={min} type="button" role="radio" aria-checked={settings.lessonMin === min} onClick={() => setSettings(prev => ({ ...prev, lessonMin: min }))}>
              {min} мин
            </button>
          ))}
        </div>
        <span className="uc-hint">Үзіліс {BREAK_MIN} мин. Қоңырау естілуі үшін бетті ашық ұста.</span>
      </div>
    </section>
  );
}

function BreakScreen({ endsAt, onNext }: { endsAt: number; onNext: () => void }) {
  const now = useNow();
  const left = endsAt - now;
  const [mate] = useState(() => CLASSMATES[Math.floor(Math.random() * CLASSMATES.length)]);
  const [line] = useState(() => pickLine(mate.lines.hello));
  const tip = BREAK_TIPS[Math.floor(now / 30_000) % BREAK_TIPS.length];
  return (
    <section className="uc-break">
      <Coffee size={42} className="uc-break-icon" />
      <small>Үзіліс</small>
      <strong className="uc-break-clock">{left > 0 ? countdown(left) : '0:00'}</strong>
      <p className="uc-break-tip">{tip}</p>
      <div className="uc-bubble">
        <MateFace mate={mate} />
        <p>
          <b>{mate.name}:</b> {line}
        </p>
      </div>
      <button type="button" className="uc-primary" onClick={onNext}>
        {left > 0 ? 'Ертерек бастау' : 'Келесі сабаққа'}
        <ArrowRight size={18} />
      </button>
    </section>
  );
}

export const UntClassMain: React.FC = () => {
  const [view, setView] = useState<View>({ name: 'home' });
  const timetable = useTimetable();
  const [settings, setSettings] = timetable;
  const [done, setDone] = useDone();
  const now = useNow(5000);
  const slots = useMemo(() => buildSlots(settings, done), [settings, done]);
  const phase = phaseAt(now, slots);
  const key = phaseKey(phase);
  const lastKey = useRef(key);
  const viewName = useRef(view.name);
  viewName.current = view.name;

  // Ring when a timetable lesson starts or ends while the page is open.
  useEffect(() => {
    if (lastKey.current !== key) {
      const wasLesson = lastKey.current.startsWith('lesson');
      lastKey.current = key;
      // An open lesson rings its own bell at the end.
      if ((key.startsWith('lesson') || wasLesson) && viewName.current !== 'lesson') ringBell();
    }
  }, [key]);

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [view.name]);

  const openSlot = (slot: Slot) => setView({ name: 'lesson', lessonId: slot.lesson.id, endsAt: slot.endAt, back: { name: 'home' } });

  const startNow = () => {
    unlockBell();
    const start = nowHHMM();
    setSettings(prev => ({ ...prev, start }));
    const fresh = buildSlots({ ...settings, start }, done);
    if (fresh[0]) openSlot(fresh[0]);
  };

  if (view.name === 'lesson') {
    const lesson = lessonById(view.lessonId)!;
    const after = slots.find(slot => slot.endAt === view.endsAt);
    const nextSlot = after ? slots[after.index + 1] : undefined;
    return (
      <div className="uc-root" onPointerDown={unlockBell}>
        <LessonPlayer
          key={lesson.id}
          lesson={lesson}
          endsAt={view.endsAt}
          onFinish={(right, total) => setDone(prev => ({ ...prev, [lesson.id]: { at: new Date().toISOString(), right, total } }))}
          onExit={() => setView(nextSlot ? { name: 'break', endsAt: nextSlot.startAt } : view.back)}
        />
      </div>
    );
  }

  if (view.name === 'break') {
    return (
      <div className="uc-root" onPointerDown={unlockBell}>
        <BreakScreen
          endsAt={view.endsAt}
          onNext={() => {
            const next = slots.find(slot => slot.startAt >= view.endsAt - 1000) ?? slots.find(slot => Date.now() < slot.endAt);
            setView(next ? { name: 'lesson', lessonId: next.lesson.id, endsAt: next.endAt, back: { name: 'home' } } : { name: 'home' });
          }}
        />
      </div>
    );
  }

  if (view.name === 'duel') {
    return (
      <div className="uc-root" onPointerDown={unlockBell}>
        <Duel subject={view.subject} onExit={() => setView({ name: 'subject', subject: view.subject })} />
      </div>
    );
  }

  if (view.name === 'subject') {
    const meta = subjectById(view.subject);
    const lessons = lessonsFor(view.subject);
    return (
      <div className="uc-root" onPointerDown={unlockBell}>
        <section className="uc-subject" style={{ '--uc-a': meta.colors[0], '--uc-b': meta.colors[1] } as React.CSSProperties}>
          <header className="uc-poster">
            <button type="button" className="uc-icon-btn" onClick={() => setView({ name: 'home' })} aria-label="Артқа">
              <ArrowLeft size={20} />
            </button>
            <span className="uc-poster-glyph" aria-hidden="true">
              {meta.glyph}
            </span>
            <small>{meta.kind} пән</small>
            <h1>{meta.title}</h1>
          </header>

          <h2 className="uc-h2">Мұғаліммен сабақ</h2>
          <ul className="uc-lessons">
            {lessons.map((lesson, i) => {
              const record = done[lesson.id];
              return (
                <li key={lesson.id}>
                  <button
                    type="button"
                    className="uc-lesson-row"
                    onClick={() => setView({ name: 'lesson', lessonId: lesson.id, endsAt: Date.now() + lesson.minutes * 60_000, back: view })}
                  >
                    <span className="uc-lesson-no" data-done={record ? 'yes' : undefined}>
                      {record ? <Check size={18} /> : i + 1}
                    </span>
                    <span className="uc-lesson-text">
                      <strong>{lesson.title}</strong>
                      <small>
                        {lesson.minutes} мин · {lesson.goal}
                      </small>
                    </span>
                    <Play size={18} />
                  </button>
                </li>
              );
            })}
          </ul>

          <button type="button" className="uc-duel-cta" onClick={() => setView({ name: 'duel', subject: view.subject })}>
            <span className="uc-duel-icon">
              <Swords size={26} />
            </span>
            <span>
              <strong>Жекпе-жек</strong>
              <small>Сыныптаспен 7 сұрақ, әрқайсысына 30 секунд</small>
            </span>
            <ArrowRight size={20} />
          </button>
        </section>
      </div>
    );
  }

  return (
    <div className="uc-root" onPointerDown={unlockBell}>
      <header className="uc-hero">
        <small>ҰБТ SQUAD</small>
        <h1>ҰБТ</h1>
        <p>Мұғаліммен тақтада сабақ, мектептегідей кесте мен қоңырау және сыныптастармен жекпе-жек.</p>
        <div className="uc-hero-board" aria-hidden="true">
          <span className="uc-hero-chalk">20 000 × 0,96</span>
          <span className="uc-hero-chalk uc-hero-chalk--y">= 19 200 ₸</span>
          <span className="uc-hero-chalk uc-hero-chalk--s">1465 · Керей мен Жәнібек</span>
        </div>
      </header>

      <Timetable slots={slots} now={now} timetable={timetable} onOpen={openSlot} onStartNow={startNow} />

      <h2 className="uc-h2">Пәнді таңда</h2>
      <div className="uc-subjects">
        {UNT_SUBJECTS.map(subject => (
          <button
            key={subject.id}
            type="button"
            className="uc-subject-card"
            style={{ '--uc-a': subject.colors[0], '--uc-b': subject.colors[1] } as React.CSSProperties}
            onClick={() => setView({ name: 'subject', subject: subject.id })}
          >
            <span className="uc-subject-glyph" aria-hidden="true">
              {subject.glyph}
            </span>
            <small>{subject.kind}</small>
            <strong>{subject.title}</strong>
            <span className="uc-subject-meta">
              <BookOpen size={14} />
              {lessonsFor(subject.id).length} сабақ
            </span>
          </button>
        ))}
      </div>
      <p className="uc-upcoming">
        Сабақтары әлі жазылып жатқан пәндер: {UPCOMING_SUBJECTS.join(', ')}.
      </p>

      <h2 className="uc-h2">Сынып</h2>
      <p className="uc-note">Бұлар — ойдан шығарылған кейіпкер-сыныптастар, нақты оқушылар емес. Жекпе-жекте олармен жарысасың.</p>
      <ul className="uc-class">
        {CLASSMATES.map(mate => (
          <li key={mate.id} title={mate.trait}>
            <MateFace mate={mate} size="lg" />
            <strong>{mate.name}</strong>
            <small>{GRADE_LABEL[mate.grade]}</small>
            <small className="uc-class-profile">{mate.profile}</small>
          </li>
        ))}
      </ul>
    </div>
  );
};
