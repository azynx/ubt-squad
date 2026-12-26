/**
 * SQUAD LIVE games played inside the Study Room call.
 *
 *  - HotSeatGame  «Ыстық орындық»: a round table; the bottle picks who sits on the
 *    burning chair, the others take turns asking (a bank card or their own spoken
 *    question the class judges). Three questions per sitter, then the bottle again.
 *  - TeacherGame  «Мен мұғаліммін»: a chalkboard lesson. The teacher writes on the
 *    board, launches questions, calls a random student and sees who is confused.
 *  - SurvivalGame «Ең ақылды аман қалады»: everyone answers against the clock with
 *    three lives; a wrong answer or silence costs a life; the last one standing wins.
 *
 * State lives in `room.activeQuiz` (hs / tc / sv) so every device renders the same
 * thing. Answers go to `activeQuiz.answers.<uid>.<index>` like the other modes.
 * Timed steps (time-outs, reveals) are written by one device only: the referee.
 */
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AvatarFace } from '../../common/AvatarFace';
import { doc, runTransaction, updateDoc } from 'firebase/firestore';
import confetti from 'canvas-confetti';
import {
  Swords, Zap,
  Check, X, Flame, Hand, HelpCircle, Mic, Play, RotateCw, Send, Shuffle, Skull, Sparkles,
  ThumbsDown, ThumbsUp, Timer, Trophy, Users, PenLine, Heart, Crown, Eye, ArrowRight, Flag
} from 'lucide-react';
import { db } from '../../../lib/firebase';
import { Question, StudyRoom, StudyRoomQuizState } from '../../../types';
import { safePlaySound } from '../../../utils/mediaUtils';
import { LETTERS, OptionState, QzOption, correctId, questionText, sameId } from '../../../design/quiz/QuizKit';
import './squadGames.css';

export interface SquadPlayer { uid: string; name: string; avatar?: string }

interface GameProps {
  room: StudyRoom;
  quiz: StudyRoomQuizState;
  players: SquadPlayer[];
  me: SquadPlayer;
  canControl: boolean;
  onAnswered?: (q: Question, optionId: string) => void;
  onXp?: (amount: number, message: string) => void;
}

export const HOTSEAT_TURNS = 3;
export const HOTSEAT_SECONDS = 30;
export const SURVIVAL_LIVES = 3;
export const SURVIVAL_SECONDS = 15;
export const TEACHER_SECONDS = 30;
const TONES = ['yellow', 'pink', 'green', 'blue', 'orange'] as const;

/* ── shared helpers ───────────────────────────────────────────── */

function useNow(active: boolean, every = 250) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!active) return;
    setNow(Date.now());
    const t = window.setInterval(() => setNow(Date.now()), every);
    return () => window.clearInterval(t);
  }, [active, every]);
  return now;
}

function write(roomId: string, patch: Record<string, unknown>) {
  const prefixed: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(patch)) prefixed[`activeQuiz.${k}`] = v;
  return updateDoc(doc(db, 'studyRooms', roomId), prefixed).catch((e) => console.warn('Game update failed:', e));
}

const toneOf = (players: SquadPlayer[], uid?: string) => TONES[Math.max(0, players.findIndex((p) => p.uid === uid)) % TONES.length];
const nameOf = (players: SquadPlayer[], uid?: string, fallback = 'Оқушы') => players.find((p) => p.uid === uid)?.name || fallback;

function Avatar({ player, tone, size = 'md', ring }: { player?: SquadPlayer; tone?: string; size?: 'sm' | 'md' | 'lg'; ring?: boolean }) {
  return <span className="sg-avatar" data-size={size} data-tone={tone} data-ring={ring || undefined}><AvatarFace avatar={player?.avatar} fallback={(player?.name || '?').slice(0, 1).toUpperCase()} fill /></span>;
}

/** A shrinking fuse with the seconds left; turns red in the last third. */
function Fuse({ deadline, seconds, now }: { deadline?: number; seconds: number; now: number }) {
  if (!deadline) return null;
  const left = Math.max(0, Math.ceil((deadline - now) / 1000));
  const ratio = Math.max(0, Math.min(1, (deadline - now) / (seconds * 1000)));
  return (
    <div className="sg-fuse" data-hot={ratio < 0.34} role="timer" aria-label={`${left} секунд қалды`}>
      <Timer size={16} />
      <span className="sg-fuse-track"><i style={{ transform: `scaleX(${ratio})` }} /></span>
      <b>{left}</b>
    </div>
  );
}

function Hearts({ lives, max = SURVIVAL_LIVES }: { lives: number; max?: number }) {
  return (
    <span className="sg-hearts" aria-label={`${lives} өмір`}>
      {Array.from({ length: max }, (_, i) => <Heart key={i} size={14} data-on={i < lives} />)}
    </span>
  );
}

function optionStates(q: Question, picked: string | undefined, revealed: boolean): (id: string) => OptionState {
  const right = correctId(q);
  return (id) => {
    if (!revealed) return sameId(picked, id) ? 'selected' : 'idle';
    if (sameId(id, right)) return sameId(picked, id) ? 'right' : 'missed';
    if (sameId(picked, id)) return 'wrong';
    return 'dim';
  };
}

function QuestionCard({ q, kicker, children }: { q: Question; kicker: React.ReactNode; children?: React.ReactNode }) {
  return (
    <div className="sg-card">
      <div className="sg-card-kicker">{kicker}</div>
      <p className="sg-card-q">{questionText(q as any)}</p>
      {children}
    </div>
  );
}

function Options({ q, picked, revealed, disabled, onPick, counts }: { q: Question; picked?: string; revealed: boolean; disabled: boolean; onPick: (id: string) => void; counts?: Record<string, number> }) {
  const state = optionStates(q, picked, revealed);
  return (
    <div className="qz sg-options">
      {q.options.map((o, i) => (
        <div key={o.id} className="sg-option-wrap">
          <QzOption letter={LETTERS[i] || String(i + 1)} text={o.text} state={state(o.id)} fresh disabled={disabled} onSelect={() => onPick(o.id)} />
          {counts && <span className="sg-option-count" aria-label={`${counts[o.id] || 0} жауап`}>{counts[o.id] || 0}</span>}
        </div>
      ))}
    </div>
  );
}

function Stamp({ ok, children }: { ok: boolean; children: React.ReactNode }) {
  return <div className="sg-stamp" data-ok={ok} role="status">{ok ? <Check size={22} /> : <X size={22} />}{children}</div>;
}

/* ── initial state for a new game ─────────────────────────────── */

export function initialGameState(mode: string, players: SquadPlayer[], host: SquadPlayer): Record<string, unknown> {
  if (mode === 'hotseat') return { hs: { phase: 'spin', sat: [], turn: 0, cursor: 0, streak: 0 } };
  if (mode === 'teacher') return { tc: { teacherUid: host.uid, teacherName: host.name, phase: 'board', board: '', asked: 0, cursor: 0, confused: {}, hands: {} } };
  if (mode === 'quiz') {
    const lives: Record<string, number> = {};
    players.forEach((p) => { lives[p.uid] = SURVIVAL_LIVES; });
    return { sv: { phase: 'ready', round: 0, lives, out: {}, startedAlive: players.length } };
  }
  if (mode === 'whoknows') return { wk: { phase: 'ready', round: 0, locked: [] } };
  if (mode === 'battle') return { bt: { phase: 'pick', hp: {}, round: 0, cheers: {}, match: 0 } };
  return {};
}

/* ═════════════════════════════════════════════════════════════════
   1. ЫСТЫҚ ОРЫНДЫҚ — Hot Seat
   ═════════════════════════════════════════════════════════════════ */

interface HotSeatState {
  phase: 'spin' | 'ask' | 'answer' | 'verdict';
  seatUid?: string;
  askerUid?: string;
  turn: number;
  sat: string[];
  cursor: number;
  streak: number;
  spinAt?: number;
  card?: { kind: 'bank'; qIndex: number } | { kind: 'own'; text: string };
  deadline?: number;
  pick?: string;
  votes?: Record<string, 'up' | 'down'>;
  result?: 'right' | 'wrong';
  timedOut?: boolean;
}

function HotChair({ seat, tone, burning }: { seat?: SquadPlayer; tone: string; burning: boolean }) {
  return (
    <div className="sg-chair" data-burning={burning}>
      <svg viewBox="0 0 120 140" aria-hidden="true">
        <g className="sg-flames">
          <path d="M22 70 C10 50 24 38 20 20 C34 34 40 46 36 70 Z" />
          <path d="M98 70 C110 50 96 38 100 20 C86 34 80 46 84 70 Z" />
          <path d="M60 40 C46 26 58 12 56 0 C72 14 76 26 66 40 Z" />
        </g>
        <rect x="26" y="18" width="68" height="60" rx="16" className="sg-chair-back" />
        <rect x="18" y="74" width="84" height="22" rx="10" className="sg-chair-seat" />
        <rect x="26" y="94" width="10" height="38" rx="4" className="sg-chair-leg" />
        <rect x="84" y="94" width="10" height="38" rx="4" className="sg-chair-leg" />
      </svg>
      {seat && <span className="sg-chair-sitter"><Avatar player={seat} tone={tone} size="lg" ring /></span>}
    </div>
  );
}

function RoundTable({ players, seatUid, askerUid, center, bottle }: { players: SquadPlayer[]; seatUid?: string; askerUid?: string; center: React.ReactNode; bottle?: { to: number; key: number } }) {
  const n = Math.max(players.length, 1);
  const [angle, setAngle] = useState(0);
  useEffect(() => {
    if (!bottle) return;
    setAngle(0);
    const id = requestAnimationFrame(() => setAngle(bottle.to));
    return () => cancelAnimationFrame(id);
  }, [bottle?.key]);
  return (
    <div className="sg-table">
      <div className="sg-table-top">
        {bottle && <div className="sg-bottle" style={{ transform: `rotate(${angle}deg)` }} aria-hidden="true"><i /></div>}
        <div className="sg-table-center">{center}</div>
      </div>
      {players.map((p, i) => {
        const a = (-90 + (i * 360) / n) * (Math.PI / 180);
        const role = p.uid === seatUid ? 'seat' : p.uid === askerUid ? 'asker' : undefined;
        return (
          <div key={p.uid} className="sg-seat" data-role={role} style={{ left: `${50 + 44 * Math.cos(a)}%`, top: `${50 + 44 * Math.sin(a)}%` }}>
            <Avatar player={p} tone={TONES[i % TONES.length]} />
            <small>{p.name}</small>
            {role === 'asker' && <span className="sg-seat-badge"><HelpCircle size={12} /> сұрайды</span>}
            {role === 'seat' && <span className="sg-seat-badge sg-seat-badge--hot"><Flame size={12} /> орындықта</span>}
          </div>
        );
      })}
    </div>
  );
}

export function HotSeatGame({ room, quiz, players, me, canControl, onAnswered, onXp }: GameProps) {
  const hs = (quiz.hs || { phase: 'spin', sat: [], turn: 0, cursor: 0, streak: 0 }) as HotSeatState;
  const questions = quiz.questions || [];
  // Keep the clock ticking through the bottle animation too, or "spinning" never ends.
  const now = useNow(hs.phase === 'answer' || hs.phase === 'spin' || (!!hs.spinAt && Date.now() - hs.spinAt < 3000));
  const [own, setOwn] = useState('');
  const seat = players.find((p) => p.uid === hs.seatUid);
  const asker = players.find((p) => p.uid === hs.askerUid);
  const iSit = me.uid === hs.seatUid;
  // The asker referees; if they left, whoever controls the room does.
  const referee = asker ? me.uid === hs.askerUid : canControl;
  const spinning = !!hs.spinAt && Math.max(now, Date.now()) - hs.spinAt < 2600;
  const card = hs.card;
  const bankQ = card?.kind === 'bank' ? questions[card.qIndex] : undefined;
  const others = players.filter((p) => p.uid !== hs.seatUid);
  const draw = useMemo(() => (questions.length ? [0, 1, 2].map((k) => (hs.cursor + k) % questions.length).filter((v, i, a) => a.indexOf(v) === i) : []), [hs.cursor, questions.length]);

  const nextAsker = (after?: string) => {
    if (!others.length) return hs.seatUid;
    const i = others.findIndex((p) => p.uid === after);
    return others[(i + 1) % others.length].uid;
  };

  const spin = () => {
    const pool = players.filter((p) => !hs.sat.includes(p.uid));
    const choice = (pool.length ? pool : players)[Math.floor(Math.random() * (pool.length || players.length))];
    if (!choice) return;
    const rest = players.filter((p) => p.uid !== choice.uid);
    safePlaySound('playWheelTick');
    write(room.id, {
      hs: {
        ...hs, phase: 'ask', seatUid: choice.uid, askerUid: rest[0]?.uid || choice.uid, turn: 0, streak: 0,
        sat: Array.from(new Set([...hs.sat, choice.uid])), spinAt: Date.now(), card: null, pick: null, votes: {}, result: null, timedOut: false
      },
      // The call stage spotlights whoever is on the chair.
      currentActivePlayerId: choice.uid,
    });
  };

  const ask = (next: HotSeatState['card']) => {
    if (!next) return;
    safePlaySound('playBuzzerPress');
    write(room.id, {
      hs: { ...hs, phase: 'answer', card: next, deadline: Date.now() + HOTSEAT_SECONDS * 1000, pick: null, votes: {}, result: null, timedOut: false, cursor: next.kind === 'bank' ? next.qIndex + 1 : hs.cursor }
    });
    setOwn('');
  };

  const answer = (optionId: string) => {
    if (!bankQ || !iSit || hs.phase !== 'answer') return;
    const ok = sameId(optionId, correctId(bankQ));
    safePlaySound(ok ? 'playCorrectChime' : 'playWrongBuzzer');
    if (ok) confetti({ particleCount: 40, spread: 70, origin: { y: 0.6 } });
    onAnswered?.(bankQ, optionId);
    write(room.id, {
      hs: { ...hs, phase: 'verdict', pick: optionId, result: ok ? 'right' : 'wrong', streak: ok ? hs.streak + 1 : 0 },
      [`scores.${me.uid}`]: (quiz.scores?.[me.uid] || 0) + (ok ? 1 : 0),
    });
    if (ok) onXp?.(10, 'Ыстық орындықта дұрыс жауап! 🔥');
  };

  const vote = (v: 'up' | 'down') => write(room.id, { [`hs.votes.${me.uid}`]: v });

  const judgeOwn = () => {
    const votes = Object.values(hs.votes || {});
    const ok = votes.filter((v) => v === 'up').length >= votes.filter((v) => v === 'down').length && votes.length > 0;
    safePlaySound(ok ? 'playCorrectChime' : 'playWrongBuzzer');
    write(room.id, {
      hs: { ...hs, phase: 'verdict', result: ok ? 'right' : 'wrong', streak: ok ? hs.streak + 1 : 0 },
      ...(hs.seatUid ? { [`scores.${hs.seatUid}`]: (quiz.scores?.[hs.seatUid] || 0) + (ok ? 1 : 0) } : {}),
    });
  };

  const next = () => {
    const done = hs.turn + 1 >= HOTSEAT_TURNS || !seat;
    if (done && hs.sat.length >= players.length && players.length > 0) {
      write(room.id, { status: 'finished' });
      return;
    }
    if (done) write(room.id, { hs: { ...hs, phase: 'spin', card: null, pick: null, votes: {}, result: null, spinAt: null } });
    else write(room.id, { hs: { ...hs, phase: 'ask', turn: hs.turn + 1, askerUid: nextAsker(hs.askerUid), card: null, pick: null, votes: {}, result: null, timedOut: false } });
  };

  // Time-out: the referee closes a bank question nobody answered.
  useEffect(() => {
    if (!referee || hs.phase !== 'answer' || card?.kind !== 'bank' || !hs.deadline) return;
    const wait = hs.deadline + 1200 - Date.now();
    const t = window.setTimeout(() => {
      safePlaySound('playWrongBuzzer');
      write(room.id, { hs: { ...hs, phase: 'verdict', result: 'wrong', timedOut: true, streak: 0 } });
    }, Math.max(0, wait));
    return () => window.clearTimeout(t);
  }, [referee, hs.phase, hs.deadline, card?.kind]);

  // Celebrate a full streak on the chair.
  const prevResult = useRef<string | undefined>(undefined);
  useEffect(() => {
    if (hs.phase === 'verdict' && hs.result === 'right' && hs.streak >= HOTSEAT_TURNS && prevResult.current !== `${hs.seatUid}-${hs.turn}`) {
      prevResult.current = `${hs.seatUid}-${hs.turn}`;
      confetti({ particleCount: 120, spread: 100, origin: { y: 0.5 } });
    }
  }, [hs.phase, hs.result, hs.streak]);

  const seatTone = toneOf(players, hs.seatUid);
  const bottleTo = (() => {
    const i = players.findIndex((p) => p.uid === hs.seatUid);
    return i < 0 ? 0 : 360 * 4 + (i * 360) / Math.max(players.length, 1);
  })();

  /* centre of the table: the chair and the current step */
  let center: React.ReactNode;
  if (hs.phase === 'spin' || spinning) {
    center = (
      <div className="sg-center">
        <HotChair tone={seatTone} burning={false} />
        {spinning ? <strong className="sg-center-title">Бөтелке айналуда…</strong> : (
          <>
            <strong className="sg-center-title">Орындық бос</strong>
            <button className="sg-btn sg-btn--hot" onClick={spin}><Shuffle size={18} /> Бөтелкені айналдыр</button>
            <small>{players.length - hs.sat.length > 0 ? `Әлі отырмағандар: ${players.length - hs.sat.length}` : 'Барлығы отырды — тағы бір айналым'}</small>
          </>
        )}
      </div>
    );
  } else {
    center = (
      <div className="sg-center">
        <HotChair seat={seat} tone={seatTone} burning />
        <strong className="sg-center-title">{seat?.name || 'Орындық'}{iSit && ' · Сіз'}</strong>
        <span className="sg-turns" aria-label={`${hs.turn + 1}-сұрақ, барлығы ${HOTSEAT_TURNS}`}>
          {Array.from({ length: HOTSEAT_TURNS }, (_, i) => <i key={i} data-state={i < hs.turn ? 'done' : i === hs.turn ? 'now' : 'todo'} />)}
        </span>
      </div>
    );
  }

  return (
    <section className="sg sg-hotseat" aria-label="Ыстық орындық ойыны">
      <GameHead icon={<Flame size={18} />} title="Ыстық орындық" tone="orange" note={`Орындықта ${HOTSEAT_TURNS} сұрақ, сосын бөтелке қайта айналады`} />
      <div className="sg-hotseat-grid">
        <RoundTable players={players} seatUid={spinning ? undefined : hs.seatUid} askerUid={spinning ? undefined : hs.askerUid} center={center} bottle={spinning && hs.spinAt ? { to: bottleTo, key: hs.spinAt } : undefined} />

        <div className="sg-panel">
          {(hs.phase === 'spin' || spinning) && (
            <div className="sg-howto">
              <h3>Қалай ойнаймыз?</h3>
              <ol>
                <li><Shuffle size={15} /> Бөтелке кім орындыққа отыратынын таңдайды.</li>
                <li><HelpCircle size={15} /> Қалғандар кезекпен сұрақ қояды: банктен карта немесе өз сұрағы.</li>
                <li><Mic size={15} /> Өз сұрағына орындықтағы адам ауызша жауап береді, класс 👍/👎 дауыс береді.</li>
                <li><Flame size={15} /> {HOTSEAT_TURNS}/{HOTSEAT_TURNS} дұрыс — «Отқа төзімді» белгісі!</li>
              </ol>
            </div>
          )}

          {!spinning && hs.phase === 'ask' && (
            me.uid === hs.askerUid || (!asker && canControl) ? (
              <div className="sg-ask">
                <span className="sg-kicker"><HelpCircle size={14} /> Сенің кезегің: {seat?.name}-ге сұрақ таңда</span>
                <div className="sg-deck">
                  {draw.map((qi, k) => (
                    <button key={qi} className="sg-deckcard" style={{ ['--k' as any]: k }} onClick={() => ask({ kind: 'bank', qIndex: qi })}>
                      <small>Карта {k + 1}{questions[qi]?.difficulty ? ` · ${questions[qi].difficulty}` : ''}</small>
                      <span>{questionText(questions[qi] as any)}</span>
                    </button>
                  ))}
                </div>
                <form className="sg-own" onSubmit={(e) => { e.preventDefault(); if (own.trim()) ask({ kind: 'own', text: own.trim() }); }}>
                  <label htmlFor="sg-own-q"><PenLine size={14} /> Немесе өз сұрағың (ауызша жауап)</label>
                  <div>
                    <input id="sg-own-q" value={own} maxLength={200} onChange={(e) => setOwn(e.target.value)} placeholder="Мысалы: Алаш партиясының көсемі кім?" />
                    <button className="sg-btn" disabled={!own.trim()} aria-label="Сұрақты қою"><Send size={16} /></button>
                  </div>
                </form>
              </div>
            ) : (
              <div className="sg-wait">
                <Avatar player={asker} tone={toneOf(players, hs.askerUid)} />
                <p><b>{asker?.name || 'Сұраушы'}</b> {seat?.name}-ге сұрақ таңдап жатыр…</p>
                {iSit && <small>Дайындал! Сұрақ кез келген сәтте келеді 🔥</small>}
              </div>
            )
          )}

          {hs.phase === 'answer' && card?.kind === 'bank' && bankQ && (
            <QuestionCard q={bankQ} kicker={<><span><HelpCircle size={14} /> {asker?.name || 'Класс'} сұрайды</span><Fuse deadline={hs.deadline} seconds={HOTSEAT_SECONDS} now={now} /></>}>
              <Options q={bankQ} revealed={false} disabled={!iSit} onPick={answer} />
              {!iSit && <p className="sg-hint"><Eye size={14} /> Тек {seat?.name} жауап береді. Ойыңда өзің де шешіп көр!</p>}
            </QuestionCard>
          )}

          {hs.phase === 'answer' && card?.kind === 'own' && (
            <div className="sg-card">
              <div className="sg-card-kicker"><span><Mic size={14} /> {asker?.name || 'Класс'} өз сұрағын қойды</span></div>
              <p className="sg-card-q">{card.text}</p>
              <p className="sg-hint">{iSit ? 'Микрофонды қосып, ауызша жауап бер. Класс бағалайды.' : `${seat?.name} ауызша жауап береді. Дұрыс па?`}</p>
              {!iSit && (
                <div className="sg-votes">
                  <button className="sg-vote" data-on={hs.votes?.[me.uid] === 'up'} onClick={() => vote('up')}><ThumbsUp size={18} /> Дұрыс</button>
                  <button className="sg-vote sg-vote--down" data-on={hs.votes?.[me.uid] === 'down'} onClick={() => vote('down')}><ThumbsDown size={18} /> Қате</button>
                </div>
              )}
              <p className="sg-tally">👍 {Object.values(hs.votes || {}).filter((v) => v === 'up').length} · 👎 {Object.values(hs.votes || {}).filter((v) => v === 'down').length}</p>
              {referee && <button className="sg-btn sg-btn--wide" onClick={judgeOwn} disabled={!Object.keys(hs.votes || {}).length}><Check size={16} /> Дауысты жабу</button>}
            </div>
          )}

          {hs.phase === 'verdict' && (
            <div className="sg-card">
              <Stamp ok={hs.result === 'right'}>{hs.timedOut ? 'Уақыт бітті' : hs.result === 'right' ? 'Дұрыс!' : 'Қате'}</Stamp>
              {bankQ && card?.kind === 'bank' && (
                <>
                  <p className="sg-card-q sg-card-q--sm">{questionText(bankQ as any)}</p>
                  <Options q={bankQ} picked={hs.pick} revealed disabled onPick={() => {}} />
                  {bankQ.explanation && <p className="sg-explain"><Sparkles size={14} /> {bankQ.explanation}</p>}
                </>
              )}
              {card?.kind === 'own' && <p className="sg-card-q sg-card-q--sm">{card.text}</p>}
              {hs.result === 'right' && hs.streak >= HOTSEAT_TURNS && <p className="sg-badge-win"><Flame size={16} /> {seat?.name} — Отқа төзімді! {HOTSEAT_TURNS}/{HOTSEAT_TURNS}</p>}
              {(referee || canControl) && (
                <button className="sg-btn sg-btn--wide" onClick={next}>
                  <ArrowRight size={16} /> {hs.turn + 1 >= HOTSEAT_TURNS ? (hs.sat.length >= players.length ? 'Ойынды аяқтау' : 'Бөтелкеге қайту') : 'Келесі сұрақ'}
                </button>
              )}
            </div>
          )}
        </div>
      </div>
      <Scoreboard quiz={quiz} players={players} highlight={hs.seatUid} />
      {canControl && <EndGame roomId={room.id} />}
    </section>
  );
}

/* ═════════════════════════════════════════════════════════════════
   2. МЕН МҰҒАЛІММІН — Teacher mode
   ═════════════════════════════════════════════════════════════════ */

interface TeacherState {
  teacherUid: string;
  teacherName?: string;
  phase: 'board' | 'question' | 'reveal';
  board: string;
  asked: number;
  cursor: number;
  qIndex?: number | null;
  custom?: { text: string; options: { id: string; text: string }[]; correctAnswerId: string } | null;
  deadline?: number;
  calledUid?: string | null;
  callAt?: number;
  confused: Record<string, boolean>;
  hands: Record<string, number>;
}

export function TeacherGame({ room, quiz, players, me, canControl, onAnswered, onXp }: GameProps) {
  const tc = (quiz.tc || { teacherUid: me.uid, phase: 'board', board: '', asked: 0, cursor: 0, confused: {}, hands: {} }) as TeacherState;
  const questions = quiz.questions || [];
  const isTeacher = me.uid === tc.teacherUid;
  const teacher = players.find((p) => p.uid === tc.teacherUid) || { uid: tc.teacherUid, name: tc.teacherName || 'Мұғалім' };
  const students = players.filter((p) => p.uid !== tc.teacherUid);
  const now = useNow(tc.phase === 'question' || (!!tc.callAt && Date.now() - tc.callAt < 3000));
  const [draft, setDraft] = useState(tc.board);
  const [composer, setComposer] = useState<null | { text: string; options: string[]; correct: number }>(null);
  useEffect(() => { if (!isTeacher) setDraft(tc.board); }, [tc.board, isTeacher]);

  const q: Question | undefined = tc.custom
    ? ({ id: `custom-${tc.asked}`, question: tc.custom.text, options: tc.custom.options, correctAnswerId: tc.custom.correctAnswerId } as unknown as Question)
    : typeof tc.qIndex === 'number' ? questions[tc.qIndex] : undefined;
  const myAnswer = quiz.answers?.[me.uid]?.[tc.asked]?.optionId as string | undefined;
  const answeredUids = students.filter((s) => quiz.answers?.[s.uid]?.[tc.asked]);
  const counts: Record<string, number> = {};
  students.forEach((s) => { const a = quiz.answers?.[s.uid]?.[tc.asked]?.optionId; if (a) counts[a] = (counts[a] || 0) + 1; });
  const rightCount = q ? students.filter((s) => sameId(quiz.answers?.[s.uid]?.[tc.asked]?.optionId, correctId(q))).length : 0;
  const confusedCount = students.filter((s) => tc.confused?.[s.uid]).length;
  const handsUp = students.filter((s) => tc.hands?.[s.uid]).sort((a, b) => tc.hands[a.uid] - tc.hands[b.uid]);
  const called = players.find((p) => p.uid === tc.calledUid);
  const rolling = !!tc.callAt && now - tc.callAt < 2200;

  const publishBoard = () => write(room.id, { 'tc.board': draft.trim().slice(0, 600) });
  const launch = (patch: Partial<TeacherState>) => {
    safePlaySound('playBuzzerPress');
    write(room.id, { tc: { ...tc, ...patch, phase: 'question', asked: tc.asked + 1, deadline: Date.now() + TEACHER_SECONDS * 1000, confused: {} } });
  };
  const launchNext = () => { if (questions.length) launch({ qIndex: tc.cursor % questions.length, cursor: tc.cursor + 1, custom: null }); };
  const launchCustom = () => {
    if (!composer) return;
    const opts = composer.options.map((t, i) => ({ id: LETTERS[i], text: t.trim() })).filter((o) => o.text);
    if (!composer.text.trim() || opts.length < 2) return;
    // Firestore rejects `undefined`, so a custom question clears the bank index with null.
    launch({ custom: { text: composer.text.trim(), options: opts, correctAnswerId: LETTERS[Math.min(composer.correct, opts.length - 1)] }, qIndex: null });
    setComposer(null);
  };
  const reveal = () => {
    safePlaySound('playCorrectChime');
    write(room.id, { 'tc.phase': 'reveal' });
    if (q && rightCount === students.length && students.length > 0) confetti({ particleCount: 60, spread: 80, origin: { y: 0.6 } });
  };
  const toBoard = () => write(room.id, { 'tc.phase': 'board', 'tc.calledUid': null });
  const callRandom = () => {
    if (!students.length) return;
    const pick = students[Math.floor(Math.random() * students.length)];
    safePlaySound('playWheelTick');
    write(room.id, { 'tc.calledUid': pick.uid, 'tc.callAt': Date.now(), [`tc.hands.${pick.uid}`]: null });
  };
  const passChalk = () => {
    const order = players;
    const i = order.findIndex((p) => p.uid === tc.teacherUid);
    const nextT = order[(i + 1) % Math.max(order.length, 1)];
    if (nextT) write(room.id, { tc: { ...tc, teacherUid: nextT.uid, teacherName: nextT.name, phase: 'board', calledUid: null, hands: {}, confused: {} }, teacherPlayerId: nextT.uid, teacherPlayerName: nextT.name });
  };

  const answer = (optionId: string) => {
    if (!q || isTeacher || tc.phase !== 'question' || myAnswer) return;
    const ok = sameId(optionId, correctId(q));
    safePlaySound(ok ? 'playCorrectChime' : 'playWrong');
    if (!tc.custom) onAnswered?.(q, optionId);
    write(room.id, {
      [`answers.${me.uid}.${tc.asked}`]: { optionId, isCorrect: ok, timestamp: Date.now() },
      [`scores.${me.uid}`]: (quiz.scores?.[me.uid] || 0) + (ok ? 1 : 0),
    });
    if (ok) onXp?.(5, 'Мұғалімнің сұрағына дұрыс жауап! ✏️');
  };
  const toggleHand = () => write(room.id, { [`tc.hands.${me.uid}`]: tc.hands?.[me.uid] ? null : Date.now() });
  const toggleConfused = () => write(room.id, { [`tc.confused.${me.uid}`]: !tc.confused?.[me.uid] });

  // The class's clock runs out → the teacher's device reveals.
  useEffect(() => {
    if (!isTeacher || tc.phase !== 'question' || !tc.deadline) return;
    const t = window.setTimeout(reveal, Math.max(0, tc.deadline + 800 - Date.now()));
    return () => window.clearTimeout(t);
  }, [isTeacher, tc.phase, tc.deadline]);

  return (
    <section className="sg sg-teacher" aria-label="Мен мұғаліммін">
      <GameHead icon={<PenLine size={18} />} title="Мен мұғаліммін" tone="green" note={`${teacher.name} сабақ жүргізіп жатыр`} />

      <div className="sg-classroom">
        <div className="sg-board-wrap">
          <div className="sg-board">
            <div className="sg-board-head">
              <span><Avatar player={teacher as SquadPlayer} tone="green" size="sm" /> {teacher.name}{isTeacher && ' · Сіз'}</span>
              {tc.phase === 'question' && <Fuse deadline={tc.deadline} seconds={TEACHER_SECONDS} now={now} />}
            </div>
            {tc.phase === 'board' || !q ? (
              isTeacher ? (
                <div className="sg-board-edit">
                  <textarea value={draft} onChange={(e) => setDraft(e.target.value)} maxLength={600} aria-label="Тақтаға жазу" placeholder={'Тақтаға жаз: тақырып, дата, басты ой…\nМысалы: 1917 — Алаш партиясы құрылды'} />
                  <button className="sg-chalk-btn" onClick={publishBoard} disabled={draft.trim() === tc.board}><PenLine size={15} /> Тақтаға шығару</button>
                </div>
              ) : (
                <p className="sg-chalk">{tc.board || 'Мұғалім тақтаға жазуға дайындалып жатыр…'}</p>
              )
            ) : (
              <div className="sg-board-q">
                <p className="sg-chalk sg-chalk--q">{questionText(q as any)}</p>
                <Options q={q} picked={myAnswer} revealed={tc.phase === 'reveal'} disabled={isTeacher || !!myAnswer || tc.phase !== 'question'} onPick={answer} counts={isTeacher || tc.phase === 'reveal' ? counts : undefined} />
                {tc.phase === 'reveal' && q.explanation && <p className="sg-explain"><Sparkles size={14} /> {q.explanation}</p>}
              </div>
            )}
            <div className="sg-board-tray" aria-hidden="true"><i /><i /><i /></div>
          </div>

          {(called || rolling) && (
            <div className="sg-called" data-rolling={rolling}>
              {rolling ? <><Shuffle size={18} /> Кім жауап береді…</> : <><Avatar player={called} tone={toneOf(players, called?.uid)} size="sm" /> <span><b>{called?.name}</b>, сен жауап бересің!</span></>}
            </div>
          )}
        </div>

        <aside className="sg-panel sg-teacher-side">
          {isTeacher ? (
            <>
              <span className="sg-kicker"><Crown size={14} /> Мұғалім пульті</span>
              <div className="sg-meter" aria-label={`${confusedCount} оқушы түсінбеді`}>
                <span>Түсінбегендер</span>
                <div><i style={{ transform: `scaleX(${students.length ? confusedCount / students.length : 0})` }} /></div>
                <b>{confusedCount}/{students.length}</b>
              </div>
              {tc.phase !== 'board' && q && (
                <div className="sg-meter sg-meter--good" aria-label={`${answeredUids.length} оқушы жауап берді`}>
                  <span>{tc.phase === 'reveal' ? 'Дұрыс жауап' : 'Жауап берді'}</span>
                  <div><i style={{ transform: `scaleX(${students.length ? (tc.phase === 'reveal' ? rightCount : answeredUids.length) / students.length : 0})` }} /></div>
                  <b>{tc.phase === 'reveal' ? rightCount : answeredUids.length}/{students.length}</b>
                </div>
              )}
              <div className="sg-tools">
                {tc.phase === 'question' ? (
                  <button className="sg-btn sg-btn--wide" onClick={reveal}><Eye size={16} /> Жауапты ашу</button>
                ) : (
                  <>
                    <button className="sg-btn sg-btn--wide" onClick={launchNext} disabled={!questions.length}><Play size={16} /> Банктен сұрақ қою</button>
                    <button className="sg-tool" onClick={() => setComposer(composer ? null : { text: '', options: ['', '', '', ''], correct: 0 })}><PenLine size={16} /> Өз сұрағымды құрау</button>
                  </>
                )}
                {tc.phase === 'reveal' && <button className="sg-tool" onClick={toBoard}><ArrowRight size={16} /> Тақтаға оралу</button>}
                <button className="sg-tool" onClick={callRandom} disabled={!students.length}><Shuffle size={16} /> Кездейсоқ оқушы</button>
                <button className="sg-tool" onClick={passChalk} disabled={players.length < 2}><RotateCw size={16} /> Борды келесіге беру</button>
              </div>
              {composer && (
                <form className="sg-composer" onSubmit={(e) => { e.preventDefault(); launchCustom(); }}>
                  <input value={composer.text} maxLength={200} onChange={(e) => setComposer({ ...composer, text: e.target.value })} placeholder="Сұрақ мәтіні" aria-label="Сұрақ мәтіні" />
                  {composer.options.map((o, i) => (
                    <div key={i} className="sg-composer-row">
                      <button type="button" className="sg-composer-key" data-on={composer.correct === i} onClick={() => setComposer({ ...composer, correct: i })} aria-label={`${LETTERS[i]} дұрыс жауап`} aria-pressed={composer.correct === i}>{LETTERS[i]}</button>
                      <input value={o} maxLength={120} onChange={(e) => { const options = [...composer.options]; options[i] = e.target.value; setComposer({ ...composer, options }); }} placeholder={`${LETTERS[i]} нұсқасы`} aria-label={`${LETTERS[i]} нұсқасы`} />
                    </div>
                  ))}
                  <small>Дұрыс жауаптың әрпін бас. Кемінде екі нұсқа.</small>
                  <button className="sg-btn sg-btn--wide" disabled={!composer.text.trim() || composer.options.filter((o) => o.trim()).length < 2}><Send size={16} /> Сыныпқа жіберу</button>
                </form>
              )}
              {handsUp.length > 0 && (
                <div className="sg-hands">
                  <span className="sg-kicker"><Hand size={14} /> Қол көтергендер</span>
                  {handsUp.map((s) => (
                    <button key={s.uid} className="sg-hand-row" onClick={() => write(room.id, { 'tc.calledUid': s.uid, 'tc.callAt': 0, [`tc.hands.${s.uid}`]: null })}>
                      <Avatar player={s} tone={toneOf(players, s.uid)} size="sm" /> {s.name} <small>сөз беру</small>
                    </button>
                  ))}
                </div>
              )}
            </>
          ) : (
            <>
              <span className="sg-kicker"><Users size={14} /> Оқушы</span>
              <div className="sg-student-actions">
                <button className="sg-tool" data-on={!!tc.hands?.[me.uid]} onClick={toggleHand} aria-pressed={!!tc.hands?.[me.uid]}><Hand size={16} /> {tc.hands?.[me.uid] ? 'Қолды түсіру' : 'Сұрағым бар'}</button>
                <button className="sg-tool" data-on={!!tc.confused?.[me.uid]} onClick={toggleConfused} aria-pressed={!!tc.confused?.[me.uid]}><HelpCircle size={16} /> {tc.confused?.[me.uid] ? 'Енді түсіндім' : 'Түсінбедім'}</button>
              </div>
              {tc.phase === 'question' && <p className="sg-hint">{myAnswer ? 'Жауабың жіберілді. Мұғалім ашқанша күт.' : 'Тақтадағы сұраққа жауап бер!'}</p>}
              {tc.phase === 'reveal' && q && myAnswer && <Stamp ok={sameId(myAnswer, correctId(q))}>{sameId(myAnswer, correctId(q)) ? 'Дұрыс!' : 'Қате'}</Stamp>}
              {canControl && <button className="sg-tool" onClick={passChalk} disabled={players.length < 2}><RotateCw size={16} /> Мұғалімді ауыстыру</button>}
            </>
          )}
          <div className="sg-class">
            {students.map((s) => (
              <span key={s.uid} className="sg-desk" data-answered={!!quiz.answers?.[s.uid]?.[tc.asked] && tc.phase !== 'board'} data-confused={!!tc.confused?.[s.uid]} data-called={s.uid === tc.calledUid} title={s.name}>
                <Avatar player={s} tone={toneOf(players, s.uid)} size="sm" />
                {tc.hands?.[s.uid] ? <Hand size={12} className="sg-desk-hand" /> : null}
                <small>{s.name}</small>
              </span>
            ))}
            {!students.length && <p className="sg-hint">Сыныпта әзірге оқушы жоқ. Достарыңды шақыр!</p>}
          </div>
        </aside>
      </div>
      <Scoreboard quiz={quiz} players={students.length ? students : players} />
      {(canControl || isTeacher) && <EndGame roomId={room.id} label="Сабақты аяқтау" />}
    </section>
  );
}

/* ═════════════════════════════════════════════════════════════════
   3. ЕҢ АҚЫЛДЫ АМАН ҚАЛАДЫ — survival quiz
   ═════════════════════════════════════════════════════════════════ */

interface SurvivalState {
  phase: 'ready' | 'question' | 'reveal';
  round: number;
  deadline?: number;
  lives: Record<string, number>;
  out: Record<string, number>;
  startedAlive: number;
  lastLost?: string[];
  mercy?: boolean;
}

export function SurvivalGame({ room, quiz, players, me, canControl, onAnswered, onXp }: GameProps) {
  const sv = (quiz.sv || { phase: 'ready', round: 0, lives: {}, out: {}, startedAlive: players.length }) as SurvivalState;
  const questions = quiz.questions || [];
  const q = questions[sv.round];
  const now = useNow(sv.phase === 'question', 200);
  const lives = (uid: string) => sv.lives?.[uid] ?? 0;
  const alive = players.filter((p) => lives(p.uid) > 0);
  const iAmAlive = lives(me.uid) > 0;
  const myAnswer = quiz.answers?.[me.uid]?.[sv.round]?.optionId as string | undefined;
  const answeredAlive = alive.filter((p) => quiz.answers?.[p.uid]?.[sv.round]);
  const lastTick = useRef(0);

  const start = (round: number) => {
    safePlaySound('playBuzzerPress');
    write(room.id, { sv: { ...sv, phase: 'question', round, deadline: Date.now() + SURVIVAL_SECONDS * 1000, lastLost: [], mercy: false } });
  };

  const answer = (optionId: string) => {
    if (!q || !iAmAlive || sv.phase !== 'question' || myAnswer) return;
    const ok = sameId(optionId, correctId(q));
    safePlaySound('playPop');
    onAnswered?.(q, optionId);
    const fast = sv.deadline ? sv.deadline - Date.now() > (SURVIVAL_SECONDS * 1000) / 2 : false;
    write(room.id, {
      [`answers.${me.uid}.${sv.round}`]: { optionId, isCorrect: ok, timestamp: Date.now() },
      [`scores.${me.uid}`]: (quiz.scores?.[me.uid] || 0) + (ok ? (fast ? 2 : 1) : 0),
    });
  };

  // Referee (the room controller) closes the round when time is up or every survivor answered.
  const reveal = () => {
    const lost: string[] = [];
    const nextLives = { ...sv.lives };
    for (const p of alive) {
      const a = quiz.answers?.[p.uid]?.[sv.round];
      if (!a || !a.isCorrect) lost.push(p.uid);
    }
    // Mercy rule: if everyone still standing would fall at once, nobody does.
    const wouldAllDie = alive.length > 0 && alive.every((p) => !lost.includes(p.uid) ? false : lives(p.uid) <= 1);
    const mercy = wouldAllDie && alive.length > 1;
    const out = { ...sv.out };
    if (!mercy) lost.forEach((uid) => { nextLives[uid] = Math.max(0, lives(uid) - 1); if (nextLives[uid] === 0) out[uid] = sv.round; });
    write(room.id, { sv: { ...sv, phase: 'reveal', lives: nextLives, out, lastLost: lost, mercy } });
  };

  useEffect(() => {
    if (!canControl || sv.phase !== 'question' || !sv.deadline) return;
    if (alive.length > 0 && answeredAlive.length === alive.length) {
      const t = window.setTimeout(reveal, 700);
      return () => window.clearTimeout(t);
    }
    const t = window.setTimeout(reveal, Math.max(0, sv.deadline + 900 - Date.now()));
    return () => window.clearTimeout(t);
  }, [canControl, sv.phase, sv.deadline, answeredAlive.length, alive.length]);

  // Countdown ticks for the last five seconds.
  useEffect(() => {
    if (sv.phase !== 'question' || !sv.deadline) return;
    const left = Math.ceil((sv.deadline - now) / 1000);
    if (left <= 5 && left > 0 && left !== lastTick.current) { lastTick.current = left; safePlaySound('playCountdownTick'); }
  }, [now, sv.phase, sv.deadline]);

  // Sound + feedback when a round is revealed.
  const seenReveal = useRef<number>(-1);
  useEffect(() => {
    if (sv.phase !== 'reveal' || seenReveal.current === sv.round) return;
    seenReveal.current = sv.round;
    if (sv.lastLost?.includes(me.uid) && !sv.mercy) safePlaySound(lives(me.uid) === 0 ? 'playWrongBuzzer' : 'playWrong');
    else if (iAmAlive) { safePlaySound('playCorrectChime'); onXp?.(5, 'Раундтан аман өттің! ❤️'); }
  }, [sv.phase, sv.round]);

  const gameOver = sv.phase === 'reveal' && ((sv.startedAlive > 1 && alive.length <= 1) || alive.length === 0 || sv.round + 1 >= questions.length);
  const finish = () => {
    safePlaySound('playLevelUpFanfare');
    confetti({ particleCount: 160, spread: 110, origin: { y: 0.5 } });
    write(room.id, { status: 'finished', survivors: alive.map((p) => p.uid) });
  };

  const left = sv.deadline ? Math.max(0, (sv.deadline - now) / 1000) : SURVIVAL_SECONDS;
  const dash = 2 * Math.PI * 34;

  return (
    <section className="sg sg-survival" data-phase={sv.phase} aria-label="Ең ақылды аман қалады">
      <GameHead icon={<Skull size={18} />} title="Ең ақылды аман қалады" tone="pink" note={`Әрқайсыңда ${SURVIVAL_LIVES} өмір · ${SURVIVAL_SECONDS} секунд · соңғы қалған жеңеді`} />

      <div className="sg-arena">
        <div className="sg-alive" role="list" aria-label="Ойыншылар">
          {players.map((p) => {
            const l = lives(p.uid);
            const fell = sv.phase === 'reveal' && sv.lastLost?.includes(p.uid) && !sv.mercy;
            return (
              <div key={p.uid} role="listitem" className="sg-fighter" data-out={l === 0} data-hit={fell || undefined} data-answered={sv.phase === 'question' && !!quiz.answers?.[p.uid]?.[sv.round]}>
                <Avatar player={p} tone={toneOf(players, p.uid)} />
                <small>{p.name}{p.uid === me.uid && ' · Сіз'}</small>
                {l > 0 ? <Hearts lives={l} /> : <span className="sg-out"><Skull size={12} /> шықты</span>}
              </div>
            );
          })}
        </div>

        {sv.phase === 'ready' && (
          <div className="sg-card sg-ready">
            <span className="sg-big-icon"><Skull size={34} /></span>
            <h3>Тек ең ақылды аман қалады</h3>
            <p>Әр сұраққа {SURVIVAL_SECONDS} секунд. Қате немесе үнсіздік — бір өмір кетеді. Жылдам дұрыс жауап — екі ұпай. Бәрі бірден құласа, ешкім құламайды.</p>
            {canControl ? <button className="sg-btn sg-btn--hot sg-btn--wide" onClick={() => start(0)} disabled={!questions.length}><Play size={18} /> Бірінші раунд</button> : <p className="sg-hint">Бөлме иесі бастайды…</p>}
          </div>
        )}

        {q && sv.phase !== 'ready' && (
          <QuestionCard
            q={q}
            kicker={
              <>
                <span><Flag size={14} /> Раунд {sv.round + 1} · аман: {alive.length}</span>
                {sv.phase === 'question' && (
                  <span className="sg-ring" data-hot={left < 5} role="timer" aria-label={`${Math.ceil(left)} секунд`}>
                    <svg viewBox="0 0 80 80"><circle cx="40" cy="40" r="34" /><circle cx="40" cy="40" r="34" style={{ strokeDasharray: dash, strokeDashoffset: dash * (1 - left / SURVIVAL_SECONDS) }} /></svg>
                    <b>{Math.ceil(left)}</b>
                  </span>
                )}
              </>
            }
          >
            <Options q={q} picked={myAnswer} revealed={sv.phase === 'reveal'} disabled={!iAmAlive || !!myAnswer || sv.phase !== 'question'} onPick={answer} />
            {sv.phase === 'question' && !iAmAlive && <p className="sg-hint"><Skull size={14} /> Сен шықтың — енді көрермен боласың.</p>}
            {sv.phase === 'question' && iAmAlive && myAnswer && <p className="sg-hint"><Check size={14} /> Жауап қабылданды. Қалғандарын күтеміз ({answeredAlive.length}/{alive.length})</p>}
            {sv.phase === 'reveal' && (
              <div className="sg-reveal">
                {sv.mercy ? <p className="sg-badge-win"><Heart size={16} /> Бәрі бірден құлайтын еді — бұл раундта ешкім өмір жоғалтпайды!</p>
                  : sv.lastLost?.length ? <p className="sg-lost"><Skull size={16} /> Өмір жоғалтқандар: {sv.lastLost.map((uid) => nameOf(players, uid)).join(', ')}</p>
                  : <p className="sg-badge-win"><Sparkles size={16} /> Бәрі дұрыс! Ешкім құламады.</p>}
                {q.explanation && <p className="sg-explain"><Sparkles size={14} /> {q.explanation}</p>}
                {canControl && (gameOver
                  ? <button className="sg-btn sg-btn--hot sg-btn--wide" onClick={finish}><Trophy size={18} /> {alive.length === 1 ? `${alive[0].name} — ең ақылды!` : 'Нәтижелер'}</button>
                  : <button className="sg-btn sg-btn--wide" onClick={() => start(sv.round + 1)}><ArrowRight size={18} /> Келесі раунд</button>)}
              </div>
            )}
          </QuestionCard>
        )}
      </div>
      <Scoreboard quiz={quiz} players={players} />
      {canControl && <EndGame roomId={room.id} />}
    </section>
  );
}

/* ═════════════════════════════════════════════════════════════════
   4. КІМ БІРІНШІ? — buzzer race
   ═════════════════════════════════════════════════════════════════ */

export const BUZZ_READ_MS = 3000;
export const BUZZ_OPEN_SECONDS = 15;
export const BUZZ_ANSWER_SECONDS = 10;

interface WhoKnowsState {
  phase: 'ready' | 'read' | 'answer' | 'result';
  round: number;
  openAt?: number;
  closeAt?: number;
  buzzUid?: string | null;
  buzzAt?: number;
  deadline?: number;
  locked: string[];
  pick?: string | null;
  result?: 'right' | 'wrong' | 'nobody' | null;
}

export function WhoKnowsGame({ room, quiz, players, me, canControl, onAnswered, onXp }: GameProps) {
  const wk = (quiz.wk || { phase: 'ready', round: 0, locked: [] }) as WhoKnowsState;
  const questions = quiz.questions || [];
  const q = questions[wk.round];
  const now = useNow(wk.phase === 'read' || wk.phase === 'answer', 100);
  const open = wk.phase === 'read' && !!wk.openAt && now >= wk.openAt;
  const locked = wk.locked || [];
  const iLocked = locked.includes(me.uid);
  const iBuzzed = wk.buzzUid === me.uid;
  const buzzer = players.find((p) => p.uid === wk.buzzUid);

  const startRound = (round: number) => {
    safePlaySound('playCountdownTick');
    const openAt = Date.now() + BUZZ_READ_MS;
    write(room.id, { wk: { phase: 'read', round, openAt, closeAt: openAt + BUZZ_OPEN_SECONDS * 1000, buzzUid: null, locked: [], pick: null, result: null } });
  };

  // First press wins: a transaction so two simultaneous presses cannot both win.
  const buzz = async () => {
    if (!open || iLocked || wk.buzzUid) return;
    safePlaySound('playBuzzerPress');
    const ref = doc(db, 'studyRooms', room.id);
    try {
      await runTransaction(db, async (tx) => {
        const snap = await tx.get(ref);
        const cur = snap.data()?.activeQuiz?.wk as WhoKnowsState | undefined;
        if (!cur || cur.phase !== 'read' || cur.buzzUid || (cur.locked || []).includes(me.uid)) return;
        tx.update(ref, { 'activeQuiz.wk.phase': 'answer', 'activeQuiz.wk.buzzUid': me.uid, 'activeQuiz.wk.buzzAt': Date.now(), 'activeQuiz.wk.deadline': Date.now() + BUZZ_ANSWER_SECONDS * 1000 });
      });
    } catch (e) { console.warn('Buzz failed:', e); }
  };

  const wrongOrTimeout = (uid: string, pick: string | null) => {
    const nextLocked = Array.from(new Set([...locked, uid]));
    const everyoneTried = players.every((p) => nextLocked.includes(p.uid));
    if (everyoneTried) write(room.id, { wk: { ...wk, phase: 'result', locked: nextLocked, pick, result: 'wrong' } });
    else {
      // The buzzer reopens for the rest straight away.
      const openAt = Date.now() + 600;
      write(room.id, { wk: { ...wk, phase: 'read', locked: nextLocked, buzzUid: null, pick: null, openAt, closeAt: openAt + BUZZ_OPEN_SECONDS * 1000 } });
    }
  };

  const answer = (optionId: string) => {
    if (!q || !iBuzzed || wk.phase !== 'answer') return;
    const ok = sameId(optionId, correctId(q));
    onAnswered?.(q, optionId);
    if (ok) {
      safePlaySound('playCorrectChime');
      confetti({ particleCount: 50, spread: 70, origin: { y: 0.6 } });
      write(room.id, { wk: { ...wk, phase: 'result', pick: optionId, result: 'right' }, [`scores.${me.uid}`]: (quiz.scores?.[me.uid] || 0) + 1 });
      onXp?.(10, 'Бірінші бастың және дұрыс! ⚡');
    } else {
      safePlaySound('playWrongBuzzer');
      wrongOrTimeout(me.uid, optionId);
    }
  };

  // Referee (room controller): nobody buzzed in time, or the buzzer winner went silent.
  useEffect(() => {
    if (!canControl) return;
    if (wk.phase === 'read' && wk.closeAt) {
      const t = window.setTimeout(() => write(room.id, { wk: { ...wk, phase: 'result', result: 'nobody' } }), Math.max(0, wk.closeAt - Date.now()));
      return () => window.clearTimeout(t);
    }
    if (wk.phase === 'answer' && wk.deadline && wk.buzzUid) {
      const t = window.setTimeout(() => { safePlaySound('playWrongBuzzer'); wrongOrTimeout(wk.buzzUid!, null); }, Math.max(0, wk.deadline + 900 - Date.now()));
      return () => window.clearTimeout(t);
    }
  }, [canControl, wk.phase, wk.closeAt, wk.deadline, wk.buzzUid]);

  // Space bar is the buzzer.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code !== 'Space' || e.repeat || (e.target as HTMLElement)?.closest('input, textarea, select')) return;
      if (open && !iLocked && !wk.buzzUid) { e.preventDefault(); void buzz(); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const countdown = wk.openAt ? Math.max(0, Math.ceil((wk.openAt - now) / 1000)) : 0;
  const reaction = wk.buzzAt && wk.openAt ? Math.max(0, (wk.buzzAt - wk.openAt) / 1000) : 0;
  const last = wk.round + 1 >= questions.length;

  return (
    <section className="sg sg-whoknows" data-phase={wk.phase} aria-label="Кім бірінші?">
      <GameHead icon={<Zap size={18} />} title="Кім бірінші?" tone="yellow" note="Сұрақты оқы, батырманы бірінші бас (немесе Space), 10 секундта жауап бер" />

      {wk.phase === 'ready' || !q ? (
        <div className="sg-card sg-ready">
          <span className="sg-big-icon sg-big-icon--yellow"><Zap size={34} /></span>
          <h3>Ең жылдам саусақ кімде?</h3>
          <p>Сұрақ шығады, 3 секунд оқуға беріледі, сосын батырма жанады. Бірінші басқан жауап береді. Қате болса — батырма қалғандарға қайта ашылады.</p>
          {canControl ? <button className="sg-btn sg-btn--wide" onClick={() => startRound(0)} disabled={!questions.length}><Play size={18} /> Бастау</button> : <p className="sg-hint">Бөлме иесі бастайды…</p>}
        </div>
      ) : (
        <>
          <QuestionCard q={q} kicker={<><span><Flag size={14} /> Сұрақ {wk.round + 1}/{questions.length}</span>{wk.phase === 'answer' && <Fuse deadline={wk.deadline} seconds={BUZZ_ANSWER_SECONDS} now={now} />}</>}>
            <Options q={q} picked={wk.pick || undefined} revealed={wk.phase === 'result'} disabled={!iBuzzed || wk.phase !== 'answer'} onPick={answer} />
          </QuestionCard>

          <div className="sg-buzz-zone">
            {wk.phase === 'read' && (
              <button
                className="sg-buzzer"
                data-state={!open ? 'wait' : iLocked ? 'locked' : 'live'}
                onClick={buzz}
                disabled={!open || iLocked}
                aria-label={!open ? `${countdown} секундтан кейін ашылады` : iLocked ? 'Сіз бұл сұраққа жауап бердіңіз' : 'Мен білемін!'}
              >
                <span className="sg-buzzer-cap">{!open ? countdown : iLocked ? <X size={40} /> : 'МЕН БІЛЕМІН!'}</span>
              </button>
            )}
            {wk.phase === 'answer' && (
              <div className="sg-buzz-winner">
                <Avatar player={buzzer} tone={toneOf(players, wk.buzzUid || undefined)} size="lg" ring />
                <p><b>{buzzer?.name || 'Ойыншы'}</b> бірінші басты! <small>{reaction.toFixed(2)} с</small></p>
                {iBuzzed ? <span className="sg-kicker">Жауабыңды таңда!</span> : <span className="sg-hint">Ол жауап беріп жатыр…</span>}
              </div>
            )}
            {wk.phase === 'result' && (
              <div className="sg-buzz-winner">
                {wk.result === 'right' ? <Stamp ok>{buzzer?.name} — дұрыс!</Stamp> : wk.result === 'nobody' ? <Stamp ok={false}>Ешкім баспады</Stamp> : <Stamp ok={false}>Ешкім таппады</Stamp>}
                {q.explanation && <p className="sg-explain"><Sparkles size={14} /> {q.explanation}</p>}
                {canControl && (last
                  ? <button className="sg-btn sg-btn--wide" onClick={() => write(room.id, { status: 'finished' })}><Trophy size={18} /> Нәтижелер</button>
                  : <button className="sg-btn sg-btn--wide" onClick={() => startRound(wk.round + 1)}><ArrowRight size={18} /> Келесі сұрақ</button>)}
              </div>
            )}
            {locked.length > 0 && wk.phase !== 'result' && <p className="sg-hint"><X size={14} /> Қателескендер: {locked.map((uid) => nameOf(players, uid)).join(', ')}</p>}
          </div>
        </>
      )}
      <Scoreboard quiz={quiz} players={players} highlight={wk.buzzUid || undefined} />
      {canControl && <EndGame roomId={room.id} />}
    </section>
  );
}

/* ═════════════════════════════════════════════════════════════════
   5. BATTLE — 1 v 1 duel with health bars
   ═════════════════════════════════════════════════════════════════ */

export const BATTLE_HP = 100;
export const BATTLE_SECONDS = 12;
const HIT = 25;
const FIRST_BONUS = 10;

interface BattleState {
  phase: 'pick' | 'question' | 'reveal' | 'ko';
  a?: string;
  b?: string;
  hp: Record<string, number>;
  round: number;
  qIndex?: number;
  deadline?: number;
  cheers: Record<string, 'a' | 'b'>;
  hits?: Record<string, number>;
  winner?: string | null;
  match?: number;
}

export function BattleGame({ room, quiz, players, me, canControl, onAnswered, onXp }: GameProps) {
  const bt = (quiz.bt || { phase: 'pick', hp: {}, round: 0, cheers: {} }) as BattleState;
  const questions = quiz.questions || [];
  const q = typeof bt.qIndex === 'number' ? questions[bt.qIndex % Math.max(questions.length, 1)] : undefined;
  const A = players.find((p) => p.uid === bt.a);
  const B = players.find((p) => p.uid === bt.b);
  const iFight = me.uid === bt.a || me.uid === bt.b;
  const now = useNow(bt.phase === 'question', 200);
  const [pickA, setPickA] = useState<string>('');
  const [pickB, setPickB] = useState<string>('');
  // Answers are keyed per match and round, so a rematch never sees the last fight's answers.
  const key = `b${bt.match || 0}_${bt.round}`;
  const ans = (uid?: string) => (uid ? (quiz.answers?.[uid] as any)?.[key] : undefined) as { optionId: string; isCorrect: boolean; timestamp: number } | undefined;
  const myAnswer = ans(me.uid)?.optionId;
  const cheersA = Object.values(bt.cheers || {}).filter((v) => v === 'a').length;
  const cheersB = Object.values(bt.cheers || {}).filter((v) => v === 'b').length;

  const fight = (a: string, b: string) => {
    if (!a || !b || a === b) return;
    safePlaySound('playBuzzerPress');
    write(room.id, { bt: { phase: 'question', a, b, hp: { [a]: BATTLE_HP, [b]: BATTLE_HP }, round: 1, qIndex: bt.qIndex !== undefined ? (bt.qIndex as number) + 1 : 0, deadline: Date.now() + BATTLE_SECONDS * 1000, cheers: {}, hits: {}, winner: null, match: (bt.match || 0) + 1 } });
  };
  const nextRound = () => {
    safePlaySound('playBuzzerPress');
    write(room.id, { bt: { ...bt, phase: 'question', round: bt.round + 1, qIndex: (bt.qIndex || 0) + 1, deadline: Date.now() + BATTLE_SECONDS * 1000, hits: {} } });
  };
  const answer = (optionId: string) => {
    if (!q || !iFight || bt.phase !== 'question' || myAnswer) return;
    const ok = sameId(optionId, correctId(q));
    safePlaySound('playPop');
    onAnswered?.(q, optionId);
    write(room.id, { [`answers.${me.uid}.${key}`]: { optionId, isCorrect: ok, timestamp: Date.now() } });
  };
  const cheer = (side: 'a' | 'b') => { safePlaySound('playBip'); write(room.id, { [`bt.cheers.${me.uid}`]: side }); };

  // Referee: both answered or time is up → damage.
  const resolve = () => {
    if (!bt.a || !bt.b) return;
    const ra = ans(bt.a), rb = ans(bt.b);
    const hits: Record<string, number> = { [bt.a]: 0, [bt.b]: 0 };
    const firstRight = [ra?.isCorrect ? { uid: bt.a, t: ra.timestamp } : null, rb?.isCorrect ? { uid: bt.b, t: rb.timestamp } : null].filter(Boolean).sort((x, y) => x!.t - y!.t)[0];
    if (ra?.isCorrect) hits[bt.b] += HIT + (firstRight?.uid === bt.a ? FIRST_BONUS : 0);
    if (rb?.isCorrect) hits[bt.a] += HIT + (firstRight?.uid === bt.b ? FIRST_BONUS : 0);
    const hp = { [bt.a]: Math.max(0, (bt.hp[bt.a] ?? BATTLE_HP) - hits[bt.a]), [bt.b]: Math.max(0, (bt.hp[bt.b] ?? BATTLE_HP) - hits[bt.b]) };
    const ko = hp[bt.a] === 0 || hp[bt.b] === 0;
    const winner = ko ? (hp[bt.a] === hp[bt.b] ? null : hp[bt.a] > hp[bt.b] ? bt.a : bt.b) : null;
    write(room.id, {
      bt: { ...bt, phase: ko ? 'ko' : 'reveal', hp, hits, winner },
      ...(winner ? { [`scores.${winner}`]: (quiz.scores?.[winner] || 0) + 3 } : {}),
    });
  };
  const bothIn = !!ans(bt.a) && !!ans(bt.b);
  useEffect(() => {
    if (!canControl || bt.phase !== 'question' || !bt.deadline) return;
    const t = window.setTimeout(resolve, bothIn ? 600 : Math.max(0, bt.deadline + 900 - Date.now()));
    return () => window.clearTimeout(t);
  }, [canControl, bt.phase, bt.deadline, bothIn]);

  // Sound and confetti for hits and the knockout.
  const seen = useRef('');
  useEffect(() => {
    const tag = `${bt.phase}-${bt.round}`;
    if (seen.current === tag) return;
    seen.current = tag;
    if (bt.phase === 'reveal' && bt.hits && Object.values(bt.hits).some((h) => h > 0)) safePlaySound('playWrongBuzzer');
    if (bt.phase === 'ko') {
      safePlaySound('playLevelUpFanfare');
      confetti({ particleCount: 160, spread: 110, origin: { y: 0.5 } });
      if (bt.winner === me.uid) onXp?.(30, 'K.O.! Дуэльде жеңдің! ⚔️');
    }
  }, [bt.phase, bt.round]);

  const left = bt.deadline ? Math.max(0, Math.ceil((bt.deadline - now) / 1000)) : BATTLE_SECONDS;

  const Fighter = ({ p, side }: { p?: SquadPlayer; side: 'a' | 'b' }) => {
    const hp = p ? bt.hp?.[p.uid] ?? BATTLE_HP : BATTLE_HP;
    const hit = p ? bt.hits?.[p.uid] || 0 : 0;
    const answered = p && bt.phase === 'question' && !!ans(p.uid);
    return (
      <div className="sg-fighter-card" data-side={side} data-hit={bt.phase !== 'question' && hit > 0 ? true : undefined} data-ko={bt.phase === 'ko' && hp === 0 ? true : undefined}>
        <div className="sg-hp" aria-label={`${p?.name}: ${hp} денсаулық`}>
          <i style={{ transform: `scaleX(${hp / BATTLE_HP})` }} data-low={hp <= 30} />
          <b>{hp}</b>
        </div>
        <Avatar player={p} tone={side === 'a' ? 'yellow' : 'pink'} size="lg" />
        <strong>{p?.name || '—'}{p?.uid === me.uid && ' · Сіз'}</strong>
        {answered && <span className="sg-seat-badge"><Check size={12} /> жауап берді</span>}
        {bt.phase !== 'question' && hit > 0 && <span className="sg-dmg">−{hit}</span>}
        {!iFight && bt.phase !== 'pick' && bt.phase !== 'ko' && (
          <button className="sg-cheer" data-on={bt.cheers?.[me.uid] === side} onClick={() => cheer(side)}>📣 {side === 'a' ? cheersA : cheersB}</button>
        )}
      </div>
    );
  };

  return (
    <section className="sg sg-battle" data-phase={bt.phase} aria-label="Battle">
      <GameHead icon={<Swords size={18} />} title="Battle 1v1" tone="blue" note={`Дұрыс жауап қарсыласқа −${HIT}, бірінші дұрыс жауап тағы −${FIRST_BONUS}. ${BATTLE_SECONDS} секунд.`} />

      {bt.phase === 'pick' ? (
        <div className="sg-card sg-ready">
          <span className="sg-big-icon sg-big-icon--blue"><Swords size={34} /></span>
          <h3>Кім кіммен шайқасады?</h3>
          {players.length < 2 ? <p>Дуэль үшін бөлмеде кемінде екі адам керек.</p> : canControl ? (
            <>
              <div className="sg-duel-pick">
                <label className="sg-select"><span>1-ойыншы</span><select value={pickA} onChange={(e) => setPickA(e.target.value)}><option value="">Таңдаңыз</option>{players.map((p) => <option key={p.uid} value={p.uid}>{p.name}</option>)}</select></label>
                <b>VS</b>
                <label className="sg-select"><span>2-ойыншы</span><select value={pickB} onChange={(e) => setPickB(e.target.value)}><option value="">Таңдаңыз</option>{players.filter((p) => p.uid !== pickA).map((p) => <option key={p.uid} value={p.uid}>{p.name}</option>)}</select></label>
              </div>
              <div className="sg-feynman-actions">
                <button className="sg-btn" onClick={() => fight(pickA, pickB)} disabled={!pickA || !pickB || pickA === pickB}><Swords size={16} /> Шайқас!</button>
                <button className="sg-tool" onClick={() => { const s = [...players].sort(() => Math.random() - 0.5); fight(s[0].uid, s[1].uid); }}><Shuffle size={16} /> Кездейсоқ жұп</button>
              </div>
            </>
          ) : <p className="sg-hint">Бөлме иесі дуэлянттарды таңдайды…</p>}
        </div>
      ) : (
        <>
          <div className="sg-arena-duel">
            <Fighter p={A} side="a" />
            <div className="sg-vs">
              {bt.phase === 'ko' ? <span className="sg-ko">K.O.</span> : <span>VS</span>}
              {bt.phase === 'question' && <b className="sg-vs-time" data-hot={left <= 4}>{left}</b>}
              <small>Раунд {bt.round}</small>
            </div>
            <Fighter p={B} side="b" />
          </div>

          {bt.phase === 'ko' ? (
            <div className="sg-card sg-ready">
              <Crown size={34} className="sg-crown" />
              <h3>{bt.winner ? `${nameOf(players, bt.winner)} жеңді!` : 'Тең түсті!'}</h3>
              {canControl && (
                <div className="sg-feynman-actions">
                  <button className="sg-btn" onClick={() => bt.a && bt.b && fight(bt.a, bt.b)}><RotateCw size={16} /> Реванш</button>
                  <button className="sg-tool" onClick={() => write(room.id, { bt: { ...bt, phase: 'pick', winner: null } })}><Users size={16} /> Жаңа жұп</button>
                  <button className="sg-tool" onClick={() => write(room.id, { status: 'finished' })}><Trophy size={16} /> Нәтижелер</button>
                </div>
              )}
            </div>
          ) : q && (
            <QuestionCard q={q} kicker={<span><Swords size={14} /> {iFight ? 'Жылдам әрі дұрыс жауап бер!' : 'Сен көрерменсің — өз жақтасыңды қолда 📣'}</span>}>
              <Options q={q} picked={myAnswer} revealed={bt.phase === 'reveal'} disabled={!iFight || !!myAnswer || bt.phase !== 'question'} onPick={answer} />
              {bt.phase === 'reveal' && q.explanation && <p className="sg-explain"><Sparkles size={14} /> {q.explanation}</p>}
              {bt.phase === 'reveal' && canControl && <button className="sg-btn sg-btn--wide" onClick={nextRound}><ArrowRight size={18} /> Келесі раунд</button>}
            </QuestionCard>
          )}
        </>
      )}
      <Scoreboard quiz={quiz} players={players} />
      {canControl && <EndGame roomId={room.id} />}
    </section>
  );
}

/* ── small shared pieces ──────────────────────────────────────── */

function GameHead({ icon, title, note, tone }: { icon: React.ReactNode; title: string; note: string; tone: string }) {
  return (
    <header className="sg-head" data-tone={tone}>
      <span className="sg-head-icon">{icon}</span>
      <div><h2>{title}</h2><p>{note}</p></div>
    </header>
  );
}

function Scoreboard({ quiz, players, highlight }: { quiz: StudyRoomQuizState; players: SquadPlayer[]; highlight?: string }) {
  const rows = players.map((p) => ({ ...p, score: quiz.scores?.[p.uid] || 0 })).sort((a, b) => b.score - a.score);
  if (!rows.length) return null;
  return (
    <div className="sg-scores" aria-label="Ұпайлар">
      {rows.map((r, i) => (
        <span key={r.uid} className="sg-score" data-lead={i === 0 && r.score > 0} data-hl={r.uid === highlight || undefined}>
          {i === 0 && r.score > 0 && <Crown size={12} />}<b>{r.score}</b> {r.name}
        </span>
      ))}
    </div>
  );
}

function EndGame({ roomId, label = 'Ойынды аяқтау' }: { roomId: string; label?: string }) {
  const [sure, setSure] = useState(false);
  return (
    <div className="sg-end">
      {sure ? (
        <>
          <span>Нәтижелерге өтеміз бе?</span>
          <button className="sg-tool" onClick={() => write(roomId, { status: 'finished' })}><Trophy size={15} /> Иә, аяқтау</button>
          <button className="sg-tool" onClick={() => setSure(false)}>Жоқ</button>
        </>
      ) : <button className="sg-link" onClick={() => setSure(true)}><Flag size={14} /> {label}</button>}
    </div>
  );
}

/** Podium for the results screen (any mode). */
export function SquadPodium({ quiz, players, me }: { quiz: StudyRoomQuizState; players: SquadPlayer[]; me: SquadPlayer }) {
  const known = new Map(players.map((p) => [p.uid, p]));
  const survivors: string[] = Array.isArray(quiz.survivors) ? quiz.survivors : [];
  const rows = Object.entries(quiz.scores || {})
    .map(([uid, score]) => ({ uid, score: Number(score) || 0, p: known.get(uid) || (uid === me.uid ? me : { uid, name: 'Оқушы' }) }))
    .sort((a, b) => Number(survivors.includes(b.uid)) - Number(survivors.includes(a.uid)) || b.score - a.score);
  const top = [rows[1], rows[0], rows[2]];
  return (
    <div className="sg sg-podium-wrap">
      <div className="sg-podium">
        {top.map((r, i) => r ? (
          <div key={r.uid} className="sg-step" data-place={i === 1 ? 1 : i === 0 ? 2 : 3}>
            {i === 1 && <Crown size={22} className="sg-crown" />}
            <Avatar player={r.p} tone={TONES[i === 1 ? 0 : i === 0 ? 1 : 2]} size={i === 1 ? 'lg' : 'md'} />
            <strong>{r.p.name}{r.uid === me.uid && ' · Сіз'}</strong>
            <span>{r.score} ұпай{survivors.includes(r.uid) ? ' · аман қалды' : ''}</span>
            <div className="sg-step-block">{i === 1 ? 1 : i === 0 ? 2 : 3}</div>
          </div>
        ) : <div key={i} className="sg-step sg-step--empty" />)}
      </div>
      {rows.length > 3 && (
        <ol className="sg-rest" start={4}>
          {rows.slice(3).map((r) => <li key={r.uid}><span>{r.p.name}</span><b>{r.score}</b></li>)}
        </ol>
      )}
    </div>
  );
}
