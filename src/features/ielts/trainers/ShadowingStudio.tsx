import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity, ArrowRight, CheckCircle2, Headphones, Mic, MicOff, Pause, Play,
  Repeat, RotateCcw, Sparkles, Square, Trophy, Volume2,
} from 'lucide-react';
import {
  scoreShadowingMatch, SHADOWING_TRACKS, type ShadowingCategory, type ShadowingLine, type ShadowingTrack,
} from '../data/shadowing';
import { useIeltsLang } from '../i18n';
import { speakText, type SpeakHandle } from '../speech';
import type { Bi } from '../types';
import { FreeChip, LockChip, TopBar } from '../ui';
import type { TrainerProps } from './shared';

type StudyMode = 'step' | 'flow' | 'compare';
type Speed = 0.75 | 0.85 | 1 | 1.15;
type GapSeconds = 2 | 4 | 6;

const CATEGORIES: Array<{ id: 'all' | ShadowingCategory; label: Bi }> = [
  { id: 'all', label: ['Все треки', 'Барлығы'] },
  { id: 'speaking', label: ['Speaking Band 8+', 'Speaking Band 8+'] },
  { id: 'academic', label: ['Academic лекции', 'Academic дәрістер'] },
  { id: 'daily', label: ['Повседневный', 'Күнделікті'] },
  { id: 'pronunciation', label: ['Произношение', 'Айтылым'] },
];

const SPEEDS: Speed[] = [0.75, 0.85, 1, 1.15];
const GAPS: GapSeconds[] = [2, 4, 6];

const normWord = (w: string) => w.toLowerCase().replace(/[^a-z0-9'-]/g, '');

function accuracyBadge(pct: number): { tone: 'green' | 'yellow' | 'orange'; label: Bi } {
  if (pct >= 85) return { tone: 'green', label: ['Ритм Band 8.5!', 'Band 8.5 ырғағы!'] };
  if (pct >= 65) return { tone: 'yellow', label: ['Хороший поток', 'Жақсы қарқын'] };
  return { tone: 'orange', label: ['Попробуй 0.85x', '0.85x байқап көр'] };
}

function ShadowingSession({
  track,
  hasNextTrack,
  onNextTrack,
  onExit,
  update,
}: {
  track: ShadowingTrack;
  hasNextTrack: boolean;
  onNextTrack: () => void;
  onExit: () => void;
  update: TrainerProps['update'];
}) {
  const { t, lang } = useIeltsLang();
  const [index, setIndex] = useState(0);
  const [mode, setMode] = useState<StudyMode>('step');
  const [speed, setSpeed] = useState<Speed>(1);
  const [gapSec, setGapSec] = useState<GapSeconds>(4);
  const [loopLine, setLoopLine] = useState(false);
  const [showTrans, setShowTrans] = useState(true);
  const [speakingModel, setSpeakingModel] = useState(false);
  const [flowActive, setFlowActive] = useState(false);
  const [flowGap, setFlowGap] = useState(0);
  const [recording, setRecording] = useState(false);
  const [micError, setMicError] = useState(false);
  const [transcripts, setTranscripts] = useState<Record<number, string>>({});
  const [scores, setScores] = useState<Record<number, number>>({});
  const [audioUrls, setAudioUrls] = useState<Record<number, string>>({});
  const [playingUser, setPlayingUser] = useState(false);
  const [waveBars, setWaveBars] = useState<number[]>(() => Array(12).fill(18));
  const [done, setDone] = useState(false);

  const ttsRef = useRef<SpeakHandle | null>(null);
  const flowTimerRef = useRef<number | null>(null);
  const flowCountdownRef = useRef<number | null>(null);
  const flowActiveRef = useRef(false);
  const loopLineRef = useRef(false);
  const speedRef = useRef<Speed>(1);
  const gapSecRef = useRef<GapSeconds>(4);

  const recRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const recognitionRef = useRef<any>(null);
  const recordingRef = useRef(false);
  const heardRef = useRef({ committed: '', session: '' });
  const audioCtxRef = useRef<AudioContext | null>(null);
  const rafRef = useRef<number | null>(null);
  const userAudioRef = useRef<HTMLAudioElement | null>(null);
  const createdUrlsRef = useRef<string[]>([]);

  flowActiveRef.current = flowActive;
  loopLineRef.current = loopLine;
  speedRef.current = speed;
  gapSecRef.current = gapSec;

  const line: ShadowingLine = track.lines[index];
  const currentTranscript = transcripts[index] ?? '';
  const match = useMemo(() => scoreShadowingMatch(line.text, currentTranscript), [line.text, currentTranscript]);
  const stressSet = useMemo(() => new Set(line.stress.map(normWord)), [line.stress]);

  const stopAudioMeter = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
    setWaveBars(Array(12).fill(18));
  }, []);

  const stopMic = useCallback(() => {
    recordingRef.current = false;
    setRecording(false);
    try { recognitionRef.current?.stop(); } catch { /* already stopped */ }
    recognitionRef.current = null;
    if (recRef.current && recRef.current.state !== 'inactive') {
      try { recRef.current.stop(); } catch { /* already stopped */ }
    }
    streamRef.current?.getTracks().forEach((tr) => tr.stop());
    streamRef.current = null;
    stopAudioMeter();
  }, [stopAudioMeter]);

  const stopTts = useCallback(() => {
    ttsRef.current?.cancel();
    ttsRef.current = null;
    setSpeakingModel(false);
  }, []);

  const stopFlow = useCallback(() => {
    flowActiveRef.current = false;
    setFlowActive(false);
    setFlowGap(0);
    if (flowTimerRef.current !== null) {
      window.clearTimeout(flowTimerRef.current);
      flowTimerRef.current = null;
    }
    if (flowCountdownRef.current !== null) {
      window.clearInterval(flowCountdownRef.current);
      flowCountdownRef.current = null;
    }
    stopTts();
  }, [stopTts]);

  const stopUserAudio = useCallback(() => {
    userAudioRef.current?.pause();
    userAudioRef.current = null;
    setPlayingUser(false);
  }, []);

  // Full resource cleanup when leaving track or unmounting.
  useEffect(() => () => {
    stopFlow();
    stopMic();
    stopUserAudio();
    createdUrlsRef.current.forEach((u) => URL.revokeObjectURL(u));
    createdUrlsRef.current = [];
  }, [stopFlow, stopMic, stopUserAudio]);

  // Reset per-track local session state when switching to another track.
  useEffect(() => {
    stopFlow();
    stopMic();
    stopUserAudio();
    setIndex(0);
    setDone(false);
    setTranscripts({});
    setScores({});
    setMicError(false);
    setAudioUrls({});
  }, [track.id, stopFlow, stopMic, stopUserAudio]);

  const ttsRate = (s: Speed) => (s === 1 ? 0.95 : Number((s * 0.95).toFixed(2)));

  const playModelLine = useCallback(
    (lineIndex: number, onFinished?: (completed: boolean) => void) => {
      stopTts();
      stopUserAudio();
      const targetLine = track.lines[lineIndex];
      if (!targetLine) return;
      setSpeakingModel(true);
      ttsRef.current = speakText(targetLine.text, {
        rate: ttsRate(speedRef.current),
        onEnd: (completed) => {
          setSpeakingModel(false);
          onFinished?.(completed);
        },
      });
    },
    [track.lines, stopTts, stopUserAudio],
  );

  const playWordSlow = (rawWord: string) => {
    const cleaned = rawWord.replace(/^[^a-zA-Z0-9'-]+|[^a-zA-Z0-9'-]+$/g, '');
    if (!cleaned) return;
    stopFlow();
    stopUserAudio();
    stopTts();
    setSpeakingModel(true);
    ttsRef.current = speakText(cleaned, {
      rate: 0.72,
      onEnd: () => setSpeakingModel(false),
    });
  };

  const runFlowFrom = useCallback(
    (startIndex: number) => {
      if (!flowActiveRef.current) return;
      if (startIndex >= track.lines.length) {
        stopFlow();
        return;
      }
      setIndex(startIndex);
      playModelLine(startIndex, (completed) => {
        if (!completed || !flowActiveRef.current) return;
        const waitSec = gapSecRef.current;
        setFlowGap(waitSec);
        if (flowCountdownRef.current !== null) window.clearInterval(flowCountdownRef.current);
        const started = Date.now();
        flowCountdownRef.current = window.setInterval(() => {
          const rem = Math.max(0, Math.ceil((waitSec * 1000 - (Date.now() - started)) / 1000));
          setFlowGap(rem);
          if (rem <= 0 && flowCountdownRef.current !== null) {
            window.clearInterval(flowCountdownRef.current);
            flowCountdownRef.current = null;
          }
        }, 250);
        flowTimerRef.current = window.setTimeout(() => {
          setFlowGap(0);
          if (!flowActiveRef.current) return;
          const nextIdx = loopLineRef.current ? startIndex : startIndex + 1;
          runFlowFrom(nextIdx);
        }, waitSec * 1000);
      });
    },
    [track.lines.length, playModelLine, stopFlow],
  );

  const toggleFlow = () => {
    if (flowActive) {
      stopFlow();
      return;
    }
    stopMic();
    flowActiveRef.current = true;
    setFlowActive(true);
    runFlowFrom(index);
  };

  const startRecording = async () => {
    stopFlow();
    stopUserAudio();
    stopTts();
    setMicError(false);

    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      setMicError(true);
      return;
    }

    let media: MediaStream;
    try {
      media = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch {
      setMicError(true);
      return;
    }
    streamRef.current = media;
    recordingRef.current = true;
    setRecording(true);
    heardRef.current = { committed: '', session: '' };

    // Live 12-bar microphone waveform analyser.
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (AudioCtx) {
      try {
        const ctx = new AudioCtx();
        const src = ctx.createMediaStreamSource(media);
        const analyser = ctx.createAnalyser();
        analyser.fftSize = 32;
        src.connect(analyser);
        audioCtxRef.current = ctx;
        const data = new Uint8Array(analyser.frequencyBinCount);
        const tick = () => {
          if (!recordingRef.current) return;
          analyser.getByteFrequencyData(data);
          const nextBars = Array.from({ length: 12 }, (_, idx) => {
            const val = data[idx % data.length] ?? 0;
            return Math.max(16, Math.min(100, Math.round((val / 255) * 100)));
          });
          setWaveBars(nextBars);
          rafRef.current = requestAnimationFrame(tick);
        };
        tick();
      } catch {
        /* fallback visual bars stay steady */
      }
    }

    // MediaRecorder for A/B playback comparison.
    const capturedIndex = index;
    if (typeof MediaRecorder !== 'undefined') {
      try {
        const chunks: Blob[] = [];
        const mr = new MediaRecorder(media);
        mr.ondataavailable = (ev) => { if (ev.data.size > 0) chunks.push(ev.data); };
        mr.onstop = () => {
          if (!chunks.length) return;
          const url = URL.createObjectURL(new Blob(chunks, { type: mr.mimeType || 'audio/webm' }));
          createdUrlsRef.current.push(url);
          setAudioUrls((prev) => ({ ...prev, [capturedIndex]: url }));
        };
        mr.start();
        recRef.current = mr;
      } catch {
        recRef.current = null;
      }
    }

    // SpeechRecognition for instant word-level shadowing feedback.
    const Recognition = (window as unknown as { SpeechRecognition?: any; webkitSpeechRecognition?: any }).SpeechRecognition
      || (window as unknown as { webkitSpeechRecognition?: any }).webkitSpeechRecognition;
    if (Recognition) {
      try {
        const engine = new Recognition();
        engine.lang = 'en-GB';
        engine.continuous = true;
        engine.interimResults = true;
        engine.onresult = (event: any) => {
          let text = '';
          for (let i = 0; i < event.results.length; i++) text += `${event.results[i][0].transcript} `;
          heardRef.current.session = text.trim();
          const fullText = `${heardRef.current.committed} ${heardRef.current.session}`.trim();
          setTranscripts((prev) => ({ ...prev, [capturedIndex]: fullText }));
          const computed = scoreShadowingMatch(track.lines[capturedIndex].text, fullText);
          setScores((prev) => ({ ...prev, [capturedIndex]: Math.max(prev[capturedIndex] ?? 0, computed.pct) }));
        };
        engine.onerror = () => {};
        engine.onend = () => {
          heardRef.current.committed = `${heardRef.current.committed} ${heardRef.current.session}`.trim();
          heardRef.current.session = '';
          if (recordingRef.current) {
            try { engine.start(); } catch { /* ignore */ }
          }
        };
        engine.start();
        recognitionRef.current = engine;
      } catch {
        recognitionRef.current = null;
      }
    }
  };

  const stopRecording = () => {
    const finalText = `${heardRef.current.committed} ${heardRef.current.session}`.replace(/\s+/g, ' ').trim();
    if (finalText) {
      setTranscripts((prev) => ({ ...prev, [index]: finalText }));
      const computed = scoreShadowingMatch(line.text, finalText);
      setScores((prev) => ({ ...prev, [index]: Math.max(prev[index] ?? 0, computed.pct) }));
    }
    stopMic();
  };

  const playUserRecording = () => {
    const url = audioUrls[index];
    if (!url) return;
    stopFlow();
    stopTts();
    stopUserAudio();
    const audio = new Audio(url);
    userAudioRef.current = audio;
    setPlayingUser(true);
    audio.onended = () => setPlayingUser(false);
    audio.onerror = () => setPlayingUser(false);
    audio.play().catch(() => setPlayingUser(false));
  };

  const markPracticed = () => {
    const nextScore = match.pct > 0 ? match.pct : 100;
    setScores((prev) => ({ ...prev, [index]: Math.max(prev[index] ?? 0, nextScore) }));
    if (index < track.lines.length - 1) goLine(index + 1);
    else finishTrack({ ...scores, [index]: Math.max(scores[index] ?? 0, nextScore) });
  };

  const goLine = (nextIdx: number) => {
    stopMic();
    stopFlow();
    stopUserAudio();
    setIndex(Math.max(0, Math.min(track.lines.length - 1, nextIdx)));
  };

  const finishTrack = (finalScores: Record<number, number> = scores) => {
    stopMic();
    stopFlow();
    stopUserAudio();
    const vals = track.lines.map((_, idx) => finalScores[idx] ?? 0);
    const practicedVals = vals.filter((v) => v > 0);
    const avg = practicedVals.length
      ? Math.round(vals.reduce((sum, v) => sum + v, 0) / track.lines.length)
      : 80;
    update((current) => {
      const prev = current.shadowing?.[track.id];
      return {
        ...current,
        xp: current.xp + (prev ? 5 : 15),
        shadowing: {
          ...current.shadowing,
          [track.id]: {
            best: Math.max(prev?.best ?? 0, avg),
            attempts: (prev?.attempts ?? 0) + 1,
            at: new Date().toISOString(),
          },
        },
      };
    });
    setDone(true);
  };

  const overallAccuracy = useMemo(() => {
    const total = track.lines.reduce((sum, _, idx) => sum + (scores[idx] ?? 0), 0);
    return Math.round(total / track.lines.length);
  }, [scores, track.lines]);

  const weakestLineIndex = useMemo(() => {
    let minIdx = 0;
    let minVal = 101;
    track.lines.forEach((_, idx) => {
      const v = scores[idx] ?? 0;
      if (v < minVal) {
        minVal = v;
        minIdx = idx;
      }
    });
    return minIdx;
  }, [scores, track.lines]);

  if (done) {
    const badge = accuracyBadge(overallAccuracy);
    return (
      <div className="il-view">
        <TopBar onBack={onExit} label={t(['Все треки', 'Барлық трек'])} />
        <section className="il-paper il-step il-stack--lg" data-tone={overallAccuracy >= 75 ? 'green' : 'yellow'}>
          <div className="il-row" style={{ gap: 22 }}>
            <div className="il-score" data-tone={badge.tone}>
              <span>
                {overallAccuracy}%
                <small>Shadowing</small>
              </span>
            </div>
            <div className="il-stack" style={{ flex: 1, minWidth: 220 }}>
              <span className="il-chip il-chip--tone" data-tone={badge.tone}>{t(badge.label)}</span>
              <h1 className="il-card-title">{t(['Трек завершён!', 'Трек аяқталды!'])}</h1>
              <p className="il-muted">
                {t([
                  `Ты отработал(а) все ${track.lines.length} фраз (${track.accent}). Результат сохранён в прогрессе (+XP начислено).`,
                  `Барлық ${track.lines.length} сөйлем пысықталды (${track.accent}). Нәтиже прогреске сақталды (+XP қосылды).`,
                ])}
              </p>
            </div>
          </div>

          <div className="il-sh-summary-list">
            {track.lines.map((l, idx) => (
              <div key={idx} className="il-sh-summary-row">
                <span>
                  <b>#{idx + 1}</b> {l.text}
                </span>
                <span className="il-chip il-chip--paper">{scores[idx] ?? 0}%</span>
              </div>
            ))}
          </div>

          <div className="il-btn-row">
            <button
              type="button"
              className="b-btn b-btn--paper"
              onClick={() => {
                setDone(false);
                setIndex(weakestLineIndex);
              }}
            >
              <RotateCcw size={17} aria-hidden="true" />
              {t(['Повторить слабую фразу', 'Әлсіз сөйлемді қайталау'])} (#{weakestLineIndex + 1})
            </button>
            {hasNextTrack && (
              <button type="button" className="b-btn" onClick={onNextTrack}>
                {t(['Следующий трек', 'Келесі трек'])} <ArrowRight size={17} aria-hidden="true" />
              </button>
            )}
            <button type="button" className="b-btn b-btn--ghost" onClick={onExit}>
              {t(['К библиотеке', 'Кітапханаға'])}
            </button>
          </div>
        </section>
      </div>
    );
  }

  const badge = accuracyBadge(match.pct);

  return (
    <div className="il-view">
      <TopBar onBack={() => { stopFlow(); stopMic(); stopUserAudio(); onExit(); }} label={t(['Все треки', 'Барлық трек'])}>
        <span className="il-chip il-chip--paper">{track.cefr} · {track.accent}</span>
      </TopBar>

      <div className="il-player">
        <div className="il-stack">
          <div className="il-between">
            <p className="b-kicker">{t(track.title)} · {index + 1} / {track.lines.length}</p>
            <span className="il-chip il-chip--ok">Target {track.bandTarget}</span>
          </div>
          <div className="il-steps" aria-hidden="true">
            {track.lines.map((_, pos) => (
              <i key={pos} data-on={(scores[pos] ?? 0) >= 65 ? 'done' : pos === index ? 'now' : undefined} />
            ))}
          </div>
        </div>

        {/* Mode & Speed Toolbar */}
        <div className="il-between">
          <div className="il-seg" role="tablist" aria-label={t(['Режим Shadowing', 'Shadowing режимі'])}>
            <button type="button" role="tab" aria-pressed={mode === 'step'} onClick={() => { stopFlow(); setMode('step'); }}>
              {t(['По шагам', 'Қадамдап'])}
            </button>
            <button type="button" role="tab" aria-pressed={mode === 'flow'} onClick={() => setMode('flow')}>
              {t(['Поток (Live)', 'Ағын (Live)'])}
            </button>
            <button type="button" role="tab" aria-pressed={mode === 'compare'} onClick={() => { stopFlow(); setMode('compare'); }}>
              {t(['Сравнение A/B', 'A/B салыстыру'])}
            </button>
          </div>

          <div className="il-seg" role="group" aria-label={t(['Скорость речи', 'Сөйлеу жылдамдығы'])}>
            {SPEEDS.map((s) => (
              <button key={s} type="button" aria-pressed={speed === s} onClick={() => setSpeed(s)}>
                {s === 1 ? '1.0x' : `${s}x`}
              </button>
            ))}
          </div>
        </div>

        {/* Interactive Stage Card */}
        <section className="il-sh-deck">
          <div className="il-between">
            <div className="il-row">
              <button
                type="button"
                className="b-btn b-btn--sm"
                onClick={() => (speakingModel ? stopTts() : playModelLine(index))}
              >
                {speakingModel ? <Pause size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}
                {speakingModel ? t(['Пауза', 'Кідірту']) : t(['Слушать фразу', 'Фразаны тыңдау'])}
              </button>
              <button
                type="button"
                className="b-btn b-btn--sm b-btn--ghost"
                onClick={() => setShowTrans((v) => !v)}
              >
                {showTrans ? t(['Скрыть перевод', 'Аударманы жасыру']) : t(['Показать перевод', 'Аударманы көрсету'])}
              </button>
            </div>

            {scores[index] !== undefined && (
              <span className="il-chip il-chip--tone" data-tone={badge.tone}>
                {scores[index]}% · {t(badge.label)}
              </span>
            )}
          </div>

          <p className="il-muted" style={{ fontSize: 12.5 }}>
            {t([
              'Нажми на любое слово, чтобы услышать его медленно. Выделенные слова — главные ударения ритма.',
              'Кез келген сөзді бассаң, баяу айтылымын естисің. Белгіленген сөздер — ырғақ екпіні.',
            ])}
          </p>

          {/* Word-by-Word Interactive Sentence */}
          <div className="il-sh-sentence" lang="en">
            {match.words.map((item, wi) => {
              const stressed = stressSet.has(normWord(item.raw));
              const hasAttempt = currentTranscript.trim().length > 0;
              const hitState = hasAttempt ? (item.matched ? 'hit' : 'miss') : 'idle';
              return (
                <button
                  key={`${wi}-${item.raw}`}
                  type="button"
                  className="il-sh-word"
                  data-hit={hitState}
                  data-stress={stressed ? 'true' : undefined}
                  onClick={() => playWordSlow(item.raw)}
                  title={t(['Нажми для медленного произношения', 'Баяу айтылым үшін бас'])}
                >
                  {item.raw}
                </button>
              );
            })}
          </div>

          {showTrans && (
            <p className="il-sh-trans">
              {lang === 'ru' ? line.ru : line.kk}
            </p>
          )}

          {/* Rhythm Stress Pills + Pronunciation Tip */}
          <div className="il-sh-meta">
            <div className="il-row" style={{ gap: 6 }}>
              <span className="il-muted" style={{ fontSize: 12 }}>{t(['Ударные доли:', 'Екпін сөздер:'])}</span>
              {line.stress.map((s) => (
                <button key={s} type="button" className="il-sh-beat" lang="en" onClick={() => playWordSlow(s)}>
                  ● {s}
                </button>
              ))}
            </div>
            <div className="il-sh-tip">
              <Sparkles size={15} aria-hidden="true" />
              <span>{t(line.tip)}</span>
            </div>
          </div>

          {/* Mode-Specific Controls */}
          {mode === 'flow' && (
            <div className="il-sh-flowbox">
              <div className="il-between">
                <div className="il-row">
                  <button type="button" className="b-btn b-btn--sm b-btn--green" onClick={toggleFlow}>
                    {flowActive ? <Square size={15} aria-hidden="true" /> : <Play size={15} aria-hidden="true" />}
                    {flowActive ? t(['Остановить поток', 'Ағынды тоқтату']) : t(['Запустить Live-поток', 'Live-ағынды қосу'])}
                  </button>
                  <button
                    type="button"
                    className="b-btn b-btn--sm b-btn--ghost"
                    aria-pressed={loopLine}
                    onClick={() => setLoopLine((v) => !v)}
                  >
                    <Repeat size={15} aria-hidden="true" />
                    {loopLine ? t(['Повтор фразы: ВКЛ', 'Қайталау: ҚОСУЛЫ']) : t(['Повтор фразы: ВЫКЛ', 'Қайталау: ӨШІРУЛІ'])}
                  </button>
                </div>
                <div className="il-row">
                  <span className="il-muted" style={{ fontSize: 12 }}>{t(['Пауза повтора:', 'Үзіліс:'])}</span>
                  <div className="il-seg">
                    {GAPS.map((g) => (
                      <button key={g} type="button" aria-pressed={gapSec === g} onClick={() => setGapSec(g)}>
                        {g}s
                      </button>
                    ))}
                  </div>
                </div>
              </div>
              {flowActive && (
                <p className="il-sh-status">
                  {flowGap > 0
                    ? t([`Твоя очередь повторять вслух! Следующая фраза через ${flowGap}с…`, `Енді сен дауыстап қайтала! Келесі сөйлем ${flowGap}с кейін…`])
                    : t(['Слушай ритм и интонацию носителя…', 'Диктордың ырғағы мен интонациясын тыңда…'])}
                </p>
              )}
            </div>
          )}

          {mode !== 'flow' && (
            <div className="il-sh-recorder">
              <div className="il-between">
                <button
                  type="button"
                  className="il-rec"
                  data-on={recording ? 'true' : undefined}
                  onClick={recording ? stopRecording : startRecording}
                >
                  {recording ? <Square aria-hidden="true" /> : <Mic aria-hidden="true" />}
                  {recording ? t(['Стоп запись', 'Жазуды тоқтату']) : t(['Повторить в микрофон', 'Микрофонға қайталау'])}
                </button>

                <div className="il-sh-wave" data-on={recording ? 'true' : undefined} aria-hidden="true">
                  {waveBars.map((h, bi) => (
                    <i key={bi} style={{ height: `${h}%` }} />
                  ))}
                </div>
              </div>

              {micError && (
                <div className="il-note il-note--warn">
                  <MicOff size={15} aria-hidden="true" style={{ verticalAlign: -2, marginRight: 6 }} />
                  {t([
                    'Микрофон недоступен в этом окне или запрещён в браузере. Ты можешь слушать фразы, повторять вслух и проверить текст ниже.',
                    'Микрофон бұл терезеде қолжетімсіз немесе браузерде бұғатталған. Сөйлемдерді тыңдап, дауыстап қайталап, өзіңді тексере аласың.',
                  ])}
                </div>
              )}

              {mode === 'compare' && (
                <div className="il-sh-compare">
                  <button
                    type="button"
                    className="il-set"
                    data-tone="blue"
                    onClick={() => playModelLine(index)}
                  >
                    <div className="il-row">
                      <Volume2 size={18} aria-hidden="true" />
                      <strong>{t(['А · Оригинал', 'A · Түпнұсқа'])}</strong>
                    </div>
                    <span className="il-muted">{track.accent} · {speed}x</span>
                  </button>
                  <button
                    type="button"
                    className="il-set"
                    data-tone="pink"
                    disabled={!audioUrls[index]}
                    onClick={playUserRecording}
                  >
                    <div className="il-row">
                      <Activity size={18} aria-hidden="true" />
                      <strong>{playingUser ? t(['Звучит твой голос…', 'Даусың ойналуда…']) : t(['B · Мой голос', 'B · Менің даусым'])}</strong>
                    </div>
                    <span className="il-muted">
                      {audioUrls[index]
                        ? t(['Нажми и сравни темп с оригиналом', 'Басып, қарқыныңды түпнұсқамен салыстыр'])
                        : t(['Сначала запиши эту фразу', 'Алдымен осы сөйлемді жазып ал'])}
                    </span>
                  </button>
                </div>
              )}

              <div className="il-stack" style={{ gap: 6 }}>
                <label className="il-label" htmlFor="il-sh-transcript">
                  {t(['Что услышал распознаватель (или впиши сам для проверки слов):', 'Танылған сөзің (немесе сөзді тексеру үшін өзің жаз):'])}
                </label>
                <input
                  id="il-sh-transcript"
                  className="il-input il-input--sm"
                  lang="en"
                  spellCheck={false}
                  value={currentTranscript}
                  placeholder={t(['Нажми микрофон и произнеси фразу целиком…', 'Микрофонды басып, сөйлемді толық айтып көр…'])}
                  onChange={(e) => {
                    const val = e.target.value;
                    setTranscripts((prev) => ({ ...prev, [index]: val }));
                    const res = scoreShadowingMatch(line.text, val);
                    setScores((prev) => ({ ...prev, [index]: res.pct }));
                  }}
                />
              </div>
            </div>
          )}
        </section>

        {/* Bottom Navigation */}
        <div className="il-between">
          <button
            type="button"
            className="b-btn b-btn--paper"
            disabled={index === 0}
            onClick={() => goLine(index - 1)}
          >
            ← {t(['Предыдущая', 'Алдыңғы'])}
          </button>

          <div className="il-row">
            <button type="button" className="b-btn b-btn--ghost" onClick={markPracticed}>
              <CheckCircle2 size={16} aria-hidden="true" />
              {t(['Засчитать фразу', 'Сөйлемді есептеу'])}
            </button>
            {index < track.lines.length - 1 ? (
              <button type="button" className="b-btn" onClick={() => goLine(index + 1)}>
                {t(['Дальше', 'Келесі'])} →
              </button>
            ) : (
              <button type="button" className="b-btn b-btn--green" onClick={() => finishTrack()}>
                {t(['Завершить трек', 'Тректі аяқтау'])} <ArrowRight size={17} aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

/** Tactile Shadowing Studio for natural IELTS rhythm, linking, and intonation. */
export function ShadowingStudio({ access, progress, update, onBack, onLocked }: TrainerProps) {
  const { t } = useIeltsLang();
  const [cat, setCat] = useState<'all' | ShadowingCategory>('all');
  const [active, setActive] = useState<ShadowingTrack | null>(null);

  const shadowingMap = progress.shadowing ?? {};
  const practiced = Object.values(shadowingMap);
  const completedCount = practiced.filter((x) => x.attempts > 0).length;
  const avgBest = practiced.length
    ? Math.round(practiced.reduce((sum, x) => sum + x.best, 0) / practiced.length)
    : 0;

  if (active) {
    const idx = SHADOWING_TRACKS.findIndex((tr) => tr.id === active.id);
    const nextTrack = SHADOWING_TRACKS[idx + 1];
    return (
      <ShadowingSession
        track={active}
        hasNextTrack={!!nextTrack}
        onNextTrack={() => {
          if (!nextTrack) return;
          if (!nextTrack.free && !access) {
            onLocked(`Shadowing Studio: ${t(nextTrack.title)}`);
            return;
          }
          setActive(nextTrack);
        }}
        onExit={() => setActive(null)}
        update={update}
      />
    );
  }

  const visible = cat === 'all' ? SHADOWING_TRACKS : SHADOWING_TRACKS.filter((tr) => tr.category === cat);

  return (
    <div className="il-view">
      <TopBar onBack={onBack} label="IELTS" />
      <div className="il-stack">
        <p className="b-kicker"><Headphones size={13} aria-hidden="true" style={{ verticalAlign: -2, marginRight: 6 }} />Shadowing Studio</p>
        <h1 className="il-h2">{t(['Shadowing: говори в ритме носителя', 'Shadowing: табиғи екпін мен ырғақ'])}</h1>
        <p className="il-lead">
          {t([
            'Техника синхронного повтора для Speaking Band 7.5–9: слушай интонацию носителя, повторяй с отставанием в полсекунды, сравнивай запись A/B и отслеживай точность по каждому слову.',
            'Speaking Band 7.5–9 алуға арналған синхронды қайталау әдісі: диктордың интонациясын тыңда, жарты секунд артта қалмай қайтала, A/B жазбаны салыстыр және әр сөздің дәлдігін бақыла.',
          ])}
        </p>
      </div>

      <div className="il-stats">
        <div className="il-stat">
          <strong>{completedCount}/{SHADOWING_TRACKS.length}</strong>
          <span>{t(['треков пройдено', 'трек өтілді'])}</span>
        </div>
        <div className="il-stat">
          <strong>{avgBest ? `${avgBest}%` : '—'}</strong>
          <span>{t(['средняя точность', 'орташа дәлдік'])}</span>
        </div>
        <div className="il-stat">
          <strong><Trophy size={20} aria-hidden="true" style={{ verticalAlign: -2, color: 'var(--b-yellow-fg)' }} /> {progress.xp}</strong>
          <span>{t(['опыта в курсе XP', 'курстағы XP тәжірибесі'])}</span>
        </div>
      </div>

      <div className="il-seg" role="tablist" aria-label={t(['Категории треков', 'Трек санаттары'])}>
        {CATEGORIES.map((c) => (
          <button key={c.id} type="button" role="tab" aria-pressed={cat === c.id} onClick={() => setCat(c.id)}>
            {t(c.label)}
          </button>
        ))}
      </div>

      <div className="il-setlist">
        {visible.map((track) => {
          const stat = shadowingMap[track.id];
          const open = access || !!track.free;
          return (
            <button
              key={track.id}
              type="button"
              className="il-set"
              data-tone="pink"
              onClick={() => (open ? setActive(track) : onLocked(`Shadowing Studio: ${t(track.title)}`))}
            >
              <div className="il-row">
                {track.free ? <FreeChip t={t} /> : !access && <LockChip t={t} />}
                <span className="il-chip il-chip--paper">{track.cefr}</span>
                <span className="il-chip">{track.accent}</span>
              </div>
              <strong>{t(track.title)}</strong>
              <span className="il-muted">{t(track.blurb)}</span>
              <span className="il-muted">
                {stat
                  ? `${t(['Лучший результат:', 'Үздік нәтиже:'])} ${stat.best}% · ${stat.attempts}×`
                  : `${track.lines.length} ${t(['фраз · цель band', 'сөйлем · мақсат band'])} ${track.bandTarget}`}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
