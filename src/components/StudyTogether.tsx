import React, { useState, useEffect, useRef } from 'react';
import { AvatarFace } from './common/AvatarFace';
import {
  Play,
  Pause,
  RotateCcw,
  Volume2,
  VolumeX,
  Sparkles,
  Users,
  CheckCircle2,
  Bell,
  Video,
  Clock as ClockIcon
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { useApp } from '../context/AppContext';
import { StudyTogetherHub } from './social/StudyTogetherHub';

export const StudyTogether: React.FC = () => {
  const { friends, currentUser, recordStudySession, currentGroup } = useApp();
  const onlineFriendsCount = friends.filter((f) => f.status === 'online' || f.status === 'studying').length;

  const [mainMode, setMainMode] = useState<'social_hq' | 'pomodoro'>('social_hq');
  const [selectedDuration, setSelectedDuration] = useState<number>(25); // in minutes
  const [timeLeft, setTimeLeft] = useState<number>(25 * 60);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [isSoundOn, setIsSoundOn] = useState<boolean>(false);
  const [soundMode, setSoundMode] = useState<'lofi' | 'rain' | 'clock'>('lofi');
  const [completedSession, setCompletedSession] = useState<boolean>(false);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const soundNodeRef = useRef<any>(null);

  // Switch duration
  const handleDurationChange = (minutes: number) => {
    setIsRunning(false);
    setSelectedDuration(minutes);
    setTimeLeft(minutes * 60);
    setCompletedSession(false);
  };

  // Timer interval
  useEffect(() => {
    let timer: any;
    if (isRunning && timeLeft > 0) {
      timer = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    } else if (timeLeft === 0 && isRunning) {
      setIsRunning(false);
      handleFinishSession();
    }
    return () => clearInterval(timer);
  }, [isRunning, timeLeft]);

  // Audio synthesis using browser Web Audio API
  useEffect(() => {
    if (!isSoundOn) {
      if (soundNodeRef.current) {
        try {
          soundNodeRef.current.stop();
          soundNodeRef.current.disconnect();
        } catch {
          // ignore
        }
        soundNodeRef.current = null;
      }
      return;
    }

    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!audioCtxRef.current) {
        audioCtxRef.current = new AudioCtx();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') {
        ctx.resume();
      }

      if (soundMode === 'lofi') {
        // Soft binaural relaxation tone (136.1 Hz om frequency + harmonic)
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(136.1, ctx.currentTime);
        gain.gain.setValueAtTime(0.05, ctx.currentTime);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        soundNodeRef.current = osc;
      } else if (soundMode === 'rain') {
        // Pink noise filter simulating rain
        const bufferSize = ctx.sampleRate * 2;
        const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const data = buffer.getChannelData(0);
        let b0 = 0, b1 = 0, b2 = 0;
        for (let i = 0; i < bufferSize; i++) {
          const white = Math.random() * 2 - 1;
          b0 = 0.99886 * b0 + white * 0.0555179;
          b1 = 0.99332 * b1 + white * 0.0750759;
          b2 = 0.96900 * b2 + white * 0.1538520;
          data[i] = (b0 + b1 + b2) * 0.02;
        }
        const whiteNoise = ctx.createBufferSource();
        whiteNoise.buffer = buffer;
        whiteNoise.loop = true;
        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(800, ctx.currentTime);
        whiteNoise.connect(filter);
        filter.connect(ctx.destination);
        whiteNoise.start();
        soundNodeRef.current = whiteNoise;
      }
    } catch (e) {
      console.warn('Audio synthesis not allowed without user interaction:', e);
    }

    return () => {
      if (soundNodeRef.current) {
        try {
          soundNodeRef.current.stop();
          soundNodeRef.current.disconnect();
        } catch {
          // ignore
        }
        soundNodeRef.current = null;
      }
    };
  }, [isSoundOn, soundMode]);

  const handleFinishSession = () => {
    recordStudySession(selectedDuration);
    setCompletedSession(true);
    try {
      confetti({ particleCount: 90, spread: 70 });
    } catch {
      // safe
    }
  };

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  const progressPercent = Math.round(((selectedDuration * 60 - timeLeft) / (selectedDuration * 60)) * 100);

  return (
    <div className="space-y-6 pb-12 animate-in fade-in duration-300">
      {/* Top Main Mode Switcher */}
      <div className="bg-slate-900/90 border border-slate-800 p-2 rounded-2xl flex items-center gap-2 max-w-xl">
        <button
          id="mode-switch-social-hq"
          onClick={() => setMainMode('social_hq')}
          className={`flex-1 py-2.5 px-4 rounded-xl text-xs sm:text-sm font-black transition-all flex items-center justify-center gap-2 ${
            mainMode === 'social_hq'
              ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20'
              : 'text-slate-400 hover:text-white hover:bg-slate-800'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>👥 Бірге Оқу & Study Room</span>
        </button>
        <button
          id="mode-switch-pomodoro"
          onClick={() => setMainMode('pomodoro')}
          className={`py-2.5 px-4 rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center justify-center gap-2 ${
            mainMode === 'pomodoro'
              ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20'
              : 'text-slate-400 hover:text-white hover:bg-slate-800'
          }`}
        >
          <ClockIcon className="w-4 h-4" />
          <span>⏱️ Помодоро Таймер</span>
        </button>
      </div>

      {mainMode === 'social_hq' ? (
        <StudyTogetherHub />
      ) : (
        <>
          {/* Header */}
          <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-emerald-950/40 via-slate-900 to-slate-900 border border-emerald-500/20 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className="text-3xl">⏱</span>
                <span className="px-2.5 py-0.5 rounded-lg bg-emerald-500/10 text-emerald-400 font-bold text-xs uppercase tracking-wider border border-emerald-500/20">
                  Помодоро бөлмесі
                </span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-white">Жеке шоғырлану таймері</h1>
              <p className="text-sm text-slate-300 mt-1 max-w-xl">
                Сквад достарымен синхронды түрде шоғырланып оқу. Уақытты бақылап, алаңдамай ҰБТ сұрақтарын талдаймыз.
              </p>
            </div>

            {/* Studying friends badge */}
            <div className="p-3 rounded-2xl bg-slate-800/80 border border-slate-700 text-xs font-semibold text-slate-300 flex items-center gap-2">
              <span className={`w-2.5 h-2.5 rounded-full ${onlineFriendsCount > 0 ? 'bg-emerald-500 animate-ping' : 'bg-slate-500'}`} />
              <span>
                {onlineFriendsCount > 0 ? (
                  <>Қазір <strong>{onlineFriendsCount} дос</strong> онлайн</>
                ) : (
                  <>Сквадта тек <strong>Сіз</strong> онлайн</>
                )}
              </span>
            </div>
          </div>

      {/* Main Study Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: The Pomodoro Timer */}
        <div className="lg:col-span-2 p-6 sm:p-8 rounded-3xl bg-slate-900 border border-slate-800 shadow-xl flex flex-col items-center justify-between text-center relative overflow-hidden">
          {/* Duration Selector Tabs */}
          <div className="flex items-center gap-2 bg-slate-800/80 p-1 rounded-2xl border border-slate-700/60 mb-8">
            {[
              { min: 15, label: '15 минут' },
              { min: 25, label: '25 мин (Помодоро)' },
              { min: 50, label: '50 мин (Терең оқу)' }
            ].map((d) => (
              <button
                key={d.min}
                onClick={() => handleDurationChange(d.min)}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                  selectedDuration === d.min
                    ? 'bg-emerald-500 text-slate-950 shadow-md'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {d.label}
              </button>
            ))}
          </div>

          {/* Big Circular Styled Counter */}
          <div className="relative w-64 h-64 sm:w-72 sm:h-72 rounded-full flex flex-col items-center justify-center border-4 border-slate-800 bg-slate-850/50 shadow-2xl my-4">
            <svg className="absolute inset-0 w-full h-full -rotate-90">
              <circle
                cx="50%"
                cy="50%"
                r="45%"
                className="stroke-slate-800"
                strokeWidth="8"
                fill="transparent"
              />
              <circle
                cx="50%"
                cy="50%"
                r="45%"
                className="stroke-emerald-400 transition-all duration-500"
                strokeWidth="8"
                strokeDasharray="600"
                strokeDashoffset={600 - (600 * progressPercent) / 100}
                strokeLinecap="round"
                fill="transparent"
              />
            </svg>

            <span className="text-4xl sm:text-5xl font-black text-white font-mono tracking-wider">
              {minutes < 10 ? `0${minutes}` : minutes}:{seconds < 10 ? `0${seconds}` : seconds}
            </span>
            <span className="text-xs text-slate-400 mt-2 font-medium">
              {isRunning ? '🔥 Шоғырлану режимі' : 'Кідіртілді'}
            </span>
          </div>

          {/* Timer Controls */}
          <div className="flex items-center gap-4 mt-6">
            <button
              onClick={() => setIsRunning(!isRunning)}
              className={`px-8 py-3.5 rounded-2xl font-black text-sm flex items-center gap-2 shadow-xl transition-all cursor-pointer ${
                isRunning
                  ? 'bg-amber-500 hover:bg-amber-400 text-slate-950 shadow-amber-500/20'
                  : 'bg-emerald-500 hover:bg-emerald-400 text-slate-950 shadow-emerald-500/20'
              }`}
            >
              {isRunning ? (
                <>
                  <Pause className="w-5 h-5 fill-slate-950" />
                  <span>Кідірту</span>
                </>
              ) : (
                <>
                  <Play className="w-5 h-5 fill-slate-950" />
                  <span>Сессияны бастау</span>
                </>
              )}
            </button>

            <button
              onClick={() => {
                setIsRunning(false);
                setTimeLeft(selectedDuration * 60);
              }}
              className="p-3.5 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-colors"
              title="Қайта қосу"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>

          {/* Ambient Sound Bar */}
          <div className="mt-8 pt-4 border-t border-slate-800/80 w-full flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2">
              <button
                onClick={() => setIsSoundOn(!isSoundOn)}
                className={`p-2 rounded-xl flex items-center gap-1.5 font-bold transition-colors ${
                  isSoundOn
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                    : 'bg-slate-800 text-slate-400'
                }`}
              >
                {isSoundOn ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
                <span>{isSoundOn ? 'Дыбыс қосулы' : 'Фондық дыбыс'}</span>
              </button>

              {isSoundOn && (
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => setSoundMode('lofi')}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold ${
                      soundMode === 'lofi' ? 'bg-slate-700 text-white' : 'text-slate-400'
                    }`}
                  >
                    🎵 Lo-Fi
                  </button>
                  <button
                    onClick={() => setSoundMode('rain')}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold ${
                      soundMode === 'rain' ? 'bg-slate-700 text-white' : 'text-slate-400'
                    }`}
                  >
                    🌧 Жаңбыр
                  </button>
                </div>
              )}
            </div>

            <div className="flex items-center gap-1 text-slate-400 text-[11px]">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              <span>Аяқталғанда: +50 XP сыйлық</span>
            </div>
          </div>
        </div>

        {/* Right Col: Live Studying Friends Room */}
        <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 shadow-xl space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Users className="w-4 h-4 text-emerald-400" />
              <span>Оқу бөлмесіндегілер</span>
            </h3>
            <span className="text-xs text-slate-400">{friends.length + 1} мүше</span>
          </div>

          <div className="space-y-3">
            {/* Myself */}
            <div className="p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="text-2xl"><AvatarFace avatar={currentUser.avatar} /></span>
                <div>
                  <p className="text-xs font-bold text-white flex items-center gap-1.5">
                    <span>{currentUser.name} (Сіз)</span>
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-bold">
                      СІЗ
                    </span>
                  </p>
                  <p className="text-[11px] text-emerald-400">
                    {isRunning ? '🟢 Оқып жатыр' : '🟡 Бөлмеде'}
                  </p>
                </div>
              </div>
              <span className="text-xs font-mono font-bold text-amber-400">
                {currentUser.xp} XP
              </span>
            </div>

            {/* Friends */}
            {friends.map((friend) => (
              <div
                key={friend.id}
                className="p-3.5 rounded-2xl bg-slate-800/60 border border-slate-800 flex items-center justify-between"
              >
                <div className="flex items-center gap-3">
                  <span className="text-2xl"><AvatarFace avatar={friend.avatar} /></span>
                  <div>
                    <p className="text-xs font-bold text-white">{friend.name}</p>
                    <p className="text-[11px] text-slate-400 flex items-center gap-1.5">
                      <span
                        className={`w-2 h-2 rounded-full ${
                          friend.status === 'studying'
                            ? 'bg-emerald-500'
                            : friend.status === 'resting'
                            ? 'bg-amber-400'
                            : 'bg-slate-500'
                        }`}
                      />
                      <span>
                        {friend.status === 'studying'
                          ? 'Оқып жатыр (Матсауат)'
                          : friend.status === 'resting'
                          ? 'Демалыста (10 мин)'
                          : 'Offline'}
                      </span>
                    </p>
                  </div>
                </div>
                <span className="text-xs font-mono font-semibold text-slate-400">
                  {friend.xp} XP
                </span>
              </div>
            ))}
          </div>

          <div className="p-3.5 rounded-2xl bg-slate-800/40 border border-slate-800 text-[11px] text-slate-300 leading-relaxed">
            💬 «Бірге отырып дайындалу ерік-жігерді арттырады. Досыңның оқып жатқанын көргенде, телефонға алаңдау азаяды!»
          </div>
        </div>
      </div>

      {/* Session Completion Modal */}
      {completedSession && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 max-w-md w-full text-center space-y-4">
            <div className="w-16 h-16 rounded-2xl bg-emerald-500/20 text-emerald-400 mx-auto flex items-center justify-center text-3xl">
              🎉
            </div>
            <h3 className="text-xl font-bold text-white">Сессия сәтті аяқталды!</h3>
            <p className="text-xs text-slate-300">
              Сіз <strong>{selectedDuration} минут</strong> бойы толық шоғырланып оқыдыңыз. Командалық қоржынға <strong>+50 XP</strong> қосылды!
            </p>
            <button
              onClick={() => setCompletedSession(false)}
              className="w-full py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs transition-colors"
            >
              Жалғастыру
            </button>
          </div>
        </div>
      )}
        </>
      )}
    </div>
  );
};
