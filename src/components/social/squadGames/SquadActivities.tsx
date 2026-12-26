/**
 * Calm (non-competitive) Study Room modes, shared by everyone in the room.
 *
 *  - FocusSprint     one squad timer, everyone writes a sprint goal and ticks it off.
 *  - SharedReading   the host picks a material; it reads like a notebook page, anyone
 *                    can flag a paragraph "түсінбедім" and mark "оқып болдым".
 *  - FeynmanRound    one speaker explains a topic in 60 s; the class rates clarity;
 *                    the speaker can ask the AI for a review of a written version.
 *  - FriendQuestions ask a squad mate a question; they answer in the room; others like it.
 *
 * State is stored on the room document (focus / reading / feynman / friendQs).
 */
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AvatarFace } from '../../common/AvatarFace';
import { doc, updateDoc } from 'firebase/firestore';
import confetti from 'canvas-confetti';
import {
  BookOpen, Check, CheckCircle2, Clock, HelpCircle, Loader2, Mic, MicOff, Play, Send, Sparkles,
  Star, Target, ThumbsUp, Timer, Users, Shuffle, MessageCircle
} from 'lucide-react';
import { db } from '../../../lib/firebase';
import { apiFetch } from '../../../lib/apiFetch';
import { Material, StudyRoom } from '../../../types';
import { safePlaySound, SpeechRecognizer } from '../../../utils/mediaUtils';
import type { SquadPlayer } from './SquadGames';
import './squadGames.css';

const TONES = ['yellow', 'pink', 'green', 'blue', 'orange'] as const;
const toneOf = (players: SquadPlayer[], uid?: string) => TONES[Math.max(0, players.findIndex((p) => p.uid === uid)) % TONES.length];
const save = (roomId: string, patch: Record<string, unknown>) =>
  updateDoc(doc(db, 'studyRooms', roomId), patch).catch((e) => console.warn('Room update failed:', e));

function Avatar({ player, tone, size = 'md' }: { player?: SquadPlayer; tone?: string; size?: 'sm' | 'md' | 'lg' }) {
  return <span className="sg-avatar" data-size={size} data-tone={tone}><AvatarFace avatar={player?.avatar} fallback={(player?.name || '?').slice(0, 1).toUpperCase()} fill /></span>;
}

function Head({ icon, title, note, tone }: { icon: React.ReactNode; title: string; note: string; tone: string }) {
  return (
    <header className="sg-head" data-tone={tone}>
      <span className="sg-head-icon">{icon}</span>
      <div><h2>{title}</h2><p>{note}</p></div>
    </header>
  );
}

function useNow(active: boolean, every = 500) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!active) return;
    setNow(Date.now());
    const t = window.setInterval(() => setNow(Date.now()), every);
    return () => window.clearInterval(t);
  }, [active, every]);
  return now;
}

interface Common { room: StudyRoom; players: SquadPlayer[]; me: SquadPlayer; isHost: boolean; onXp?: (n: number, msg: string) => void }

/* ═══ Focus Sprint ═══════════════════════════════════════════ */

export function FocusSprint({ room, players, me, isHost, onXp, secondsLeft, onStart }: Common & { secondsLeft: number; onStart: (minutes: number) => void }) {
  const goals: Record<string, { text: string; done?: boolean }> = room.focus?.goals || {};
  const mine = goals[me.uid];
  const [draft, setDraft] = useState(mine?.text || '');
  const running = !!room.activeTimer?.isRunning && secondsLeft > 0;
  const total = (room.activeTimer?.durationMinutes || 25) * 60;
  const ratio = running ? secondsLeft / total : 1;
  const dash = 2 * Math.PI * 92;
  const doneCount = players.filter((p) => goals[p.uid]?.done).length;
  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const ss = String(secondsLeft % 60).padStart(2, '0');

  const setGoal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.trim()) return;
    save(room.id, { [`focus.goals.${me.uid}`]: { text: draft.trim().slice(0, 120), done: false } });
    safePlaySound('playPop');
  };
  const toggleDone = () => {
    if (!mine) return;
    const done = !mine.done;
    save(room.id, { [`focus.goals.${me.uid}.done`]: done });
    if (done) { safePlaySound('playCorrectChime'); confetti({ particleCount: 50, spread: 70, origin: { y: 0.6 } }); onXp?.(10, 'Спринт мақсаты орындалды! 🎯'); }
  };

  return (
    <section className="sg sg-focus" aria-label="Focus Sprint">
      <Head icon={<Target size={18} />} title="Focus Sprint" tone="blue" note="Бір таймер, әркімнің өз мақсаты. Микрофонды өшіріп, тек оқимыз." />
      <div className="sg-focus-grid">
        <div className="sg-focus-clock" data-running={running}>
          <svg viewBox="0 0 200 200" aria-hidden="true">
            <circle cx="100" cy="100" r="92" />
            <circle cx="100" cy="100" r="92" style={{ strokeDasharray: dash, strokeDashoffset: dash * (1 - ratio) }} />
          </svg>
          <div>
            <strong role="timer" aria-label={`${mm} минут ${ss} секунд`}>{mm}:{ss}</strong>
            <small>{running ? 'зейін уақыты' : 'таймер тоқтап тұр'}</small>
          </div>
        </div>
        <div className="sg-panel">
          {isHost ? (
            <div className="sg-focus-presets" role="group" aria-label="Спринт ұзақтығы">
              {[15, 25, 45].map((m) => <button key={m} className="sg-tool" onClick={() => onStart(m)}><Play size={15} /> {m} минут</button>)}
            </div>
          ) : <p className="sg-hint"><Clock size={14} /> Таймерді бөлме иесі қосады.</p>}
          <form className="sg-own" onSubmit={setGoal}>
            <label htmlFor="sg-goal"><Target size={14} /> Менің спринт мақсатым</label>
            <div>
              <input id="sg-goal" value={draft} maxLength={120} onChange={(e) => setDraft(e.target.value)} placeholder="Мысалы: §12 оқып, 10 тест шешу" />
              <button className="sg-btn" disabled={!draft.trim() || draft.trim() === mine?.text} aria-label="Мақсатты сақтау"><Check size={16} /></button>
            </div>
          </form>
          {mine && <button className="sg-tool" data-on={!!mine.done} onClick={toggleDone} aria-pressed={!!mine.done}><CheckCircle2 size={16} /> {mine.done ? 'Орындалды!' : 'Мақсатым орындалды'}</button>}
        </div>
      </div>
      <div className="sg-goals" aria-label={`Мақсаттар: ${doneCount}/${players.length} орындалды`}>
        {players.map((p) => (
          <div key={p.uid} className="sg-goal" data-done={!!goals[p.uid]?.done}>
            <Avatar player={p} tone={toneOf(players, p.uid)} size="sm" />
            <div><b>{p.name}{p.uid === me.uid && ' · Сіз'}</b><span>{goals[p.uid]?.text || 'мақсат жазылмаған'}</span></div>
            {goals[p.uid]?.done && <CheckCircle2 size={18} className="sg-goal-check" />}
          </div>
        ))}
      </div>
    </section>
  );
}

/* ═══ Shared reading ═════════════════════════════════════════ */

export function SharedReading({ room, players, me, isHost, onXp, materials }: Common & { materials: Material[] }) {
  const reading = room.reading || {};
  const material = materials.find((m) => m.id === reading.materialId) || materials[0];
  const paragraphs = useMemo(() => (material?.content || '').split(/\n\s*\n|\n/).map((t) => t.trim()).filter(Boolean), [material?.content]);
  const unclear: Record<string, Record<string, boolean>> = reading.unclear || {};
  const done: Record<string, boolean> = reading.done || {};
  const readers = players.filter((p) => done[p.uid]);

  const pick = (id: string) => save(room.id, { reading: { materialId: id, unclear: {}, done: {} } });
  const flag = (i: number) => save(room.id, { [`reading.unclear.${i}.${me.uid}`]: !unclear[i]?.[me.uid] });
  const finish = () => {
    const next = !done[me.uid];
    save(room.id, { [`reading.done.${me.uid}`]: next });
    if (next) { safePlaySound('playCorrectChime'); onXp?.(10, 'Материал оқылды! 📖'); }
  };

  return (
    <section className="sg sg-reading" aria-label="Материал оқу">
      <Head icon={<BookOpen size={18} />} title="Бірге оқу" tone="yellow" note="Түсініксіз абзацты бас — бәрі көреді. Соңында «оқып болдым» белгіле." />
      <div className="sg-reading-bar">
        {isHost && materials.length > 1 ? (
          <label className="sg-select"><span>Материал</span>
            <select value={material?.id || ''} onChange={(e) => pick(e.target.value)}>
              {materials.map((m) => <option key={m.id} value={m.id}>{m.title}</option>)}
            </select>
          </label>
        ) : <span className="sg-kicker"><BookOpen size={14} /> {material?.title || 'Материал'}</span>}
        <div className="sg-readers" aria-label={`${readers.length}/${players.length} оқып болды`}>
          {players.map((p) => <span key={p.uid} data-done={!!done[p.uid]} title={p.name}><Avatar player={p} tone={toneOf(players, p.uid)} size="sm" /></span>)}
          <b>{readers.length}/{players.length}</b>
        </div>
      </div>
      {material ? (
        <article className="sg-page">
          <h3>{material.title}</h3>
          {paragraphs.map((t, i) => {
            const flaggers = Object.entries(unclear[i] || {}).filter(([, v]) => v).map(([uid]) => uid);
            const mineFlag = !!unclear[i]?.[me.uid];
            return (
              <div key={i} className="sg-para" data-flagged={flaggers.length > 0}>
                <p>{t}</p>
                <button className="sg-para-flag" data-on={mineFlag} onClick={() => flag(i)} aria-pressed={mineFlag} aria-label={mineFlag ? 'Белгіні алу' : 'Бұл абзац түсініксіз'}>
                  <HelpCircle size={15} />{flaggers.length > 0 && <b>{flaggers.length}</b>}
                </button>
              </div>
            );
          })}
        </article>
      ) : (
        <div className="sg-card sg-ready"><BookOpen size={28} /><p>Бұл бөлмеге әлі материал жоқ. Курстан конспект қосылғанда осында шығады.</p></div>
      )}
      {material && <button className="sg-btn sg-btn--wide" onClick={finish} data-on={!!done[me.uid]}>{done[me.uid] ? <><CheckCircle2 size={18} /> Оқып болдым ✓</> : <><Check size={18} /> Оқып болдым</>}</button>}
    </section>
  );
}

/* ═══ Feynman 60 s ═══════════════════════════════════════════ */

const FEYNMAN_SECONDS = 60;

export function FeynmanRound({ room, players, me, isHost, onXp, materials }: Common & { materials: Material[] }) {
  const f = room.feynman || { phase: 'idle', ratings: {} };
  const speaker = players.find((p) => p.uid === f.speakerUid);
  const iSpeak = me.uid === f.speakerUid;
  const now = useNow(f.phase === 'talk', 250);
  const left = f.deadline ? Math.max(0, Math.ceil((f.deadline - now) / 1000)) : FEYNMAN_SECONDS;
  const ratings: Record<string, number> = f.ratings || {};
  const votes = Object.entries(ratings).filter(([uid]) => uid !== f.speakerUid).map(([, v]) => v);
  const avg = votes.length ? votes.reduce((a, b) => a + b, 0) / votes.length : 0;
  const topic = f.topic || room.topic || 'Тақырып';
  const [text, setText] = useState('');
  const [rec, setRec] = useState(false);
  const [ai, setAi] = useState<null | { score: number; strengths: string; missingConcepts: string; reviewAdvice: string; suggestedSection?: string }>(null);
  const [aiBusy, setAiBusy] = useState(false);
  const [aiError, setAiError] = useState('');
  const recognizer = useRef<SpeechRecognizer | null>(null);

  const begin = (uid: string) => {
    safePlaySound('playBuzzerPress');
    setAi(null); setText('');
    save(room.id, { feynman: { phase: 'talk', speakerUid: uid, topic, deadline: Date.now() + FEYNMAN_SECONDS * 1000, ratings: {}, round: (f.round || 0) + 1 } });
  };
  const randomSpeaker = () => { if (players.length) begin(players[Math.floor(Math.random() * players.length)].uid); };
  const stop = () => save(room.id, { 'feynman.phase': 'rate' });
  const rate = (n: number) => { save(room.id, { [`feynman.ratings.${me.uid}`]: n }); safePlaySound('playPop'); };

  // The speaker's device closes the talk when the minute is up.
  useEffect(() => {
    if (!iSpeak || f.phase !== 'talk' || !f.deadline) return;
    const t = window.setTimeout(() => { safePlaySound('playChime'); stop(); }, Math.max(0, f.deadline - Date.now()));
    return () => window.clearTimeout(t);
  }, [iSpeak, f.phase, f.deadline]);

  useEffect(() => () => recognizer.current?.stop(), []);
  const toggleRec = () => {
    const Ctor = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!Ctor) { setAiError('Бұл браузер дауысты мәтінге айналдыра алмайды. Мәтінмен жазыңыз.'); return; }
    if (!recognizer.current) recognizer.current = new SpeechRecognizer('kk-KZ');
    if (rec) { recognizer.current.stop(); setRec(false); return; }
    // onResult gives the whole transcript of this recording; keep what was typed before it.
    const base = text.trim();
    recognizer.current.onResult = (t: string) => setText(`${base} ${t}`.trim());
    recognizer.current.onError = () => setRec(false);
    recognizer.current.start();
    setRec(true);
  };

  const askAi = async () => {
    if (text.trim().length < 10) return;
    setAiBusy(true); setAiError('');
    try {
      const material = materials.find((m) => m.id === room.reading?.materialId) || materials[0];
      const res = await apiFetch('/api/ai/evaluate-feynman', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic, materialSnippet: material?.content || '', userExplanation: text.trim() }),
      });
      const data = await res.json();
      if (!res.ok || typeof data?.score !== 'number') throw new Error(data?.error || 'AI жауап бермеді');
      setAi(data);
      onXp?.(20, 'Фейнман талдауы дайын! 🧠');
    } catch (e: any) {
      setAiError(e?.message || 'AI талдауы қазір қолжетімсіз. Кейінірек қайталаңыз.');
    } finally { setAiBusy(false); }
  };

  return (
    <section className="sg sg-feynman" aria-label="Фейнман 60 секунд">
      <Head icon={<Mic size={18} />} title="60 секундта түсіндір" tone="pink" note="Бір адам тақырыпты өз сөзімен түсіндіреді, класс бағалайды." />
      <div className="sg-feynman-stage" data-phase={f.phase}>
        <div className="sg-mic-orb" data-live={f.phase === 'talk'}>
          {speaker ? <Avatar player={speaker} tone={toneOf(players, speaker.uid)} size="lg" /> : <Mic size={36} />}
          {f.phase === 'talk' && <span className="sg-mic-waves" aria-hidden="true"><i /><i /><i /></span>}
        </div>
        <div className="sg-feynman-info">
          <span className="sg-kicker"><Target size={14} /> Тақырып</span>
          <h3>{topic}</h3>
          {f.phase === 'talk' && (
            <p className="sg-feynman-timer" data-hot={left <= 10} role="timer" aria-label={`${left} секунд`}><Timer size={18} /> {left} с · {speaker?.name} сөйлеп тұр</p>
          )}
          {f.phase === 'rate' && <p className="sg-hint">{speaker?.name} аяқтады. Қаншалықты түсінікті болды?</p>}
          {f.phase === 'idle' && <p className="sg-hint">Кім бірінші түсіндіреді?</p>}
        </div>
      </div>

      {f.phase === 'idle' || f.phase === 'rate' ? (
        <div className="sg-feynman-actions">
          <button className="sg-btn" onClick={() => begin(me.uid)}><Mic size={16} /> Мен түсіндіремін</button>
          {(isHost || players.length > 1) && <button className="sg-tool" onClick={randomSpeaker}><Shuffle size={16} /> Кездейсоқ таңдау</button>}
        </div>
      ) : iSpeak ? (
        <button className="sg-tool" onClick={stop}><Check size={16} /> Аяқтадым</button>
      ) : null}

      {f.phase === 'rate' && (
        <div className="sg-card">
          {!iSpeak ? (
            <div className="sg-stars" role="radiogroup" aria-label="Түсініктілік бағасы">
              {[1, 2, 3, 4, 5].map((n) => (
                <button key={n} role="radio" aria-checked={ratings[me.uid] === n} data-on={(ratings[me.uid] || 0) >= n} onClick={() => rate(n)} aria-label={`${n} жұлдыз`}><Star size={28} /></button>
              ))}
            </div>
          ) : <p className="sg-hint"><Users size={14} /> Достарың бағалап жатыр…</p>}
          <p className="sg-tally">{votes.length ? `Орташа баға: ${avg.toFixed(1)} ★ (${votes.length} дауыс)` : 'Әзірге баға жоқ'}</p>
        </div>
      )}

      {iSpeak && f.phase !== 'idle' && (
        <div className="sg-card">
          <span className="sg-kicker"><Sparkles size={14} /> AI-ға тексерту (тек сізге көрінеді)</span>
          <textarea className="sg-textarea" rows={3} value={text} onChange={(e) => setText(e.target.value)} placeholder="Айтқаныңызды осында жазыңыз немесе дауыспен енгізіңіз…" aria-label="Түсіндірме мәтіні" />
          <div className="sg-feynman-actions">
            <button className="sg-tool" data-on={rec} onClick={toggleRec} aria-pressed={rec}>{rec ? <MicOff size={16} /> : <Mic size={16} />} {rec ? 'Жазуды тоқтату' : 'Дауыспен енгізу'}</button>
            <button className="sg-btn" onClick={askAi} disabled={aiBusy || text.trim().length < 10}>{aiBusy ? <Loader2 size={16} className="animate-spin" /> : <Sparkles size={16} />} AI талдауы</button>
          </div>
          {aiError && <p className="sg-lost" role="alert">{aiError}</p>}
          {ai && (
            <div className="sg-ai">
              <b className="sg-ai-score">{ai.score}/100</b>
              <p><strong>✅ Күшті тұсы:</strong> {ai.strengths}</p>
              <p><strong>⚠️ Қалып кетті:</strong> {ai.missingConcepts}</p>
              <p><strong>💡 Кеңес:</strong> {ai.reviewAdvice}</p>
              {ai.suggestedSection && <p><strong>❓ Ойлан:</strong> {ai.suggestedSection}</p>}
            </div>
          )}
        </div>
      )}
    </section>
  );
}

/* ═══ Question for a friend ══════════════════════════════════ */

interface FriendQ { from: string; fromName: string; to: string; toName: string; text: string; answer?: string; likes?: Record<string, boolean>; at: number; answeredAt?: number }

export function FriendQuestions({ room, players, me, onXp }: Common) {
  const items = Object.entries((room.friendQs || {}) as Record<string, FriendQ>).sort((a, b) => b[1].at - a[1].at);
  const others = players.filter((p) => p.uid !== me.uid);
  const [to, setTo] = useState('');
  const [text, setText] = useState('');
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const forMe = items.filter(([, q]) => q.to === me.uid && !q.answer);
  const target = others.find((p) => p.uid === to);

  const send = (e: React.FormEvent) => {
    e.preventDefault();
    if (!target || !text.trim()) return;
    const id = `q${Date.now().toString(36)}`;
    save(room.id, { [`friendQs.${id}`]: { from: me.uid, fromName: me.name, to: target.uid, toName: target.name, text: text.trim().slice(0, 240), likes: {}, at: Date.now() } });
    setText('');
    safePlaySound('playBuzzerPress');
    onXp?.(5, `Сұрақ ${target.name}-ге жіберілді ❓`);
  };
  const answer = (id: string) => {
    const a = (answers[id] || '').trim();
    if (!a) return;
    save(room.id, { [`friendQs.${id}.answer`]: a.slice(0, 400), [`friendQs.${id}.answeredAt`]: Date.now() });
    setAnswers((s) => ({ ...s, [id]: '' }));
    safePlaySound('playCorrectChime');
    onXp?.(10, 'Досыңның сұрағына жауап бердің! 💬');
  };
  const like = (id: string, q: FriendQ) => save(room.id, { [`friendQs.${id}.likes.${me.uid}`]: !q.likes?.[me.uid] });

  return (
    <section className="sg sg-friendq" aria-label="Досыңа сұрақ">
      <Head icon={<MessageCircle size={18} />} title="Досыңа сұрақ" tone="green" note="Сквадтан біреуді таңда — сұрағың оның экранына бірден шығады." />
      {forMe.length > 0 && (
        <div className="sg-inbox">
          {forMe.map(([id, q]) => (
            <form key={id} className="sg-letter" onSubmit={(e) => { e.preventDefault(); answer(id); }}>
              <span className="sg-kicker"><HelpCircle size={14} /> {q.fromName} сізден сұрайды</span>
              <p>{q.text}</p>
              <div className="sg-own">
                <div>
                  <input value={answers[id] || ''} maxLength={400} onChange={(e) => setAnswers((s) => ({ ...s, [id]: e.target.value }))} placeholder="Жауабыңыз…" aria-label="Жауабыңыз" />
                  <button className="sg-btn" disabled={!(answers[id] || '').trim()} aria-label="Жауап жіберу"><Send size={16} /></button>
                </div>
              </div>
            </form>
          ))}
        </div>
      )}
      <form className="sg-panel sg-ask-friend" onSubmit={send}>
        <span className="sg-kicker"><Send size={14} /> Кімнен сұраймыз?</span>
        <div className="sg-pick-friend" role="radiogroup" aria-label="Дос таңдау">
          {others.map((p) => (
            <button key={p.uid} type="button" role="radio" aria-checked={to === p.uid} data-on={to === p.uid} onClick={() => setTo(p.uid)}>
              <Avatar player={p} tone={toneOf(players, p.uid)} size="sm" /> {p.name}
            </button>
          ))}
          {!others.length && <p className="sg-hint">Бөлмеде әзірге басқа ешкім жоқ.</p>}
        </div>
        <textarea className="sg-textarea" rows={2} value={text} maxLength={240} onChange={(e) => setText(e.target.value)} placeholder="Мысалы: Ақтабан шұбырындының басты себебі не?" aria-label="Сұрақ мәтіні" />
        <button className="sg-btn sg-btn--wide" disabled={!target || !text.trim()}><Send size={16} /> {target ? `${target.name}-ге жіберу` : 'Досыңды таңда'}</button>
      </form>
      <div className="sg-qfeed">
        {items.length === 0 && <p className="sg-hint">Әзірге сұрақ жоқ. Бірінші болып сұра!</p>}
        {items.map(([id, q]) => {
          const likes = Object.values(q.likes || {}).filter(Boolean).length;
          return (
            <article key={id} className="sg-qcard" data-answered={!!q.answer}>
              <header><b>{q.fromName}</b> → <b>{q.toName}</b></header>
              <p className="sg-qcard-q">{q.text}</p>
              {q.answer ? (
                <>
                  <p className="sg-qcard-a"><MessageCircle size={14} /> {q.answer}</p>
                  <button className="sg-like" data-on={!!q.likes?.[me.uid]} onClick={() => like(id, q)} aria-pressed={!!q.likes?.[me.uid]}><ThumbsUp size={14} /> {likes}</button>
                </>
              ) : <small className="sg-hint"><Clock size={13} /> {q.toName} жауабын күтуде…</small>}
            </article>
          );
        })}
      </div>
    </section>
  );
}
