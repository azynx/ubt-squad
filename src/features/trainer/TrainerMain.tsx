import React, { useEffect, useMemo, useState } from 'react';
import { BookOpen, Calculator, CalendarClock, Flame, GraduationCap, ListOrdered, Repeat, Sparkles, Target, Users, Zap } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { KAZAKHSTAN_HISTORY_SECTIONS, MATH_LITERACY_SECTIONS } from '../../data/questionBank/topicStructure';
import type { QuestionBankItem } from '../../data/questionBank/types';
import { TrainerPlayer, type PlayerMode } from './TrainerPlayer';
import { ChronologyGame } from './ChronologyGame';
import { bestScore, drillKind, loadPool, localMistakes, shuffle, type Pool, type TrainerSubject } from './pools';
import { FREE_LIMITS, ProGate, takeDaily, usePro } from '../unt/gate';
import './trainer.css';

type Run =
  | { kind: 'player'; title: string; mode: PlayerMode; questions: QuestionBankItem[]; seconds?: number; bestKey?: string }
  | { kind: 'chrono' };

// ҰБТ: Қазақстан тарихы — 20 сұрақ, математикалық сауаттылық — 10 сұрақ.
const EXAM = { history: 20, math: 10, minutes: 40 };
const BLITZ_SECONDS = 60;

const SUBJECTS: { id: TrainerSubject; label: string; icon: typeof BookOpen }[] = [
  { id: 'history', label: 'Қазақстан тарихы', icon: BookOpen },
  { id: 'math', label: 'Мат. сауаттылық', icon: Calculator },
];

export function TrainerMain() {
  const { mistakes } = useApp();
  const [subject, setSubject] = useState<TrainerSubject>('history');
  const [section, setSection] = useState('all');
  const [pools, setPools] = useState<Partial<Record<TrainerSubject, Pool>>>({});
  const [error, setError] = useState(false);
  const [run, setRun] = useState<Run | null>(null);
  const [picking, setPicking] = useState(false);
  const [, refresh] = useState(0);

  useEffect(() => {
    let alive = true;
    for (const s of ['history', 'math'] as const) {
      loadPool(s).then((p) => alive && setPools((old) => ({ ...old, [s]: p }))).catch(() => alive && setError(true));
    }
    return () => { alive = false; };
  }, []);

  const sections = subject === 'history' ? KAZAKHSTAN_HISTORY_SECTIONS : MATH_LITERACY_SECTIONS;
  const pool = pools[subject];
  const inSection = useMemo(
    () => (pool?.questions ?? []).filter((q) => section === 'all' || q.sectionId === section),
    [pool, section],
  );
  const events = useMemo(
    () => (pool?.events ?? []).filter((e) => section === 'all' || e.sectionId === section),
    [pool, section],
  );
  const mistakeIds = useMemo(() => {
    const fromCloud = (mistakes ?? [])
      .filter((m: any) => !m.resolved && (subject === 'history' ? m.subjectId === 'history' : m.subjectId !== 'history'))
      .map((m: any) => m.questionId || m.id);
    return new Set([...fromCloud, ...localMistakes(subject)]);
  }, [mistakes, subject, run]); // eslint-disable-line react-hooks/exhaustive-deps
  const mistakeQs = inSection.filter((q) => mistakeIds.has(q.id));
  const sectionName = section === 'all' ? 'Барлық бөлім' : sections.find((s) => s.id === section)?.name.replace(/^\d+\.\s*/, '');
  const subjectName = SUBJECTS.find((s) => s.id === subject)!.label;

  const { pro } = usePro();
  const [gate, setGate] = useState<string | null>(null);
  const changeSubject = (s: TrainerSubject) => { setSubject(s); setSection('all'); setPicking(false); };
  const play = (title: string, mode: PlayerMode, questions: QuestionBankItem[], extra: { seconds?: number; bestKey?: string } = {}) => {
    if (questions.length) setRun({ kind: 'player', title, mode, questions, ...extra });
  };
  const ofKinds = (kinds: string[]) => inSection.filter((q) => kinds.includes(drillKind(q) ?? ''));

  const startExam = () => {
    if (!pro) { setGate('Тренажердегі ҰБТ сынағы Pro-да. Тегін тарифте «ҰБТ» бөліміндегі осы аптаның сынақ тесті ашық.'); return; }
    const h = pools.history?.questions ?? [], m = pools.math?.questions ?? [];
    play('ҰБТ сынағы', 'exam', [...shuffle(h).slice(0, EXAM.history), ...shuffle(m).slice(0, EXAM.math)], { seconds: EXAM.minutes * 60, bestKey: 'exam' });
  };

  const modes: { id: string; title: string; text: string; color: string; icon: typeof Target; count?: string; disabled?: boolean; onClick: () => void; only?: TrainerSubject; pro?: boolean }[] = [
    { id: 'topic', title: 'Тақырып бойынша', text: 'Бір тақырыпты таңда да, 10 сұрақпен бекіт.', color: 'lime', icon: Target,
      count: `${new Set(inSection.map((q) => q.topicId)).size} тақырып`, onClick: () => setPicking((p) => !p) },
    { id: 'mistakes', pro: true, title: 'Қатемен жұмыс', text: 'Қате жауап берген сұрақтарыңды қайта шеш.', color: 'pink', icon: Repeat,
      count: `${mistakeQs.length} сұрақ`, disabled: !mistakeQs.length,
      onClick: () => play(`Қатемен жұмыс · ${subjectName}`, 'practice', shuffle(mistakeQs).slice(0, 15)) },
    { id: 'blitz', title: 'Блиц 60 секунд', text: 'Минут ішінде барынша көп дұрыс жауап бер.', color: 'yellow', icon: Zap,
      count: `рекорд: ${bestScore(`blitz_${subject}`)}`,
      onClick: () => play(`Блиц · ${subjectName}`, 'blitz', inSection, { seconds: BLITZ_SECONDS, bestKey: `blitz_${subject}` }) },
    { id: 'chrono', title: 'Хронология', text: 'Төрт оқиғаны ерте болғанынан бастап ретте.', color: 'purple', icon: ListOrdered, only: 'history',
      count: `рекорд: ${bestScore('chronology')} / 5`, disabled: events.length < 8, onClick: () => setRun({ kind: 'chrono' }) },
    { id: 'dates', pro: true, title: 'Дата ↔ оқиға', text: 'Оқиғаның жылын тап немесе жылдан оқиғаны таны.', color: 'teal', icon: CalendarClock, only: 'history',
      count: `${ofKinds(['date', 'event']).length} сұрақ`,
      onClick: () => play('Дата ↔ оқиға', 'practice', shuffle(ofKinds(['date', 'event'])).slice(0, 15)) },
    { id: 'people', pro: true, title: 'Тұлға ↔ дерек', text: 'Тұлғалар, ескерткіштер және ұғымдар.', color: 'orange', icon: Users, only: 'history',
      count: `${ofKinds(['person', 'fact', 'term', 'meaning']).length} сұрақ`,
      onClick: () => play('Тұлға ↔ дерек', 'practice', shuffle(ofKinds(['person', 'fact', 'term', 'meaning'])).slice(0, 15)) },
    { id: 'hard', pro: true, title: 'Қиын есептер', text: 'Тек C деңгейіндегі сұрақтар.', color: 'teal', icon: Flame, only: 'math',
      count: `${inSection.filter((q) => q.difficulty === 'hard').length} сұрақ`,
      onClick: () => play('Қиын есептер', 'practice', shuffle(inSection.filter((q) => q.difficulty === 'hard')).slice(0, 10)) },
  ];

  const total = (pools.history?.questions.length ?? 0) + (pools.math?.questions.length ?? 0);

  return (
    <div className="tr-page">
      <section className="tr-sheet tr-hero">
        <span className="tr-doodle tr-doodle--star" aria-hidden="true">✦</span>
        <span className="tr-doodle tr-doodle--spark" aria-hidden="true">✳</span>
        <div className="tr-hero-text">
          <span className="tr-kicker">SQUAD тренажері</span>
          <h1>Жаттық та, <mark>ҰБТ-ға</mark> дайын бол</h1>
          <p>Қазақстан тарихы мен математикалық сауаттылық бір жерде: тақырып, қателер, блиц, хронология және толық ҰБТ сынағы.</p>
        </div>
        <div className="tr-stats">
          <div className="tr-stat" data-color="lime"><strong>{total ? total.toLocaleString('ru-RU') : '…'}</strong><span>сұрақ қорда</span></div>
          <div className="tr-stat" data-color="purple"><strong>{EXAM.history + EXAM.math}</strong><span>сұрақ ҰБТ сынағында</span></div>
          <div className="tr-stat" data-color="pink"><strong>{bestScore('exam')}%</strong><span>ҰБТ рекорды</span></div>
        </div>
        <button type="button" className="tr-btn tr-btn--big" data-color="lime" onClick={startExam} disabled={!pools.history || !pools.math}>
          <GraduationCap size={20} aria-hidden="true" />
          ҰБТ сынағын бастау · тарих {EXAM.history} + мат. {EXAM.math} · {EXAM.minutes} мин
        </button>
      </section>

      <div className="tr-tabs" role="tablist" aria-label="Пән">
        {SUBJECTS.map((s) => (
          <button key={s.id} type="button" role="tab" aria-selected={subject === s.id} className="tr-tab" onClick={() => changeSubject(s.id)}>
            <s.icon size={18} aria-hidden="true" />{s.label}
            <small>{pools[s.id]?.questions.length ?? '…'}</small>
          </button>
        ))}
      </div>

      <div className="tr-chips" aria-label="Бөлім">
        <button type="button" className="tr-chip-btn" aria-pressed={section === 'all'} onClick={() => setSection('all')}>Барлығы</button>
        {sections.map((s) => (
          <button key={s.id} type="button" className="tr-chip-btn" aria-pressed={section === s.id} onClick={() => setSection(s.id)}>
            {s.name.replace(/^\d+\.\s*/, '')}
          </button>
        ))}
      </div>

      {error && <p className="tr-empty">Сұрақтар жүктелмеді. Бетті жаңартып көр.</p>}
      {!pool && !error && <p className="tr-empty">Сұрақтар жүктелуде…</p>}

      {pool && (
        <div className="tr-modes">
          {modes.filter((m) => !m.only || m.only === subject).map((m) => (
            <button key={m.id} type="button" className="tr-mode" data-color={m.color} onClick={() => {
                if (m.pro && !pro) return setGate(`«${m.title}» Pro-да ашық. Тегін тарифте: тақырып бойынша жаттығу, хронология және күніне ${FREE_LIMITS.blitzPerDay} блиц.`);
                if (m.id === 'blitz' && !pro && !takeDaily('blitz', FREE_LIMITS.blitzPerDay)) return setGate('Тегін тарифте күніне 1 блиц. Pro-да блиц шексіз.');
                m.onClick();
              }} disabled={m.disabled} data-pro={m.pro && !pro ? '' : undefined}
              aria-expanded={m.id === 'topic' ? picking : undefined}>
              <span className="tr-mode-icon"><m.icon size={22} aria-hidden="true" /></span>
              <strong>{m.title}</strong>
              <span>{m.text}</span>
              {m.count && <small>{m.count}</small>}
            </button>
          ))}
        </div>
      )}

      {pool && picking && (
        <section className="tr-sheet tr-topics" aria-label="Тақырыптар">
          <header>
            <Sparkles size={18} aria-hidden="true" />
            <h2>{sectionName}: тақырыпты таңда</h2>
          </header>
          {sections.filter((s) => section === 'all' || s.id === section).map((s) => (
            <div key={s.id} className="tr-topic-group">
              <h3>{s.name}</h3>
              <div className="tr-topic-list">
                {s.topics.map((t) => {
                  const qs = pool.questions.filter((q) => q.topicId === t.id);
                  return (
                    <button key={t.id} type="button" className="tr-topic" disabled={!qs.length}
                      onClick={() => play(t.name, 'practice', shuffle(qs).slice(0, 10))}>
                      <span>{t.name}</span>
                      <small>{qs.length}</small>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </section>
      )}

      {run?.kind === 'player' && (
        <TrainerPlayer {...run} subject={subject} onClose={() => { setRun(null); refresh((n) => n + 1); }} />
      )}
      {gate && <ProGate reason={gate} onClose={() => setGate(null)} />}
      {run?.kind === 'chrono' && (
        <ChronologyGame events={events} title={`Хронология · ${sectionName}`} onClose={() => { setRun(null); refresh((n) => n + 1); }} />
      )}
    </div>
  );
}
