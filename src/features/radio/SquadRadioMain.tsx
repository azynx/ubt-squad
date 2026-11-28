import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Crown,
  Flame,
  Hand,
  Headphones,
  Mic,
  MicOff,
  Music,
  Pause,
  Play,
  Radio,
  Send,
  SkipForward,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useShellLanguage } from '../../components/shell/navigation';
import { apiFetch } from '../../lib/apiFetch';
import { ProGate, usePro } from '../unt/gate';
import { BEAT_BPM, squadBeatEngine } from './beatEngine';
import { DEMO_RADIO_EPISODES, MNEMONIC_TRACKS } from './radioData';
import { SquadRadioStage3D } from './SquadRadioStage3D';
import type { BeatStyle, RadioEpisode, RadioQuota, RadioSpeaker, RadioTurn, RadioVibe, StageTheme } from './types';
import './radio.css';

const QUICK_TOPICS: Record<'kk' | 'ru', string[]> = {
  kk: [
    'Тәуке хан және «Жеті жарғы» ловушкалары',
    'Алаш-Орда 1917 және Әлихан Бөкейхан',
    'Логарифм ОДЗ мен Виет теоремасы',
    'IELTS Speaking Band 8.0 идиомалары',
  ],
  ru: [
    'Ловушки Алаш-Орды 1917 и даты XX века на ЕНТ',
    'Все законы Ньютона и импульс на пальцах',
    'ОДЗ в логарифмах и вершина параболы без ошибок',
    'IELTS Speaking: как говорить на Band 8.5 естественно',
  ],
};

export const SquadRadioMain: React.FC = () => {
  const { currentUser, addXpNotification } = useApp();
  const [language] = useShellLanguage();
  const { pro } = usePro();
  const tr = useCallback((kk: string, ru: string) => (language === 'kk' ? kk : ru), [language]);

  const [mode, setMode] = useState<'podcast' | 'mnemonic'>('podcast');
  const [stageTheme, setStageTheme] = useState<StageTheme>('emerald');
  const [quota, setQuota] = useState<RadioQuota | null>(null);
  const [gateReason, setGateReason] = useState<string | null>(null);

  // Podcast studio state
  const [episode, setEpisode] = useState<RadioEpisode>(() => DEMO_RADIO_EPISODES[language]);
  const [topicInput, setTopicInput] = useState('');
  const [vibe, setVibe] = useState<RadioVibe>('debate');
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Audio / Playback state
  const [isPlaying, setIsPlaying] = useState(false);
  const [turnIndex, setTurnIndex] = useState(0);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [musicBedEnabled, setMusicBedEnabled] = useState(true);
  const [musicVol, setMusicVol] = useState(0.55);

  // "Raise Hand & Break Into Air" state
  const [callerOpen, setCallerOpen] = useState(false);
  const [callerQuestion, setCallerQuestion] = useState('');
  const [callerBusy, setCallerBusy] = useState(false);
  const [isRecordingMic, setIsRecordingMic] = useState(false);

  // Phonk / Lo-Fi Mnemonic karaoke state
  const [trackId, setTrackId] = useState(MNEMONIC_TRACKS[0].id);
  const [beatStyle, setBeatStyle] = useState<BeatStyle>('phonk');
  const [beatPlaying, setBeatPlaying] = useState(false);
  const [activeBarIdx, setActiveBarIdx] = useState(0);
  const [xpAwardedTrack, setXpAwardedTrack] = useState<Record<string, boolean>>({});

  const audioElRef = useRef<HTMLAudioElement | null>(null);
  const playbackSessionRef = useRef(0);
  const speechRecRef = useRef<any>(null);

  const selectedTrack = MNEMONIC_TRACKS.find((t) => t.id === trackId) || MNEMONIC_TRACKS[0];

  // Fetch Radio VIP quota on mount
  const loadQuota = useCallback(() => {
    apiFetch('/api/ai/radio/quota')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d && typeof d.limit === 'number') setQuota(d);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    loadQuota();
  }, [loadQuota]);

  // Swap default demo language cleanly if student switches language while still on demo
  useEffect(() => {
    if (episode.isDemo) {
      setEpisode(DEMO_RADIO_EPISODES[language]);
      setTurnIndex(0);
    }
  }, [language, episode.isDemo]);

  // Stop all audio cleanly on unmount
  const stopAllSpeech = useCallback(() => {
    playbackSessionRef.current += 1;
    if (audioElRef.current) {
      audioElRef.current.pause();
      audioElRef.current = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    squadBeatEngine.setVoiceDuck(false);
  }, []);

  useEffect(() => {
    return () => {
      stopAllSpeech();
      squadBeatEngine.stopBeat();
      try {
        speechRecRef.current?.stop();
      } catch {}
    };
  }, [stopAllSpeech]);

  // Sync volume slider to engine
  useEffect(() => {
    squadBeatEngine.setMusicVolume(musicVol);
  }, [musicVol]);

  // Play single turn via Gemini natural TTS, with Web Speech fallback + auto-advance
  const playTurnAt = useCallback(
    async (idx: number, ep: RadioEpisode, runId: number) => {
      if (runId !== playbackSessionRef.current) return;
      if (idx >= ep.turns.length) {
        setIsPlaying(false);
        squadBeatEngine.setVoiceDuck(false);
        return;
      }

      const turn = ep.turns[idx];
      setTurnIndex(idx);

      if (!voiceEnabled) {
        globalThis.setTimeout(() => {
          if (runId === playbackSessionRef.current) void playTurnAt(idx + 1, ep, runId);
        }, 3400);
        return;
      }

      squadBeatEngine.setVoiceDuck(true);
      const speakerForTts: 'damir' | 'ailyn' = turn.speaker === 'ailyn' ? 'ailyn' : 'damir';

      try {
        const res = await apiFetch('/api/ai/radio/tts', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text: turn.text, speaker: speakerForTts, lang: language }),
        });
        if (runId !== playbackSessionRef.current) return;

        if (res.ok) {
          const blob = await res.blob();
          if (runId !== playbackSessionRef.current) return;
          const url = URL.createObjectURL(blob);
          const audio = new Audio(url);
          audioElRef.current = audio;
          audio.onended = () => {
            URL.revokeObjectURL(url);
            squadBeatEngine.setVoiceDuck(false);
            if (runId === playbackSessionRef.current) {
              void playTurnAt(idx + 1, ep, runId);
            }
          };
          audio.onerror = () => {
            URL.revokeObjectURL(url);
            squadBeatEngine.setVoiceDuck(false);
            if (runId === playbackSessionRef.current) {
              void playTurnAt(idx + 1, ep, runId);
            }
          };
          await audio.play();
          return;
        }
      } catch {
        // fallback below
      }

      if (runId !== playbackSessionRef.current) return;

      // Browser SpeechSynthesis fallback
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        const utt = new SpeechSynthesisUtterance(turn.text);
        utt.lang = language === 'kk' ? 'kk-KZ' : 'ru-RU';
        utt.pitch = turn.speaker === 'ailyn' ? 1.18 : 0.92;
        utt.rate = 1.06;
        utt.onend = () => {
          squadBeatEngine.setVoiceDuck(false);
          if (runId === playbackSessionRef.current) {
            void playTurnAt(idx + 1, ep, runId);
          }
        };
        utt.onerror = () => {
          squadBeatEngine.setVoiceDuck(false);
          if (runId === playbackSessionRef.current) {
            void playTurnAt(idx + 1, ep, runId);
          }
        };
        window.speechSynthesis.speak(utt);
      } else {
        globalThis.setTimeout(() => {
          squadBeatEngine.setVoiceDuck(false);
          if (runId === playbackSessionRef.current) void playTurnAt(idx + 1, ep, runId);
        }, 3600);
      }
    },
    [language, voiceEnabled],
  );

  const startPlayback = useCallback(
    (startIdx = turnIndex, ep = episode) => {
      stopAllSpeech();
      const nextId = playbackSessionRef.current;
      setIsPlaying(true);
      if (musicBedEnabled) {
        squadBeatEngine.startBeat('lofi');
      }
      void playTurnAt(startIdx, ep, nextId);
    },
    [episode, musicBedEnabled, playTurnAt, stopAllSpeech, turnIndex],
  );

  const togglePlayback = () => {
    if (isPlaying) {
      setIsPlaying(false);
      stopAllSpeech();
      squadBeatEngine.stopBeat();
    } else {
      startPlayback(turnIndex >= episode.turns.length ? 0 : turnIndex, episode);
    }
  };

  const handleGenerateEpisode = async (overrideTopic?: string) => {
    const topic = (overrideTopic ?? topicInput).trim();
    if (!topic) return;
    setError(null);
    setGenerating(true);
    try {
      const res = await apiFetch('/api/ai/radio/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic, lang: language, vibe }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.status === 429 || data?.limitReached) {
        setGateReason(
          data.error ||
            tr(
              'Тегін 1 сынақ эфирі таусылды! Pro тарифінде күніне 3 эксклюзив 3D-эфир ашылады.',
              '1 бесплатный пробный эфир использован! Подключи Pro и запускай по 3 живых 3D-эфира каждый день.',
            ),
        );
        loadQuota();
        return;
      }
      if (!res.ok) {
        setError(data?.error || tr('Эфир құру сәтсіз болды.', 'Не удалось создать эфир.'));
        return;
      }
      const nextEp: RadioEpisode = {
        id: data.id || `ep-${Date.now()}`,
        title: data.title,
        summary: data.summary,
        topic: data.topic || topic,
        vibe,
        isDemo: false,
        turns: data.turns,
        mnemonicChant: data.mnemonicChant || [],
      };
      setEpisode(nextEp);
      setTurnIndex(0);
      setTopicInput('');
      loadQuota();
      startPlayback(0, nextEp);
    } catch {
      setError(tr('Желі қатесі. Қайта байқап көр.', 'Ошибка сети. Попробуй ещё раз.'));
    } finally {
      setGenerating(false);
    }
  };

  // "Raise Hand & Break In" live caller interruption
  const handleOpenCaller = () => {
    stopAllSpeech();
    setIsPlaying(false);
    squadBeatEngine.playCallerInterruptSfx();
    setCallerOpen(true);
  };

  const handleSendCallerQuestion = async () => {
    const q = callerQuestion.trim();
    if (!q || callerBusy) return;
    setCallerBusy(true);
    setError(null);

    try {
      const res = await apiFetch('/api/ai/radio/callin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic: episode.topic,
          question: q,
          studentName: currentUser?.name || 'SQUAD Listener',
          lang: language,
          recentTurns: episode.turns.slice(-4),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.status === 403 || res.status === 429 || data?.limitReached) {
        setCallerOpen(false);
        setGateReason(
          data.error ||
            tr(
              'Тікелей эфирге кіру үшін алдымен 1 тегін эфир жаса немесе Pro қос!',
              'Сначала создай свой 1 пробный эфир или подключи Pro для звонков в прямой эфир!',
            ),
        );
        return;
      }
      if (!res.ok || !Array.isArray(data.turns)) {
        setError(data?.error || tr('Студия жауап бере алмады.', 'Студия не смогла ответить.'));
        return;
      }

      const callerTurn: RadioTurn = {
        speaker: 'caller',
        mood: 'caller',
        text: `🎤 ${currentUser?.name || tr('Тыңдарман', 'Слушатель')}: «${q}»`,
      };
      const startAt = episode.turns.length;
      const updatedEp: RadioEpisode = {
        ...episode,
        turns: [...episode.turns, callerTurn, ...data.turns],
      };
      setEpisode(updatedEp);
      setCallerQuestion('');
      setCallerOpen(false);
      startPlayback(startAt + 1, updatedEp);
    } catch {
      setError(tr('Байланыс үзілді.', 'Сбой связи со студией.'));
    } finally {
      setCallerBusy(false);
    }
  };

  const toggleVoiceMicInput = () => {
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SR) {
      setError(tr('Браузер микрофонды танымайды, мәтінмен жаз.', 'Браузер не поддерживает диктовку — введи вопрос текстом.'));
      return;
    }
    if (isRecordingMic) {
      try {
        speechRecRef.current?.stop();
      } catch {}
      setIsRecordingMic(false);
      return;
    }
    const rec = new SR();
    rec.lang = language === 'kk' ? 'kk-KZ' : 'ru-RU';
    rec.interimResults = false;
    rec.maxAlternatives = 1;
    rec.onresult = (ev: any) => {
      const txt = ev.results?.[0]?.[0]?.transcript || '';
      if (txt) setCallerQuestion((prev) => (prev ? `${prev} ${txt}` : txt));
      setIsRecordingMic(false);
    };
    rec.onerror = () => setIsRecordingMic(false);
    rec.onend = () => setIsRecordingMic(false);
    speechRecRef.current = rec;
    setIsRecordingMic(true);
    rec.start();
  };

  // Mnemonic Beat Karaoke rAF sync
  useEffect(() => {
    if (mode !== 'mnemonic' || !beatPlaying) return;
    let raf = 0;
    const loop = () => {
      const prog = squadBeatEngine.getBeatProgress();
      if (prog.active) {
        const barIdx = prog.barIndex % selectedTrack.bars.length;
        setActiveBarIdx(barIdx);
        if (barIdx === selectedTrack.bars.length - 1 && !xpAwardedTrack[selectedTrack.id]) {
          setXpAwardedTrack((prev) => ({ ...prev, [selectedTrack.id]: true }));
          addXpNotification(15, tr(`🔥 ${selectedTrack.title.kk} трегі аяқталды!`, `🔥 Трек «${selectedTrack.title.ru}» прокачан!`));
        }
      }
      raf = window.requestAnimationFrame(loop);
    };
    raf = window.requestAnimationFrame(loop);
    return () => window.cancelAnimationFrame(raf);
  }, [mode, beatPlaying, selectedTrack, xpAwardedTrack, addXpNotification, tr]);

  const toggleMnemonicPlay = () => {
    if (beatPlaying) {
      squadBeatEngine.stopBeat();
      setBeatPlaying(false);
    } else {
      stopAllSpeech();
      setIsPlaying(false);
      squadBeatEngine.startBeat(beatStyle);
      setBeatPlaying(true);
    }
  };

  const activeSpeaker: RadioSpeaker | null = callerOpen
    ? 'caller'
    : isPlaying
      ? episode.turns[turnIndex]?.speaker ?? null
      : null;

  return (
    <div className="radio-root">
      {/* Header & VIP Quota */}
      <div className="radio-topbar">
        <div className="radio-brand">
          <div className="grid place-items-center w-11 h-11 rounded-2xl bg-amber-400 text-slate-950 shadow-lg">
            <Radio size={22} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-black tracking-tight m-0">
                SQUAD AI-РАДИО 3D ✦
              </h1>
              <span className="radio-badge-vip">
                <Crown size={13} />
                {pro
                  ? tr(`VIP PRO · ${quota?.remaining ?? 3}/${quota?.limit ?? 3} бүгін`, `VIP PRO · ${quota?.remaining ?? 3}/${quota?.limit ?? 3} сегодня`)
                  : tr(`1 ТЕГІН ЭФИР (${quota?.remaining ?? 1}/1 қалды)`, `1 БЕСПЛАТНЫЙ ЭФИР (${quota?.remaining ?? 1}/1)`)}
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-300 m-0 mt-0.5">
              {tr(
                'Дамир мен Айлин 3D-студияда тақырыпты даумен талдайды · Қол көтеріп эфирге кір · Фонк мнемоника!',
                'Живое 3D-ток-шоу с Дамиром и Айлин · Врывайся в эфир с вопросом 🎤 · Фонк-караоке формул и дат!',
              )}
            </p>
          </div>
        </div>

        <div className="radio-tabs">
          <button
            type="button"
            className={`radio-tab ${mode === 'podcast' ? 'is-active' : ''}`}
            onClick={() => {
              squadBeatEngine.stopBeat();
              setBeatPlaying(false);
              setMode('podcast');
            }}
          >
            <Headphones size={15} />
            <span>{tr('3D Подкаст-Эфир', '3D Подкаст-Эфир')}</span>
          </button>
          <button
            type="button"
            className={`radio-tab ${mode === 'mnemonic' ? 'is-active' : ''}`}
            onClick={() => {
              stopAllSpeech();
              setIsPlaying(false);
              setMode('mnemonic');
            }}
          >
            <Flame size={15} />
            <span>{tr('Фонк / Лоу-фай Мнемоника', 'Фонк / Лоу-фай Мнемоника')}</span>
          </button>
        </div>
      </div>

      {/* Interactive 3D Stage */}
      <SquadRadioStage3D
        theme={mode === 'mnemonic' ? 'phonk' : stageTheme}
        activeSpeaker={activeSpeaker}
        isPlaying={mode === 'mnemonic' ? beatPlaying : isPlaying}
        isCallerOnLine={callerOpen}
        title={mode === 'mnemonic' ? `${selectedTrack.title[language]} · ${BEAT_BPM[beatStyle]} BPM` : episode.title}
      />

      {/* Theme & Volume Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-1">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
            {tr('3D Студия стилі:', 'Стиль 3D-студии:')}
          </span>
          {([
            ['emerald', tr('Crafted Алтын', 'Crafted Gold')],
            ['crimson', tr('SEP Қызыл барқыт', 'SEP Velvet Red')],
            ['phonk', tr('Неон Фонк', 'Neon Phonk')],
          ] as [StageTheme, string][]).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setStageTheme(id)}
              className={`px-3 py-1 rounded-full text-xs font-bold border transition ${
                stageTheme === id
                  ? 'bg-amber-400 text-slate-950 border-amber-300'
                  : 'bg-slate-900/80 text-slate-300 border-slate-700 hover:border-slate-500'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3">
          <label className="flex items-center gap-2 text-xs text-slate-300">
            <Music size={14} className="text-amber-300" />
            <span>{tr('Фон биті', 'Громкость бита')}</span>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={musicVol}
              onChange={(e) => setMusicVol(Number(e.target.value))}
              className="w-24 accent-amber-400"
            />
          </label>
        </div>
      </div>

      {error && (
        <div className="px-4 py-3 rounded-2xl bg-rose-500/15 border border-rose-500/40 text-rose-200 text-sm font-semibold">
          {error}
        </div>
      )}

      {/* PODCAST MODE */}
      {mode === 'podcast' ? (
        <div className="radio-grid">
          {/* Left: Topic Launcher & Live Caller Modal */}
          <div className="radio-panel">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base font-black m-0 flex items-center gap-2">
                <Sparkles size={16} className="text-amber-400" />
                {tr('Кез келген тақырыптан AI-эфир аш', 'Запусти свой AI-эфир по любой теме')}
              </h2>
              {episode.isDemo && (
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                  {tr('Тегін демо (0 лимит)', 'Демо (0 лимита)')}
                </span>
              )}
            </div>

            <div className="flex flex-wrap gap-2">
              {([
                ['debate', tr('Қызу дау', 'Жаркий спор')],
                ['story', tr('Кино-сторителлинг', 'Сторителлинг')],
                ['roast', tr('Қателер прожаркасы 🔥', 'Прожарка ошибок 🔥')],
              ] as [RadioVibe, string][]).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setVibe(id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition ${
                    vibe === id
                      ? 'bg-amber-400/20 border-amber-400 text-amber-200'
                      : 'bg-slate-900/60 border-slate-700 text-slate-300'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                void handleGenerateEpisode();
              }}
              className="flex gap-2"
            >
              <input
                type="text"
                value={topicInput}
                onChange={(e) => setTopicInput(e.target.value)}
                placeholder={tr('Мысалы: Алаш-Орда 1917 немесе Логарифмдер...', 'Например: Даты Алаш-Орды 1917 или Логарифмы ОДЗ...')}
                className="flex-1 px-3.5 py-2.5 rounded-xl bg-slate-950/90 border border-slate-700 text-sm text-white focus:outline-none focus:border-amber-400"
              />
              <button
                type="submit"
                disabled={generating || !topicInput.trim()}
                className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 text-slate-950 font-black text-sm disabled:opacity-50 cursor-pointer"
              >
                {generating ? tr('Жасалуда...', 'Генерируем...') : tr('Эфирге!', 'В эфир ✦')}
              </button>
            </form>

            <div className="flex flex-wrap gap-1.5">
              {QUICK_TOPICS[language].map((qt) => (
                <button
                  key={qt}
                  type="button"
                  disabled={generating}
                  onClick={() => {
                    setTopicInput(qt);
                    void handleGenerateEpisode(qt);
                  }}
                  className="text-left px-2.5 py-1.5 rounded-lg text-xs bg-slate-900/90 border border-slate-800 hover:border-amber-400/60 text-slate-300 transition cursor-pointer"
                >
                  ⚡ {qt}
                </button>
              ))}
            </div>

            {/* Playback & Break-in Controls */}
            <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-800">
              <button
                type="button"
                onClick={togglePlayback}
                className="px-4 py-2.5 rounded-xl bg-white text-slate-950 font-black text-sm inline-flex items-center gap-2 cursor-pointer hover:bg-amber-300 transition"
              >
                {isPlaying ? <Pause size={16} /> : <Play size={16} />}
                <span>{isPlaying ? tr('Тоқтату', 'Пауза') : tr('Тыңдау', 'Слушать шоу')}</span>
              </button>

              <button
                type="button"
                onClick={() => startPlayback((turnIndex + 1) % episode.turns.length, episode)}
                className="px-3 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <SkipForward size={14} />
                <span>{tr('Келесі', 'Дальше')}</span>
              </button>

              <button
                type="button"
                onClick={() => setVoiceEnabled((v) => !v)}
                className="px-3 py-2.5 rounded-xl bg-slate-800 text-slate-200 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                {voiceEnabled ? <Volume2 size={14} className="text-emerald-400" /> : <VolumeX size={14} />}
                <span>{voiceEnabled ? tr('Дауыс: ҚОСУЛЫ', 'Озвучка ВКЛ') : tr('Мәтін ғана', 'Только текст')}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  const next = !musicBedEnabled;
                  setMusicBedEnabled(next);
                  if (!next) squadBeatEngine.stopBeat();
                  else if (isPlaying) squadBeatEngine.startBeat('lofi');
                }}
                className="px-3 py-2.5 rounded-xl bg-slate-800 text-slate-200 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Music size={14} className={musicBedEnabled ? 'text-amber-300' : 'text-slate-500'} />
                <span>Lo-Fi {musicBedEnabled ? 'ON' : 'OFF'}</span>
              </button>
            </div>

            {/* RAISE HAND & BREAK IN CTA */}
            <div className="p-3.5 rounded-2xl bg-gradient-to-r from-rose-600/25 via-amber-500/15 to-rose-600/20 border border-rose-500/45 flex flex-col gap-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="text-sm font-black text-rose-200">
                    {tr('✋ Эфирге тікелей кіріп сұрақ қой!', '✋ Врывайся в прямой эфир прямо сейчас!')}
                  </div>
                  <p className="text-xs text-slate-300 m-0">
                    {tr(
                      'Жүргізушілер эфирді тоқтатып, дәл сенің сұрағыңа дауыстап жауап береді.',
                      'Ведущие прервут диалог и ответят лично на твой вопрос голосом.',
                    )}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleOpenCaller}
                  className="px-4 py-2 rounded-xl bg-rose-500 hover:bg-rose-400 text-white font-black text-xs inline-flex items-center gap-1.5 cursor-pointer shadow-lg"
                >
                  <Hand size={15} />
                  <span>{tr('Қол көтеру 🎤', 'Ворваться в эфир 🎤')}</span>
                </button>
              </div>

              {callerOpen && (
                <div className="flex flex-col gap-2 pt-2 border-t border-rose-500/30">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={callerQuestion}
                      onChange={(e) => setCallerQuestion(e.target.value)}
                      placeholder={tr('Дамир мен Айлинге не түсініксіз екенін сұра...', 'Спроси у Дамира и Айлин всё что непонятно...')}
                      className="flex-1 px-3 py-2 rounded-xl bg-slate-950/90 border border-rose-400/40 text-sm text-white focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={toggleVoiceMicInput}
                      className={`px-3 py-2 rounded-xl border text-xs font-bold cursor-pointer ${
                        isRecordingMic
                          ? 'bg-rose-500 border-rose-300 text-white animate-pulse'
                          : 'bg-slate-900 border-slate-700 text-slate-200'
                      }`}
                      title={tr('Дауыспен сұрау', 'Надиктовать вопросом')}
                    >
                      {isRecordingMic ? <MicOff size={16} /> : <Mic size={16} />}
                    </button>
                    <button
                      type="button"
                      disabled={callerBusy || !callerQuestion.trim()}
                      onClick={() => void handleSendCallerQuestion()}
                      className="px-3.5 py-2 rounded-xl bg-amber-400 text-slate-950 font-black text-xs inline-flex items-center gap-1 cursor-pointer disabled:opacity-50"
                    >
                      <Send size={14} />
                      <span>{callerBusy ? '...' : tr('Айту', 'В эфир')}</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right: Live Transcript & Takeaway Chips */}
          <div className="radio-panel max-h-[470px] overflow-y-auto">
            <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-800">
              <span className="text-xs font-extrabold uppercase tracking-wider text-amber-300">
                {tr('Студия транскрипті', 'Живой сценарий эфира')} ({episode.turns.length})
              </span>
              <span className="text-xs text-slate-400 truncate max-w-[210px]">{episode.summary}</span>
            </div>

            {episode.turns.map((turn, idx) => {
              const isCurrent = idx === turnIndex && isPlaying;
              const isCaller = turn.speaker === 'caller';
              return (
                <div
                  key={`${idx}-${turn.speaker}`}
                  onClick={() => startPlayback(idx, episode)}
                  className={`radio-turn-card ${isCurrent ? 'is-current' : ''} ${isCaller ? 'is-caller' : ''}`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span
                      className={`text-xs font-black uppercase tracking-wide ${
                        isCaller
                          ? 'text-rose-300'
                          : turn.speaker === 'damir'
                            ? 'text-amber-300'
                            : 'text-cyan-300'
                      }`}
                    >
                      {isCaller
                        ? tr('🎤 Тыңдарман эфирде', '🎤 Слушатель на линии')
                        : turn.speaker === 'damir'
                          ? '🎙️ Дамир'
                          : '🎓 Айлин'}
                    </span>
                    <span className="text-[11px] text-slate-500">#{idx + 1}</span>
                  </div>
                  <p className="text-sm text-slate-100 leading-relaxed m-0">{turn.text}</p>
                  {turn.keyTakeaway && (
                    <div className="mt-2 px-2.5 py-1 rounded-lg bg-amber-400/15 border border-amber-400/35 text-xs font-bold text-amber-200">
                      📌 {turn.keyTakeaway}
                    </div>
                  )}
                </div>
              );
            })}

            {episode.mnemonicChant.length > 0 && (
              <div className="mt-1 p-3 rounded-2xl bg-violet-500/10 border border-violet-400/30">
                <div className="text-xs font-black uppercase text-violet-300 mb-1">
                  🔥 {tr('Эфирдің мнемоникалық ырғағы:', 'Мнемоника эфира:')}
                </div>
                {episode.mnemonicChant.map((line, i) => (
                  <p key={i} className="text-xs sm:text-sm font-bold text-violet-100 m-0 leading-snug">
                    • {line}
                  </p>
                ))}
              </div>
            )}
          </div>
        </div>
      ) : (
        /* MNEMONIC KARAOKE MODE */
        <div className="radio-grid">
          <div className="radio-panel">
            <h2 className="text-base font-black m-0">
              {tr('🔥 Фонк / Лоу-фай трек таңда (0 квота, +15 XP)', '🔥 Выбери трек для запоминания (0 лимита, +15 XP)')}
            </h2>

            <div className="grid gap-2">
              {MNEMONIC_TRACKS.map((trk) => (
                <button
                  key={trk.id}
                  type="button"
                  onClick={() => {
                    setTrackId(trk.id);
                    setBeatStyle(trk.defaultBeat);
                    setActiveBarIdx(0);
                    if (beatPlaying) squadBeatEngine.setStyle(trk.defaultBeat);
                  }}
                  className={`p-3 rounded-2xl text-left border transition cursor-pointer ${
                    trackId === trk.id
                      ? 'bg-cyan-500/15 border-cyan-400 text-white'
                      : 'bg-slate-900/70 border-slate-800 text-slate-300 hover:border-slate-600'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-extrabold uppercase text-amber-300">{trk.subjectTag}</span>
                    <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-slate-800 text-slate-300">
                      {trk.defaultBeat.toUpperCase()} · {BEAT_BPM[trk.defaultBeat]} BPM
                    </span>
                  </div>
                  <div className="text-sm font-black mt-0.5">{trk.title[language]}</div>
                  <div className="text-xs text-slate-400">{trk.subtitle[language]}</div>
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-800">
              <span className="text-xs font-bold text-slate-400">{tr('Бит стилі:', 'Бит:')}</span>
              {(['phonk', 'lofi', 'trap'] as BeatStyle[]).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => {
                    setBeatStyle(st);
                    squadBeatEngine.setStyle(st);
                  }}
                  className={`px-3 py-1.5 rounded-xl text-xs font-black border cursor-pointer ${
                    beatStyle === st
                      ? 'bg-cyan-400 text-slate-950 border-cyan-300'
                      : 'bg-slate-900 text-slate-300 border-slate-700'
                  }`}
                >
                  {st.toUpperCase()} ({BEAT_BPM[st]} BPM)
                </button>
              ))}

              <button
                type="button"
                onClick={toggleMnemonicPlay}
                className="ml-auto px-5 py-2.5 rounded-xl bg-gradient-to-r from-cyan-400 to-violet-500 text-slate-950 font-black text-sm inline-flex items-center gap-2 cursor-pointer"
              >
                {beatPlaying ? <Pause size={16} /> : <Play size={16} />}
                <span>{beatPlaying ? tr('Тоқтату', 'Стоп бит') : tr('Битті қосу 🔥', 'Запустить бит 🔥')}</span>
              </button>
            </div>
          </div>

          {/* Right: Synced Beat Karaoke Lyrics */}
          <div className="radio-panel">
            <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-800">
              <span className="text-xs font-black uppercase text-cyan-300">
                🎤 {selectedTrack.title[language]}
              </span>
              <span className="text-xs text-slate-400">
                Bar {activeBarIdx + 1} / {selectedTrack.bars.length}
              </span>
            </div>

            <div className="grid gap-2.5">
              {selectedTrack.bars.map((bar, idx) => {
                const isHot = idx === activeBarIdx && beatPlaying;
                return (
                  <div
                    key={bar.id}
                    onClick={() => setActiveBarIdx(idx)}
                    className={`radio-karaoke-bar ${isHot ? 'is-hot' : ''}`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm sm:text-base font-black text-white">
                        {bar[language]}
                      </span>
                      <span className="shrink-0 px-2.5 py-0.5 rounded-full text-[11px] font-black bg-amber-400/20 text-amber-200 border border-amber-400/35">
                        {bar.factTag}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {gateReason && <ProGate reason={gateReason} onClose={() => setGateReason(null)} />}
    </div>
  );
};
