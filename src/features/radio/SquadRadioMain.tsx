import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Crown,
  Flame,
  Hand,
  Headphones,
  Mic,
  MicOff,
  Moon,
  Music,
  Pause,
  Play,
  Radio,
  Send,
  SkipForward,
  Sparkles,
  Sun,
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
import '../../design/liquidGlass.css';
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

  const [themeMode, setThemeMode] = useState<'dark' | 'light'>(() => {
    try {
      return localStorage.getItem('ubt_omni_theme') === 'light' ? 'light' : 'dark';
    } catch {
      return 'dark';
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem('ubt_omni_theme', themeMode);
    } catch {}
  }, [themeMode]);

  const [mode, setMode] = useState<'podcast' | 'mnemonic'>('podcast');
  const [stageTheme, setStageTheme] = useState<StageTheme>('emerald');
  const [quota, setQuota] = useState<RadioQuota | null>(null);
  const [gateReason, setGateReason] = useState<string | null>(null);

  const [episode, setEpisode] = useState<RadioEpisode>(() => DEMO_RADIO_EPISODES[language]);
  const [topicInput, setTopicInput] = useState('');
  const [vibe, setVibe] = useState<RadioVibe>('debate');
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [turnIndex, setTurnIndex] = useState(0);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [musicBedEnabled, setMusicBedEnabled] = useState(true);
  const [musicVol, setMusicVol] = useState(0.55);

  const [callerOpen, setCallerOpen] = useState(false);
  const [callerQuestion, setCallerQuestion] = useState('');
  const [callerBusy, setCallerBusy] = useState(false);
  const [isRecordingMic, setIsRecordingMic] = useState(false);

  const [trackId, setTrackId] = useState(MNEMONIC_TRACKS[0].id);
  const [beatStyle, setBeatStyle] = useState<BeatStyle>('phonk');
  const [beatPlaying, setBeatPlaying] = useState(false);
  const [activeBarIdx, setActiveBarIdx] = useState(0);
  const [xpAwardedTrack, setXpAwardedTrack] = useState<Record<string, boolean>>({});

  const audioElRef = useRef<HTMLAudioElement | null>(null);
  const playbackSessionRef = useRef(0);
  const speechRecRef = useRef<any>(null);

  const selectedTrack = MNEMONIC_TRACKS.find((t) => t.id === trackId) || MNEMONIC_TRACKS[0];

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

  useEffect(() => {
    if (episode.isDemo) {
      setEpisode(DEMO_RADIO_EPISODES[language]);
      setTurnIndex(0);
    }
  }, [language, episode.isDemo]);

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

  useEffect(() => {
    squadBeatEngine.setMusicVolume(musicVol);
  }, [musicVol]);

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
            if (runId === playbackSessionRef.current) void playTurnAt(idx + 1, ep, runId);
          };
          audio.onerror = () => {
            URL.revokeObjectURL(url);
            squadBeatEngine.setVoiceDuck(false);
            if (runId === playbackSessionRef.current) void playTurnAt(idx + 1, ep, runId);
          };
          await audio.play();
          return;
        }
      } catch {}

      if (runId !== playbackSessionRef.current) return;

      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        const utt = new SpeechSynthesisUtterance(turn.text);
        utt.lang = language === 'kk' ? 'kk-KZ' : 'ru-RU';
        utt.pitch = turn.speaker === 'ailyn' ? 1.18 : 0.92;
        utt.rate = 1.06;
        utt.onend = () => {
          squadBeatEngine.setVoiceDuck(false);
          if (runId === playbackSessionRef.current) void playTurnAt(idx + 1, ep, runId);
        };
        utt.onerror = () => {
          squadBeatEngine.setVoiceDuck(false);
          if (runId === playbackSessionRef.current) void playTurnAt(idx + 1, ep, runId);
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
      if (musicBedEnabled) squadBeatEngine.startBeat('lofi');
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
    <div className="lgx-stage radio-root" data-theme={themeMode}>
      {/* Editorial Top Bar */}
      <div className="radio-topbar relative z-10">
        <div className="radio-brand">
          <div className="lgx-pill lgx-pill--sm" style={{ minWidth: 44, padding: 0 }} aria-hidden="true">
            <Radio size={18} />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="b-display text-lg sm:text-2xl m-0">
                SQUAD <span className="b-hl">TALK 3D</span>
              </h1>
              <span className="radio-badge-vip">
                <Crown size={12} />
                {pro
                  ? tr(`VIP · ${quota?.remaining ?? 3}/${quota?.limit ?? 3} бүгін`, `VIP · ${quota?.remaining ?? 3}/${quota?.limit ?? 3} сегодня`)
                  : tr(`1 ТЕГІН ЭФИР (${quota?.remaining ?? 1}/1)`, `1 БЕСПЛАТНЫЙ ЭФИР (${quota?.remaining ?? 1}/1)`)}
              </span>
            </div>
            <p className="text-xs sm:text-sm opacity-75 m-0 mt-0.5">
              {tr(
                'Дамир мен Айлин 3D-студияда тақырыпты талдайды · Қол көтеріп эфирге кір · Фонк мнемоника!',
                '3D-ток-шоу с Дамиром и Айлин · Кнопка «Ворваться в эфир 🎤» · Фонк-караоке формул!',
              )}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            data-active={mode === 'podcast' ? 'true' : undefined}
            className="lgx-pill lgx-pill--ghost lgx-pill--sm"
            onClick={() => {
              squadBeatEngine.stopBeat();
              setBeatPlaying(false);
              setMode('podcast');
            }}
          >
            <Headphones size={14} />
            <span>{tr('3D Подкаст', '3D Подкаст')}</span>
          </button>
          <button
            type="button"
            data-active={mode === 'mnemonic' ? 'true' : undefined}
            className="lgx-pill lgx-pill--ghost lgx-pill--sm"
            onClick={() => {
              stopAllSpeech();
              setIsPlaying(false);
              setMode('mnemonic');
            }}
          >
            <Flame size={14} />
            <span>{tr('Фонк Мнемоника', 'Фонк-Караоке')}</span>
          </button>
          <button
            type="button"
            onClick={() => setThemeMode((m) => (m === 'dark' ? 'light' : 'dark'))}
            className="lgx-switch"
            aria-label="Toggle studio light/dark theme"
          >
            <span className="lgx-switch-knob">{themeMode === 'dark' ? <Moon size={13} /> : <Sun size={13} />}</span>
            <span>{themeMode === 'dark' ? 'Obsidian' : 'Alabaster'}</span>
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

      {/* Studio Scene & Audio Slider */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 px-1">
        <div className="flex flex-wrap items-center gap-2">
          <span className="b-kicker">{tr('Сцена:', 'Сцена:')}</span>
          {([
            ['emerald', tr('Crafted Алтын', 'Crafted Gold')],
            ['crimson', tr('SEP Барқыт', 'SEP Crimson')],
            ['phonk', tr('Ember & Ice', 'Ember & Ice')],
          ] as [StageTheme, string][]).map(([id, label]) => (
            <button
              key={id}
              type="button"
              data-active={stageTheme === id ? 'true' : undefined}
              onClick={() => setStageTheme(id)}
              className="lgx-pill lgx-pill--ghost lgx-pill--sm"
            >
              {label}
            </button>
          ))}
        </div>

        <label className="lgx-surface px-3 py-1.5 flex items-center gap-2 text-xs font-bold">
          <Music size={14} className="text-amber-400" />
          <span>{tr('Фон биті', 'Бит')}</span>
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

      {error && (
        <div className="lgx-surface relative z-10 px-4 py-3 border-rose-500/50 text-rose-300 text-sm font-bold">
          {error}
        </div>
      )}

      {/* PODCAST MODE */}
      {mode === 'podcast' ? (
        <div className="radio-grid relative z-10">
          {/* Dual-Caustic Topic Composer */}
          <div className="flex flex-col gap-3">
            <div className="lgx-capsule">
              <div className="lgx-capsule-inner radio-panel">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-sm sm:text-base font-black m-0 flex items-center gap-2">
                    <Sparkles size={15} className="text-amber-400" />
                    {tr('Кез келген тақырыптан AI-эфир аш', 'Запустить свой AI-эфир по любой теме')}
                  </h2>
                  {episode.isDemo && (
                    <span className="b-hl text-[11px] font-black">{tr('0 лимит демо', 'Демо 0 токенов')}</span>
                  )}
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {([
                    ['debate', tr('Қызу дау', 'Жаркий спор')],
                    ['story', tr('Сторителлинг', 'Сторителлинг')],
                    ['roast', tr('Прожарка 🔥', 'Прожарка 🔥')],
                  ] as [RadioVibe, string][]).map(([id, label]) => (
                    <button
                      key={id}
                      type="button"
                      data-active={vibe === id ? 'true' : undefined}
                      onClick={() => setVibe(id)}
                      className="lgx-pill lgx-pill--ghost lgx-pill--sm"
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
                  className="flex flex-wrap sm:flex-nowrap gap-2"
                >
                  <input
                    type="text"
                    value={topicInput}
                    onChange={(e) => setTopicInput(e.target.value)}
                    placeholder={tr('Мысалы: Алаш-Орда 1917 немесе Логарифмдер...', 'Например: Алаш-Орда 1917 или Логарифмы ОДЗ...')}
                    className="flex-1 min-w-0 px-3.5 py-2.5 rounded-2xl bg-black/25 border border-white/15 text-sm outline-none focus:border-amber-400"
                  />
                  <button
                    type="submit"
                    data-state={generating ? 'loading' : undefined}
                    disabled={generating || !topicInput.trim()}
                    className="lgx-pill lgx-pill--sm"
                  >
                    {generating ? tr('Жасалуда...', 'Сборка...') : tr('Эфирге ✦', 'В эфир ✦')}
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
                      className="lgx-pill lgx-pill--ghost lgx-pill--sm text-left"
                    >
                      ⚡ {qt}
                    </button>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-white/10">
                  <button type="button" onClick={togglePlayback} className="lgx-pill lgx-pill--sm">
                    {isPlaying ? <Pause size={15} /> : <Play size={15} />}
                    <span>{isPlaying ? tr('Тоқтату', 'Пауза') : tr('Тыңдау', 'Слушать шоу')}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => startPlayback((turnIndex + 1) % episode.turns.length, episode)}
                    className="lgx-pill lgx-pill--ghost lgx-pill--sm"
                  >
                    <SkipForward size={14} />
                    <span>{tr('Келесі', 'Дальше')}</span>
                  </button>

                  <button
                    type="button"
                    data-active={voiceEnabled ? 'true' : undefined}
                    onClick={() => setVoiceEnabled((v) => !v)}
                    className="lgx-pill lgx-pill--ghost lgx-pill--sm"
                  >
                    {voiceEnabled ? <Volume2 size={14} /> : <VolumeX size={14} />}
                    <span>{voiceEnabled ? tr('Дауыс', 'Озвучка') : tr('Мәтін', 'Текст')}</span>
                  </button>

                  <button
                    type="button"
                    data-active={musicBedEnabled ? 'true' : undefined}
                    onClick={() => {
                      const next = !musicBedEnabled;
                      setMusicBedEnabled(next);
                      if (!next) squadBeatEngine.stopBeat();
                      else if (isPlaying) squadBeatEngine.startBeat('lofi');
                    }}
                    className="lgx-pill lgx-pill--ghost lgx-pill--sm"
                  >
                    <Music size={14} />
                    <span>Lo-Fi {musicBedEnabled ? 'ON' : 'OFF'}</span>
                  </button>
                </div>
              </div>
            </div>

            {/* RAISE HAND & BREAK IN */}
            <div className="lgx-surface p-4 flex flex-col gap-2.5" style={{ borderColor: 'rgba(255, 71, 87, 0.45)' }}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="text-sm font-black text-rose-400">
                    ✋ {tr('Эфирге тікелей кіріп сұрақ қой!', 'Врывайся в прямой эфир прямо сейчас!')}
                  </div>
                  <p className="text-xs opacity-75 m-0">
                    {tr(
                      'Жүргізушілер эфирді тоқтатып, дәл сенің сұрағыңа жауап береді.',
                      'Ведущие прервут диалог и ответят лично на твой вопрос голосом.',
                    )}
                  </p>
                </div>
                <button
                  type="button"
                  data-state={callerOpen ? 'loading' : undefined}
                  onClick={handleOpenCaller}
                  className="lgx-pill lgx-pill--sm"
                >
                  <Hand size={14} />
                  <span>{tr('Қол көтеру 🎤', 'Ворваться в эфир 🎤')}</span>
                </button>
              </div>

              {callerOpen && (
                <div className="flex gap-2 pt-2 border-t border-white/10">
                  <input
                    type="text"
                    value={callerQuestion}
                    onChange={(e) => setCallerQuestion(e.target.value)}
                    placeholder={tr('Сұрағыңды жаз немесе микрофонмен айт...', 'Задай вопрос ведущим в эфир...')}
                    className="flex-1 min-w-0 px-3 py-2 rounded-xl bg-black/25 border border-rose-400/45 text-sm outline-none"
                  />
                  <button
                    type="button"
                    data-state={isRecordingMic ? 'loading' : undefined}
                    onClick={toggleVoiceMicInput}
                    className="lgx-pill lgx-pill--ghost lgx-pill--sm"
                  >
                    {isRecordingMic ? <MicOff size={15} /> : <Mic size={15} />}
                  </button>
                  <button
                    type="button"
                    disabled={callerBusy || !callerQuestion.trim()}
                    onClick={() => void handleSendCallerQuestion()}
                    className="lgx-pill lgx-pill--sm"
                  >
                    <Send size={14} />
                    <span>{callerBusy ? '...' : tr('Айту', 'В эфир')}</span>
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Right: Live Transcript */}
          <div className="lgx-surface radio-panel max-h-[500px] overflow-y-auto">
            <div className="flex items-center justify-between gap-2 pb-2 border-b border-white/10">
              <span className="b-kicker">{tr('Студия транскрипті', 'Транскрипт эфира')} ({episode.turns.length})</span>
              <span className="text-xs opacity-65 truncate max-w-[200px]">{episode.summary}</span>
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
                    <span className="text-xs font-black uppercase tracking-wide text-amber-400">
                      {isCaller
                        ? tr('🎤 Тыңдарман эфирде', '🎤 Слушатель на линии')
                        : turn.speaker === 'damir'
                          ? '🎙️ Дамир'
                          : '🎓 Айлин'}
                    </span>
                    <span className="text-[11px] opacity-55">#{idx + 1}</span>
                  </div>
                  <p className="text-sm leading-relaxed m-0">{turn.text}</p>
                  {turn.keyTakeaway && (
                    <div className="mt-2">
                      <span className="b-hl text-xs font-extrabold">📌 {turn.keyTakeaway}</span>
                    </div>
                  )}
                </div>
              );
            })}

            {episode.mnemonicChant.length > 0 && (
              <div className="p-3 rounded-2xl border border-amber-400/35 bg-amber-400/10">
                <div className="text-xs font-black uppercase text-amber-300 mb-1">
                  🔥 {tr('Эфир ырғағы:', 'Мнемоника эфира:')}
                </div>
                {episode.mnemonicChant.map((line, i) => (
                  <p key={i} className="text-xs sm:text-sm font-bold m-0 leading-snug">
                    • {line}
                  </p>
                ))}
              </div>
            )}
          </div>
        </div>
      ) : (
        /* MNEMONIC KARAOKE MODE */
        <div className="radio-grid relative z-10">
          <div className="lgx-surface radio-panel">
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
                    trackId === trk.id ? 'border-amber-400 bg-amber-400/10' : 'border-white/15 bg-black/15 hover:border-white/30'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-black uppercase text-amber-400">{trk.subjectTag}</span>
                    <span className="text-[11px] font-bold opacity-75">
                      {trk.defaultBeat.toUpperCase()} · {BEAT_BPM[trk.defaultBeat]} BPM
                    </span>
                  </div>
                  <div className="text-sm font-black mt-0.5">{trk.title[language]}</div>
                  <div className="text-xs opacity-70">{trk.subtitle[language]}</div>
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-white/10">
              {(['phonk', 'lofi', 'trap'] as BeatStyle[]).map((st) => (
                <button
                  key={st}
                  type="button"
                  data-active={beatStyle === st ? 'true' : undefined}
                  onClick={() => {
                    setBeatStyle(st);
                    squadBeatEngine.setStyle(st);
                  }}
                  className="lgx-pill lgx-pill--ghost lgx-pill--sm"
                >
                  {st.toUpperCase()} · {BEAT_BPM[st]} BPM
                </button>
              ))}

              <button
                type="button"
                data-state={beatPlaying ? 'loading' : undefined}
                onClick={toggleMnemonicPlay}
                className="lgx-pill lgx-pill--sm ml-auto"
              >
                {beatPlaying ? <Pause size={15} /> : <Play size={15} />}
                <span>{beatPlaying ? tr('Тоқтату', 'Стоп бит') : tr('Битті қосу 🔥', 'Запустить бит 🔥')}</span>
              </button>
            </div>
          </div>

          <div className="lgx-surface radio-panel">
            <div className="flex items-center justify-between gap-2 pb-2 border-b border-white/10">
              <span className="b-kicker">🎤 {selectedTrack.title[language]}</span>
              <span className="text-xs opacity-65">Bar {activeBarIdx + 1}/{selectedTrack.bars.length}</span>
            </div>

            <div className="grid gap-2">
              {selectedTrack.bars.map((bar, idx) => {
                const isHot = idx === activeBarIdx && beatPlaying;
                return (
                  <div
                    key={bar.id}
                    onClick={() => setActiveBarIdx(idx)}
                    className={`radio-karaoke-bar ${isHot ? 'is-hot' : ''}`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm sm:text-base font-black">{bar[language]}</span>
                      <span className="b-hl text-[11px] font-black shrink-0">{bar.factTag}</span>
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
