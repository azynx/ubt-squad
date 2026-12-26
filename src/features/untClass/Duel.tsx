import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Clock, Swords, Trophy, X } from 'lucide-react';
import { GRADE_LABEL, classmatesFor, pickLine, subjectById } from './classmates';
import { duelQuestions } from './duelQuestions';
import { useStored } from './schedule';
import type { Classmate, DuelQuestion, UntSubjectId } from './types';

const SECONDS = 30;
const ROUNDS = 7;

interface Answer {
  choice: number | null;
  ms: number;
}

const points = (q: DuelQuestion, a: Answer) => (a.choice === q.correct ? 100 + Math.round(50 * Math.max(0, 1 - a.ms / (SECONDS * 1000))) : 0);

/** The classmate's answer is decided when the question opens: its accuracy and thinking time come from the character sheet. */
function classmateAnswer(mate: Classmate, subject: UntSubjectId, q: DuelQuestion): Answer {
  const [min, max] = mate.think;
  const ms = Math.min(SECONDS - 1, min + Math.random() * (max - min)) * 1000;
  if (Math.random() < (mate.accuracy[subject] ?? 0.5)) return { choice: q.correct, ms };
  const wrong = q.options.map((_, i) => i).filter(i => i !== q.correct);
  return { choice: wrong[Math.floor(Math.random() * wrong.length)], ms };
}

export const MateFace: React.FC<{ mate: Classmate; size?: 'sm' | 'lg' }> = ({ mate, size = 'sm' }) => (
  <span className={`uc-face uc-face--${size}`} style={{ '--uc-face': mate.color } as React.CSSProperties} aria-hidden="true">
    {mate.name[0]}
    <em>{mate.grade}</em>
  </span>
);

export const Duel: React.FC<{ subject: UntSubjectId; onExit: () => void }> = ({ subject, onExit }) => {
  const meta = subjectById(subject);
  const [mate, setMate] = useState<Classmate | null>(null);
  const [questions, setQuestions] = useState<DuelQuestion[]>([]);
  const [round, setRound] = useState(0);
  const [mine, setMine] = useState<Answer[]>([]);
  const [theirs, setTheirs] = useState<Answer[]>([]);
  const [opened, setOpened] = useState(0);
  const [now, setNow] = useState(Date.now());
  const [record, setRecord] = useStored<Record<string, { wins: number; losses: number; draws: number }>>('uc_duels', {});
  const saved = useRef(false);

  const q = questions[round];
  const revealed = mine.length > round;
  const done = questions.length > 0 && round >= questions.length;

  useEffect(() => {
    if (!q || revealed) return;
    const timer = window.setInterval(() => setNow(Date.now()), 200);
    return () => window.clearInterval(timer);
  }, [q, revealed]);

  const elapsed = now - opened;
  useEffect(() => {
    if (q && !revealed && elapsed >= SECONDS * 1000) setMine(prev => [...prev, { choice: null, ms: SECONDS * 1000 }]);
  }, [q, revealed, elapsed]);

  const start = async (picked: Classmate) => {
    setMate(picked);
    const list = await duelQuestions(subject, ROUNDS);
    setQuestions(list);
    setTheirs(list.map(item => classmateAnswer(picked, subject, item)));
    setMine([]);
    setRound(0);
    saved.current = false;
    const t = Date.now();
    setOpened(t);
    setNow(t);
  };

  const answer = (choice: number) => {
    if (revealed) return;
    setMine(prev => [...prev, { choice, ms: Date.now() - opened }]);
  };

  const nextRound = () => {
    setRound(round + 1);
    const t = Date.now();
    setOpened(t);
    setNow(t);
  };

  const myScore = mine.reduce((sum, a, i) => sum + (questions[i] ? points(questions[i], a) : 0), 0);
  const theirScore = theirs.slice(0, mine.length).reduce((sum, a, i) => sum + points(questions[i], a), 0);
  const outcome = myScore > theirScore ? 'win' : myScore < theirScore ? 'loss' : 'draw';

  useEffect(() => {
    if (!done || !mate || saved.current) return;
    saved.current = true;
    setRecord(prev => {
      const row = prev[mate.id] ?? { wins: 0, losses: 0, draws: 0 };
      return { ...prev, [mate.id]: { wins: row.wins + (outcome === 'win' ? 1 : 0), losses: row.losses + (outcome === 'loss' ? 1 : 0), draws: row.draws + (outcome === 'draw' ? 1 : 0) } };
    });
  }, [done, mate, outcome, setRecord]);

  const reaction = useMemo(() => {
    if (!mate || !q || !revealed) return '';
    const meRight = mine[round].choice === q.correct;
    const themRight = theirs[round].choice === q.correct;
    if (meRight && !themRight) return pickLine(mate.lines.studentRight);
    return pickLine(themRight ? mate.lines.right : mate.lines.wrong);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mate, q, revealed]);
  const farewell = useMemo(() => (mate ? pickLine(outcome === "loss" ? mate.lines.win : mate.lines.lose) : ""), [mate, done, outcome]);

  const vars = { '--uc-a': meta.colors[0], '--uc-b': meta.colors[1] } as React.CSSProperties;

  if (!mate) {
    const mates = classmatesFor(subject);
    return (
      <section className="uc-duel" style={vars}>
        <header className="uc-sub-head">
          <button type="button" className="uc-icon-btn" onClick={onExit} aria-label="Артқа">
            <ArrowLeft size={20} />
          </button>
          <div>
            <small>{meta.title}</small>
            <h2>Жекпе-жек: кіммен жарысасың?</h2>
          </div>
        </header>
        <p className="uc-note">Сыныптастар — ойдан шығарылған кейіпкерлер. Әрқайсысының өз мінезі мен деңгейі бар.</p>
        <ul className="uc-mates">
          {mates.map(item => {
            const row = record[item.id];
            return (
              <li key={item.id}>
                <button type="button" className="uc-mate" onClick={() => void start(item)}>
                  <MateFace mate={item} size="lg" />
                  <span className="uc-mate-main">
                    <strong>
                      {item.name} <span className="uc-tag">кейіпкер</span>
                    </strong>
                    <small>
                      {GRADE_LABEL[item.grade]} · {item.profile}
                    </small>
                    <span>{item.trait}</span>
                    {row && (
                      <span className="uc-mate-record">
                        Жеңіс {row.wins} · Жеңіліс {row.losses}
                        {row.draws ? ` · Тең ${row.draws}` : ''}
                      </span>
                    )}
                  </span>
                  <Swords size={18} className="uc-mate-go" />
                </button>
              </li>
            );
          })}
        </ul>
        {subject === 'math' && <p className="uc-note">Математиканы тек бейіні математика болатын сыныптастар тапсырады.</p>}
      </section>
    );
  }

  if (questions.length === 0) return <section className="uc-duel uc-loading" style={vars}>Сұрақтар дайындалуда…</section>;

  if (done) {
    return (
      <section className="uc-duel" style={vars}>
        <div className="uc-result" data-outcome={outcome}>
          <Trophy size={40} />
          <h2>{outcome === 'win' ? 'Сен жеңдің!' : outcome === 'loss' ? `${mate.name} жеңді` : 'Тең түстіңдер'}</h2>
          <div className="uc-scoreline">
            <span>
              <small>Сен</small>
              <strong>{myScore}</strong>
            </span>
            <span>
              <small>{mate.name}</small>
              <strong>{theirScore}</strong>
            </span>
          </div>
          <div className="uc-bubble">
            <MateFace mate={mate} />
            <p>{farewell}</p>
          </div>
          <div className="uc-row">
            <button type="button" className="uc-primary" onClick={() => void start(mate)}>
              Қайта ойнау
            </button>
            <button type="button" className="uc-ghost" onClick={() => setMate(null)}>
              Басқа сыныптас
            </button>
          </div>
        </div>
      </section>
    );
  }

  const theirAnswered = revealed || elapsed >= theirs[round].ms;
  const left = Math.max(0, SECONDS * 1000 - elapsed);

  return (
    <section className="uc-duel" style={vars}>
      <header className="uc-versus">
        <span className="uc-side">
          <span className="uc-face uc-face--sm uc-face--me" aria-hidden="true">
            С
          </span>
          <span>
            <small>Сен</small>
            <strong>{myScore}</strong>
          </span>
        </span>
        <span className="uc-round">
          {round + 1}/{questions.length}
          <span className="uc-clock" data-low={left < 8000 ? 'yes' : undefined}>
            <Clock size={13} />
            {revealed ? '—' : Math.ceil(left / 1000)}
          </span>
        </span>
        <span className="uc-side uc-side--them">
          <span>
            <small>{mate.name}</small>
            <strong>{theirScore}</strong>
          </span>
          <MateFace mate={mate} />
        </span>
      </header>
      <div className="uc-timebar" aria-hidden="true">
        <span style={{ width: `${(left / (SECONDS * 1000)) * 100}%` }} />
      </div>

      <p className="uc-duel-q">{q.text}</p>
      <div className="uc-options">
        {q.options.map((option, i) => {
          const isMine = mine[round]?.choice === i;
          const isTheirs = revealed && theirs[round].choice === i;
          const state = revealed ? (i === q.correct ? 'right' : isMine ? 'wrong' : undefined) : undefined;
          return (
            <button key={i} type="button" className="uc-option" data-state={state} onClick={() => answer(i)} disabled={revealed}>
              <span className="uc-option-mark">{state === 'right' ? <Check size={16} /> : state === 'wrong' ? <X size={16} /> : String.fromCharCode(65 + i)}</span>
              <span className="uc-option-text">{option}</span>
              {isTheirs && <MateFace mate={mate} />}
            </button>
          );
        })}
      </div>

      {!revealed ? (
        <p className="uc-thinking">{theirAnswered ? `${mate.name} жауап берді` : `${mate.name} ойланып жатыр…`}</p>
      ) : (
        <div className="uc-after">
          {mine[round].choice === null && <p className="uc-reply" data-ok="no">Уақыт бітті.</p>}
          <p className="uc-explain">{q.explanation}</p>
          <div className="uc-bubble">
            <MateFace mate={mate} />
            <p>{reaction}</p>
          </div>
          <button type="button" className="uc-primary uc-next" onClick={nextRound}>
            {round === questions.length - 1 ? 'Нәтиже' : 'Келесі сұрақ'}
            <ArrowRight size={18} />
          </button>
        </div>
      )}
    </section>
  );
};

