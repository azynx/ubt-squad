// Сабақ тапсыру (СТ) · РЕКС — Real-time Live Voice Call (Gemini 3.8 Live) + Interactive Voice/Text Q&A!
// Works with all 16 ҰБТ SQUAD subjects (5-11 textbook facts), uploaded custom bases, or any topic.
// Strict VIP quota: Free 3 min trial (+2 min Birthday bonus) / VIP (Pro) 5 min every 5 hours.
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  Clock,
  Crown,
  Flame,
  HelpCircle,
  MessageSquare,
  Mic,
  MicOff,
  Phone,
  PhoneOff,
  RotateCcw,
  Send,
  Sparkles,
  Upload,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useShellLanguage } from '../../components/shell/navigation';
import {
  SUBJECTS,
  loadSubjectGrades,
  loadSubjectQuestions,
  subjectMeta,
} from '../../data/subjects/registry';
import { usePro } from '../unt/gate';
import { joinTranscriptChunk, playCallMemeSfx, startLiveCall, type LiveCall, type MemeSfxKind } from '../ielts/voiceLive';
import { VoiceAvatar, VoiceWave, type AvatarState } from '../ielts/trainers/VoiceAvatar';
import '../ielts/trainers/voiceCall.css';
import {
  consumeStSecond,
  formatCooldown,
  formatMmSs,
  readStQuota,
  type StQuotaStatus,
} from './stQuota';
import { parseUploadedBase, playStSfx, type StFactItem } from './stRoastBank';
import './stCurator.css';

type SourceTab = 'squad' | 'upload' | 'topic';
type StPersona = 'rex' | 'examiner';

interface TurnQuestion {
  q: string;
  expectedAnswer: string;
  hint: string;
}

interface TurnResult {
  evaluated: boolean;
  isCorrect: boolean;
  score: number;
  mood: 'idle' | 'roast' | 'suspicious' | 'hyped';
  reaction: string;
  correctFact: string;
  nextQuestion: TurnQuestion;
  provider: 'gemini' | 'local';
}

interface CallLine {
  who: 'me' | 'bot';
  text: string;
}

export const ST_SUBJECT_KEY = 'ubt_st_subject';

const SAMPLE_CUSTOM_BASE = `Қазақ хандығы қашан құрылды? — 1465 жылы (Жәнібек пен Керей сұлтандар)
Ом заңының формуласы қандай? — I = U / R
Абай Құнанбайұлының «Қара сөздері» неше сөзден тұрады? — 45 қара сөз
Фотосинтез өсімдіктің қай органоидында жүреді? — Хлоропласт
Тәуелсіздік туралы Конституциялық заң қашан қабылданды? — 1991 жылғы 16 желтоқсан`;

export const StCuratorMain: React.FC = () => {
  const { currentUser, setActiveTab, addXpNotification } = useApp();
  const [language] = useShellLanguage();
  const { pro } = usePro();
  const t = useCallback((kk: string, ru: string) => (language === 'ru' ? ru : kk), [language]);

  const uid = currentUser.id || 'guest';

  // Source & persona selection
  const [sourceTab, setSourceTab] = useState<SourceTab>('squad');
  const [subjectId, setSubjectId] = useState<string>(() => {
    try {
      const saved = sessionStorage.getItem(ST_SUBJECT_KEY);
      sessionStorage.removeItem(ST_SUBJECT_KEY);
      if (saved && subjectMeta(saved)) return saved;
    } catch {}
    return 'history';
  });
  const [customRaw, setCustomRaw] = useState<string>(SAMPLE_CUSTOM_BASE);
  const [freeTopic, setFreeTopic] = useState<string>('Қазақ хандығы және Абылай хан дәуірі');
  const [persona, setPersona] = useState<StPersona>('rex');
  const [voiceOn, setVoiceOn] = useState(true);

  // Quota timer state (VIP: 5 min / 5h; Free: 3 min / week + optional +2 min Bday bonus)
  const [quota, setQuota] = useState<StQuotaStatus>(() => readStQuota(uid, pro));
  const [cooldownText, setCooldownText] = useState(() => formatCooldown(readStQuota(uid, pro).msUntilReset));

  // Mode phases: setup | call (full-screen Gemini Live Voice Call) | chat (turn-by-turn voice + text) | locked
  const [phase, setPhase] = useState<'setup' | 'call' | 'chat' | 'locked'>('setup');
  const [loadingBase, setLoadingBase] = useState(false);
  const [callError, setCallError] = useState<string | null>(null);

  // Live Voice Call state
  const [callStage, setCallStage] = useState<'connecting' | 'live'>('connecting');
  const [callSubjectLabel, setCallSubjectLabel] = useState<string>('');
  const [callMuted, setCallMuted] = useState(false);
  const [callSpeaking, setCallSpeaking] = useState(false);
  const [callUserActivity, setCallUserActivity] = useState<'idle' | 'speaking' | 'thinking'>('idle');
  const [callInterimMe, setCallInterimMe] = useState('');
  const [callLines, setCallLines] = useState<CallLine[]>([]);
  const liveCallRef = useRef<LiveCall | null>(null);
  const callConnectAbortRef = useRef<AbortController | null>(null);
  const callRootRef = useRef<HTMLDivElement>(null);
  const callLogRef = useRef<HTMLDivElement>(null);
  const callTurnRef = useRef({ me: true, bot: true });

  // Chat / Turn-by-Turn СТ state
  const [factsPool, setFactsPool] = useState<StFactItem[]>([]);
  const [currentQ, setCurrentQ] = useState<TurnQuestion | null>(null);
  const [mood, setMood] = useState<'idle' | 'roast' | 'suspicious' | 'hyped'>('idle');
  const [reaction, setReaction] = useState<string>('');
  const [lastCorrectFact, setLastCorrectFact] = useState<string>('');
  const [recentReactions, setRecentReactions] = useState<string[]>([]);
  const [streak, setStreak] = useState(0);
  const [answeredCount, setAnsweredCount] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [history, setHistory] = useState<Array<{ q: string; a: string }>>([]);
  const [answerInput, setAnswerInput] = useState('');
  const [showHint, setShowHint] = useState(false);
  const [busy, setBusy] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [listening, setListening] = useState(false);

  const recognitionRef = useRef<any>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioUrlRef = useRef<string | null>(null);
  const speechTokenRef = useRef(0);

  const avatarPersona = persona === 'examiner' ? 'examiner' : 'savage';
  const personaName = persona === 'examiner' ? t('Грант', 'Грант') : t('РЕКС', 'РЕКС');

  const stopVoice = useCallback(() => {
    speechTokenRef.current += 1;
    try {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.src = '';
        audioRef.current = null;
      }
      if (audioUrlRef.current) {
        URL.revokeObjectURL(audioUrlRef.current);
        audioUrlRef.current = null;
      }
      window.speechSynthesis?.cancel();
    } catch {}
    setSpeaking(false);
  }, []);

  const selectedSubject = useMemo(() => subjectMeta(subjectId) || SUBJECTS[0], [subjectId]);
  const parsedCustomFacts = useMemo(() => parseUploadedBase(customRaw), [customRaw]);

  // Keep quota in sync with pro status & Birthday Gift bonus
  useEffect(() => {
    const refresh = () => {
      const q = readStQuota(uid, pro);
      setQuota(q);
      setCooldownText(formatCooldown(q.msUntilReset));
    };
    refresh();
    window.addEventListener('ubt-founder-event', refresh);
    return () => window.removeEventListener('ubt-founder-event', refresh);
  }, [uid, pro]);

  // Auto-scroll live call transcript
  useEffect(() => {
    callLogRef.current?.scrollTo({ top: callLogRef.current.scrollHeight, behavior: 'smooth' });
  }, [callLines, callInterimMe, callUserActivity]);

  // Live 1-second quota countdown during active voice call or chat exam
  useEffect(() => {
    if (phase !== 'chat' && !(phase === 'call' && callStage === 'live')) return;
    const id = window.setInterval(() => {
      const next = consumeStSecond(uid, pro, 1);
      setQuota(next);
      setCooldownText(formatCooldown(next.msUntilReset));
      if (next.remainingSec <= 0) {
        liveCallRef.current?.stop();
        stopVoice();
        setPhase('locked');
        playStSfx('paywall');
      }
    }, 1000);
    return () => window.clearInterval(id);
  }, [phase, callStage, uid, pro, stopVoice]);

  // Cooldown ticker while locked
  useEffect(() => {
    if (phase !== 'locked') return;
    const id = window.setInterval(() => {
      const q = readStQuota(uid, pro);
      setQuota(q);
      setCooldownText(formatCooldown(q.msUntilReset));
      if (q.remainingSec > 0) setPhase('setup');
    }, 1000);
    return () => window.clearInterval(id);
  }, [phase, uid, pro]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      liveCallRef.current?.stop();
      stopVoice();
      try { recognitionRef.current?.stop?.(); } catch {}
    };
  }, [stopVoice]);

  const speakLine = useCallback(
    (text: string) => {
      if (!voiceOn || typeof window === 'undefined') return;
      const clean = text.replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, ' ').replace(/\s+/g, ' ').trim();
      if (!clean) return;
      stopVoice();
      const myToken = speechTokenRef.current;

      void (async () => {
        try {
          const r = await fetch('/api/st-curator/tts', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ text: clean, style: persona }),
          });
          if (!r.ok || speechTokenRef.current !== myToken) throw new Error('tts_http');
          const blob = await r.blob();
          if (speechTokenRef.current !== myToken || blob.size < 200) return;
          const url = URL.createObjectURL(blob);
          audioUrlRef.current = url;
          const audio = new Audio(url);
          audioRef.current = audio;
          audio.onplay = () => setSpeaking(true);
          audio.onended = () => setSpeaking(false);
          audio.onerror = () => setSpeaking(false);
          await audio.play();
        } catch {
          if (speechTokenRef.current !== myToken || !('speechSynthesis' in window)) return;
          try {
            const utter = new SpeechSynthesisUtterance(clean);
            utter.lang = 'ru-RU';
            utter.rate = 1.05;
            utter.onstart = () => setSpeaking(true);
            utter.onend = () => setSpeaking(false);
            utter.onerror = () => setSpeaking(false);
            window.speechSynthesis.speak(utter);
          } catch {}
        }
      })();
    },
    [voiceOn, persona, stopVoice],
  );

  const loadSelectedFacts = useCallback(async (): Promise<{ subjectName: string; topicTitle: string; facts: StFactItem[] }> => {
    if (sourceTab === 'upload') {
      return {
        subjectName: t('Өз базам / Басқа курс', 'Своя база / Другой курс'),
        topicTitle: `${parsedCustomFacts.length} факт`,
        facts: parsedCustomFacts,
      };
    }
    if (sourceTab === 'topic') {
      const topic = freeTopic.trim() || 'Қазақстан тарихы';
      return { subjectName: topic, topicTitle: topic, facts: [] };
    }

    const collected: StFactItem[] = [];
    try {
      const grades = await loadSubjectGrades(selectedSubject.id);
      if (Array.isArray(grades)) {
        for (const pack of grades) {
          for (const ch of pack.chapters || []) {
            for (const lesson of ch.lessons || []) {
              for (const row of lesson.factBank || []) {
                if (Array.isArray(row) && row[0] && row[1]) {
                  collected.push({ q: String(row[0]), a: String(row[1]) });
                }
              }
            }
          }
        }
      }
    } catch {}

    if (collected.length < 10) {
      try {
        const qs = await loadSubjectQuestions(selectedSubject.id);
        for (const q of qs || []) {
          const ansIdx = Array.isArray(q.answer) ? q.answer[0] : q.answer;
          const ansText = q.options?.[ansIdx];
          if (q.text && ansText) collected.push({ q: q.text, a: ansText });
        }
      } catch {}
    }

    const shuffled = [...collected].sort(() => Math.random() - 0.5).slice(0, 36);
    return {
      subjectName: selectedSubject.kk,
      topicTitle: selectedSubject.gradeSpan || '5–11 сынып',
      facts: shuffled,
    };
  }, [sourceTab, parsedCustomFacts, freeTopic, selectedSubject, t]);

  const appendCallLine = (who: 'me' | 'bot', text: string) => {
    setCallLines((prev) => {
      const fresh = callTurnRef.current[who];
      callTurnRef.current[who] = false;
      if (!fresh && prev.length) {
        for (let idx = prev.length - 1; idx >= Math.max(0, prev.length - 2); idx--) {
          if (prev[idx].who === who) {
            const next = [...prev];
            next[idx] = { who, text: joinTranscriptChunk(prev[idx].text, text) };
            return next;
          }
        }
      }
      const clean = text.trimStart();
      if (!clean) return prev;
      if (who === 'me' && !callTurnRef.current.bot && prev.length && prev[prev.length - 1].who === 'bot') {
        return [...prev.slice(-40, -1), { who: 'me', text: clean }, prev[prev.length - 1]];
      }
      return [...prev.slice(-40), { who, text: clean }];
    });
  };

  /* ── Start Real-Time Live Voice Call (Gemini 3.8 Live WebSocket) ── */
  const startRealVoiceCall = async () => {
    setCallError(null);
    const curQuota = readStQuota(uid, pro);
    setQuota(curQuota);
    if (curQuota.remainingSec <= 10) {
      setPhase('locked');
      playStSfx('paywall');
      return;
    }

    setLoadingBase(true);
    try {
      const loaded = await loadSelectedFacts();
      setFactsPool(loaded.facts);
      setCallSubjectLabel(loaded.subjectName);
      setCallLines([]);
      setCallInterimMe('');
      setCallUserActivity('idle');
      setCallMuted(false);
      setCallSpeaking(false);
      callTurnRef.current = { me: true, bot: true };

      const tokRes = await fetch('/api/st-curator/live-token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subjectName: loaded.subjectName,
          topicTitle: loaded.topicTitle,
          persona,
          seconds: Math.min(310, curQuota.remainingSec),
          customFacts: loaded.facts,
          lang: language === 'ru' ? 'ru' : 'kk',
        }),
      });
      const tokData = await tokRes.json().catch(() => ({}));
      if (!tokRes.ok || !tokData.token) {
        if (tokData.code === 'no_api_key' || tokRes.status === 503) {
          // Gracefully open interactive voice/text СТ session when running locally without GEMINI_API_KEY
          setCallError(
            t(
              'Тікелей қоңырау серверде (GEMINI_API_KEY) жұмыс істейді — әзірге дауыстық чат-режим ашылды!',
              'Прямой звонок работает на сервере с GEMINI_API_KEY — открываю голосовой чат-режим!',
            ),
          );
          await startChatSession(loaded);
          return;
        }
        throw new Error(tokData.error || 'token_failed');
      }

      setCallStage('connecting');
      setPhase('call');

      callConnectAbortRef.current?.abort();
      const ac = new AbortController();
      callConnectAbortRef.current = ac;

      let lastStSfxAt = 0;
      liveCallRef.current = await startLiveCall(
        {
          token: tokData.token,
          model: tokData.model,
          seconds: tokData.seconds,
          initialPrompt:
            language === 'ru'
              ? 'Привет! Я готов сдавать СТ, давай начинай строго на русском или казахском!'
              : 'Сәлем! Мен СТ тапсыруға дайынмын, қазақша немесе орысша бастайық!',
          allowedScripts: 'ru_kk',
          signal: ac.signal,
        },
        {
          onUser: (x) => {
            appendCallLine('me', x);
          },
          onUserInterim: (x) => {
            setCallInterimMe(x);
          },
          onUserDone: () => {
            callTurnRef.current.me = true;
          },
          onUserActivity: (st) => {
            setCallUserActivity(st);
          },
          onBot: (x) => {
            appendCallLine('bot', x);
            const nowMs = Date.now();
            if (persona === 'rex' && nowMs - lastStSfxAt > 6500) {
              if (/албасты|ойбуу|қуып|оттап|мәссаған|қоя сал/i.test(x)) {
                lastStSfxAt = nowMs;
                playCallMemeSfx('boom');
              } else if (/жарайсың|бәрекелді|зың|140 балл|красав/i.test(x)) {
                lastStSfxAt = nowMs;
                playCallMemeSfx('hype');
              }
            }
          },
          onSfx: (fx: MemeSfxKind) => playCallMemeSfx(fx),
          onTurn: () => {
            callTurnRef.current = { me: true, bot: true };
          },
          onLevel: (v) => callRootRef.current?.style.setProperty('--lvl', v.toFixed(3)),
          onMicLevel: (v) => callRootRef.current?.style.setProperty('--mic', v.toFixed(3)),
          onSpeaking: (w) => setCallSpeaking(w === 'bot'),
          onClose: (reason) => {
            liveCallRef.current = null;
            callRootRef.current?.style.setProperty('--lvl', '0');
            callRootRef.current?.style.setProperty('--mic', '0');
            setCallMuted(false);
            setCallSpeaking(false);
            setCallInterimMe('');
            setCallUserActivity('idle');
            if (reason === 'time') {
              setPhase('locked');
              playStSfx('paywall');
            } else {
              setPhase('setup');
              if (reason === 'error') {
                setCallError(t('Қоңырау байланысы үзілді — қайта шалып көр!', 'Связь прервалась — попробуй позвонить ещё раз!'));
              }
            }
          },
        },
      );
      setCallStage('live');
      addXpNotification(20, t('📞 СТ Қоңырау басталды!', '📞 Звонок СТ с Рексом начался!'));
    } catch (err: any) {
      callConnectAbortRef.current = null;
      setPhase('setup');
      if (err?.name === 'AbortError') return;
      if (err?.name === 'NotAllowedError') {
        setCallError(
          t(
            'Браузерде микрофонға рұқсат бер — немесе «Жазбаша тапсыру» батырмасын бас.',
            'Разреши доступ к микрофону в браузере — или выбери «Письменно / Микрофон».',
          ),
        );
      } else if (String(err?.message || '').includes('timeout')) {
        setCallError(
          t(
            'Дауыс сервері 14 секундта жауап бермеді. Интернетті тексеріп қайта шал немесе жазбаша тапсыр.',
            'Голосовой сервер не ответил за 14 сек. Проверь интернет и попробуй снова или перейди в чат-режим.',
          ),
        );
      } else {
        setCallError(
          t(
            'Қоңырауға қосылу мүмкін болмады. Қайта көр немесе жазбаша тапсыр.',
            'Не удалось подключиться к звонку. Попробуй ещё раз или перейди в чат-режим.',
          ),
        );
      }
    } finally {
      setLoadingBase(false);
    }
  };

  /* ── Start Interactive Chat / Mic Turn-by-Turn СТ Session ── */
  const startChatSession = async (preloaded?: { subjectName: string; topicTitle: string; facts: StFactItem[] }) => {
    const curQuota = readStQuota(uid, pro);
    setQuota(curQuota);
    if (curQuota.remainingSec <= 0) {
      setPhase('locked');
      playStSfx('paywall');
      return;
    }

    setLoadingBase(true);
    try {
      const loaded = preloaded || (await loadSelectedFacts());
      setFactsPool(loaded.facts);
      setCallSubjectLabel(loaded.subjectName);
      setStreak(0);
      setAnsweredCount(0);
      setCorrectCount(0);
      setHistory([]);
      setLastCorrectFact('');
      setShowHint(false);

      const res = await fetch('/api/st-curator/turn', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subjectName: loaded.subjectName,
          topicTitle: loaded.topicTitle,
          mode: persona,
          streak: 0,
          customFacts: loaded.facts,
          history: [],
          recentReactions,
        }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const first = (await res.json()) as TurnResult;

      setCurrentQ(first.nextQuestion);
      setReaction(first.reaction);
      setRecentReactions((prev) => [...prev.slice(-10), first.reaction]);
      setMood('idle');
      setPhase('chat');
      speakLine(`${first.reaction} ${first.nextQuestion.q}`);
      window.setTimeout(() => inputRef.current?.focus(), 180);
    } catch {
      setCallError(t('Байланыс үзілді — қайта бастап көр!', 'Не удалось запустить — попробуй ещё раз!'));
    } finally {
      setLoadingBase(false);
    }
  };

  const submitAnswer = async (overrideAnswer?: string) => {
    if (!currentQ || busy || phase !== 'chat') return;
    const raw = (overrideAnswer ?? answerInput).trim();
    if (!raw) return;

    setBusy(true);
    setAnswerInput('');
    setShowHint(false);

    const subjectName =
      sourceTab === 'squad'
        ? selectedSubject.kk
        : sourceTab === 'upload'
          ? t('Өз базам', 'Своя база')
          : freeTopic.trim() || 'ҰБТ';

    const nextHistory = [...history, { q: currentQ.q, a: raw }].slice(-12);

    try {
      const r = await fetch('/api/st-curator/turn', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subjectName,
          topicTitle: sourceTab === 'squad' ? selectedSubject.gradeSpan || '' : '',
          mode: persona,
          streak,
          currentQuestion: { q: currentQ.q, expectedAnswer: currentQ.expectedAnswer },
          userAnswer: raw,
          customFacts: factsPool,
          history: nextHistory,
          recentReactions,
        }),
      });
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      const res = (await r.json()) as TurnResult;

      const nextStreak = res.isCorrect ? streak + 1 : 0;
      setHistory(nextHistory);
      setAnsweredCount((c) => c + 1);
      if (res.isCorrect) {
        setCorrectCount((c) => c + 1);
        addXpNotification(15, t('СТ · Дұрыс жауап!', 'СТ · Верный ответ!'));
      }
      setStreak(nextStreak);
      setMood(res.mood);
      setReaction(res.reaction);
      setRecentReactions((prev) => [...prev.slice(-10), res.reaction]);
      setLastCorrectFact(res.correctFact || currentQ.expectedAnswer);
      setCurrentQ(res.nextQuestion);

      playStSfx(res.isCorrect ? 'hyped' : 'roast');
      const spokenAnswer = !res.isCorrect && res.correctFact ? ` ${res.correctFact}.` : '';
      speakLine(`${res.reaction}${spokenAnswer} Келесі сұрақ: ${res.nextQuestion.q}`);

      void fetch('/api/founder-event/contribute', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ delta: res.isCorrect ? 3 : 1 }),
      }).catch(() => {});
    } catch {
      setReaction(t('Желі сәл кідірді — жауапты қайта жіберші!', 'Сеть моргнула — отправь ответ ещё раз!'));
    } finally {
      setBusy(false);
      window.setTimeout(() => inputRef.current?.focus(), 120);
    }
  };

  const toggleMic = () => {
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SR) {
      setReaction(t('Браузер микрофонды қолдамайды — жауапты мәтінмен жаз!', 'Браузер не поддерживает голосовой ввод — напиши ответ текстом!'));
      return;
    }
    if (listening) {
      try { recognitionRef.current?.stop(); } catch {}
      setListening(false);
      return;
    }
    stopVoice();
    const rec = new SR();
    rec.lang = language === 'ru' ? 'ru-RU' : 'kk-KZ';
    rec.interimResults = false;
    rec.maxAlternatives = 1;
    rec.onstart = () => setListening(true);
    rec.onresult = (ev: any) => {
      const spoken = String(ev?.results?.[0]?.[0]?.transcript || '').trim();
      if (spoken) {
        setAnswerInput(spoken);
        void submitAnswer(spoken);
      }
    };
    rec.onerror = () => setListening(false);
    rec.onend = () => setListening(false);
    recognitionRef.current = rec;
    try { rec.start(); } catch {}
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const content = String(reader.result || '');
      if (content.trim()) setCustomRaw(content.slice(0, 60_000));
    };
    reader.readAsText(file, 'utf-8');
  };

  /* ── FULL-SCREEN REAL-TIME VOICE CALL STAGE ── */
  if (phase === 'call') {
    const avatarState: AvatarState =
      callStage === 'connecting' ? 'connecting' : callSpeaking ? 'speaking' : callMuted ? 'muted' : 'listening';
    const colors = persona === 'examiner' ? ['#7cb7ff', '#d6e8ff'] : ['#ff5c3a', '#ffd24a'];

    return (
      <div
        ref={callRootRef}
        className={`il-call il-call--${avatarPersona}`}
        style={{ ['--c1' as any]: colors[0], ['--c2' as any]: colors[1] }}
      >
        <div className="il-call__top">
          <span className="il-call__live-pill">
            <span className={`il-call__dot${callStage === 'live' ? ' is-live' : ''}`} />
            {formatMmSs(quota.remainingSec)}
          </span>
          <span className="il-call__meta-pill">
            {callSubjectLabel || selectedSubject.kk} · СТ
          </span>
        </div>

        <div className="il-call__stage">
          <VoiceAvatar persona={avatarPersona} state={avatarState} size="lg" />
          <h2>{personaName}</h2>
          <p className="il-call__state" data-state={avatarState}>
            {callStage === 'connecting'
              ? t('Қоңырауға қосылуда…', 'Соединяю звонок…')
              : callSpeaking
                ? t('Сұрақ қойып жатыр…', 'Говорит…')
                : callMuted
                  ? t('Микрофон өшірулі', 'Микрофон выключен')
                  : callUserActivity === 'speaking'
                    ? t('🎙 Сені естіп тұрмын…', '🎙 Слышу тебя…')
                    : callUserActivity === 'thinking'
                      ? t('⚡ Жауап беруде…', '⚡ Отвечает…')
                      : t('Сені тыңдап тұр — жауап бер!', 'Слушает тебя — отвечай!')}
          </p>
          <VoiceWave active={callStage === 'live' && (callSpeaking || !callMuted)} mode={callSpeaking ? 'bot' : 'mic'} />
        </div>

        <div className="il-call__log" ref={callLogRef} aria-live="polite">
          {callLines.length === 0 && !callInterimMe && callUserActivity !== 'speaking' ? (
            <p className="il-call__empty">
              {callStage === 'connecting'
                ? t('Рекс сұрақтарды дайындап жатыр…', 'Рекс готовит вопросы по теме…')
                : t('Қоңырау басталды — сұрақты тыңда да тікелей дауыспен жауап бер!', 'Звонок начался — слушай вопрос и отвечай прямо голосом!')}
            </p>
          ) : (
            <>
              {callLines.map((l, i) => (
                <div key={i} className={`il-call__line il-call__line--${l.who}`}>
                  <span className="il-call__who">{l.who === 'bot' ? personaName : t('🎙 Сен', '🎙 Ты')}</span>
                  <p className="il-call__msg">{l.text}</p>
                </div>
              ))}
              {(callInterimMe || (!callSpeaking && !callMuted && callUserActivity === 'speaking')) && (
                <div className="il-call__line il-call__line--me il-call__line--live">
                  <span className="il-call__who">{t('🎙 Сен', '🎙 Ты')}</span>
                  <p className="il-call__msg">{callInterimMe || t('Сөйлеп жатырсың…', 'Говоришь…')}</p>
                </div>
              )}
            </>
          )}
        </div>

        <div className="il-call__bar">
          <button
            type="button"
            className={`il-call__btn${callMuted ? ' is-on' : ''}`}
            disabled={callStage !== 'live'}
            onClick={() => {
              const next = !callMuted;
              setCallMuted(next);
              liveCallRef.current?.setMuted(next);
            }}
          >
            <span className="il-call__ico">
              {callMuted ? <MicOff size={24} aria-hidden="true" /> : <Mic size={24} aria-hidden="true" />}
            </span>
            <small>{callMuted ? t('Микрофонды қосу', 'Включить') : t('Дыбыссыз', 'Без звука')}</small>
          </button>

          <button
            type="button"
            className="il-call__btn il-call__btn--end"
            onClick={() => {
              if (liveCallRef.current) {
                liveCallRef.current.stop();
              } else {
                callConnectAbortRef.current?.abort();
                callConnectAbortRef.current = null;
                setPhase('setup');
                setLoadingBase(false);
              }
            }}
          >
            <span className="il-call__ico">
              <PhoneOff size={24} aria-hidden="true" />
            </span>
            <small>{t('Аяқтау', 'Завершить')}</small>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="st-root">
      {/* Top Studio Header + Live VIP Timer */}
      <header className="st-topbar">
        <div className="st-brand">
          <div>
            <span className="st-brand-badge">
              <Phone size={12} aria-hidden="true" />
              {t('ТІКЕЛЕЙ САБАҚ ТАПСЫРУ · РЕКС', 'ЖИВОЙ ЗВОНОК · САБАҚ ТАПСЫРУ')}
            </span>
            <h1>{t('Сабақ тапсыру (СТ) · РЕКС', 'Сдача темы (СТ) · РЕКС')}</h1>
          </div>
        </div>

        <div className="st-topbar-right">
          <div className="st-quota-pill" data-low={quota.remainingSec <= 45 || undefined}>
            {pro ? <Crown size={18} color="#f3c969" /> : <Clock size={18} color="#f3c969" />}
            <span className="st-quota-clock">{formatMmSs(quota.remainingSec)}</span>
            <span className="st-quota-meta">
              <strong>
                {pro
                  ? t('VIP · 5 мин / 5 сағ', 'VIP · 5 мин / 5 ч')
                  : quota.hasBirthdayBonus
                    ? t('FREE + 🎂 БОНУС', 'FREE + 🎂 БОНУС')
                    : t('ТЕСТ-ДРАЙВ · 3 МИН', 'ТЕСТ-ДРАЙВ · 3 МИН')}
              </strong>
              <span>
                {pro
                  ? t('Әр 5 сағат сайын жаңарады', 'Обновляется каждые 5 часов')
                  : t('3 мин тегін → сосын VIP', '3 мин пробные → далее VIP')}
              </span>
            </span>
          </div>

          {phase === 'chat' && (
            <button
              type="button"
              className="st-ghost-btn"
              onClick={() => {
                if (voiceOn) stopVoice();
                setVoiceOn((v) => !v);
              }}
            >
              {voiceOn ? <Volume2 size={15} /> : <VolumeX size={15} />}
              <span>{voiceOn ? t('Дауыс ON', 'Голос ON') : t('Үнсіз', 'Тихо')}</span>
            </button>
          )}
        </div>
      </header>

      {/* LOCKED / PAYWALL STAGE */}
      {phase === 'locked' && (
        <section className="st-paywall" role="alert">
          <VoiceAvatar persona={avatarPersona} state="muted" size="lg" />
          <h2>
            {pro
              ? t('5 минуттық VIP СТ аяқталды — үзіліс!', 'Твои 5 минут VIP СТ закончились — перерыв!')
              : t('Тегін 3 минут аяқталды! ⏱️', 'Бесплатные 3 минуты закончились! ⏱️')}
          </h2>
          <p>
            {pro
              ? t(
                  `Келесі 5 минуттық СТ қоңырауы ${cooldownText} кейін автоматты түрде ашылады. Сол арада конспект пен қателер банкін қайталап ал!`,
                  `Следующие 5 минут звонка СТ откроются автоматически через ${cooldownText}. Пока можно повторить конспекты!`,
                )
              : t(
                  `Тегін 3 минуттық тест-драйв аяқталды. VIP (Pro) қоссаң — әр 5 сағат сайын 5 минуттан Рекспен тікелей қоңырауда сабақ тапсырасың!`,
                  `Бесплатный тест-драйв (3 минуты) закончился. С VIP (Pro) ты получаешь по 5 минут живого звонка СТ каждые 5 часов + все 16 предметов и загрузку своих баз!`,
                )}
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, justifyContent: 'center' }}>
            {!pro && (
              <button type="button" className="st-primary-btn" onClick={() => setActiveTab('subscription')}>
                <Crown size={17} />
                <span>{t('VIP қосу (5 мин / 5 сағат)', 'Подключить VIP (5 мин / 5 часов)')}</span>
              </button>
            )}
            <button type="button" className="st-ghost-btn" onClick={() => setPhase('setup')}>
              <RotateCcw size={15} />
              <span>{t('Басты экранға оралу', 'Вернуться к выбору темы')}</span>
            </button>
          </div>
        </section>
      )}

      {/* SETUP STAGE */}
      {phase === 'setup' && (
        <div className="st-setup-grid">
          <section className="st-card">
            <div style={{ display: 'grid', gap: 10 }}>
              <strong style={{ fontSize: 15.5 }}>
                {t('1. Кураторды таңда:', '1. Выбери модель куратора:')}
              </strong>
              <div className="st-persona-grid">
                <button
                  type="button"
                  className="st-persona-card"
                  data-active={persona === 'rex' || undefined}
                  onClick={() => setPersona('rex')}
                >
                  <span className="st-persona-av">
                    <VoiceAvatar persona="savage" state="idle" size="sm" />
                  </span>
                  <span className="st-persona-copy">
                    <strong>🔥 РЕКС</strong>
                    <small>
                      {t(
                        'Күлкілі әрі өткір куратор: оттап кетсең аямай күледі, дұрыс жауапты миыңа құяды!',
                        'Смешной и дерзкий куратор: если несёшь чушь — смеётся по-казахски и сразу даёт верный ответ!',
                      )}
                    </small>
                  </span>
                </button>

                <button
                  type="button"
                  className="st-persona-card"
                  data-active={persona === 'examiner' || undefined}
                  onClick={() => setPersona('examiner')}
                >
                  <span className="st-persona-av">
                    <VoiceAvatar persona="examiner" state="idle" size="sm" />
                  </span>
                  <span className="st-persona-copy">
                    <strong>🎓 Грант</strong>
                    <small>
                      {t(
                        'Сабырлы емтихан алушы: жұмсақ түзетеді, асықпай түсіндіреді.',
                        'Спокойный экзаменатор: мягко поправляет и объясняет без подколов.',
                      )}
                    </small>
                  </span>
                </button>
              </div>
            </div>

            <div style={{ display: 'grid', gap: 10 }}>
              <strong style={{ fontSize: 15.5 }}>
                {t('2. Қай пәннен сабақ тапсырасың?', '2. По какому предмету или базе сдаёшь СТ?')}
              </strong>
              <div className="st-tabs" role="tablist">
                <button
                  type="button"
                  role="tab"
                  className="st-tab"
                  aria-pressed={sourceTab === 'squad'}
                  onClick={() => setSourceTab('squad')}
                >
                  <BookOpen size={15} />
                  {t('16 пән (ҰБТ SQUAD)', '16 предметов (ҰБТ SQUAD)')}
                </button>
                <button
                  type="button"
                  role="tab"
                  className="st-tab"
                  aria-pressed={sourceTab === 'upload'}
                  onClick={() => setSourceTab('upload')}
                >
                  <Upload size={15} />
                  {t('Өз базам (Басқа курс)', 'Своя база (другой курс)')}
                </button>
                <button
                  type="button"
                  role="tab"
                  className="st-tab"
                  aria-pressed={sourceTab === 'topic'}
                  onClick={() => setSourceTab('topic')}
                >
                  <Sparkles size={15} />
                  {t('Кез келген тақырып', 'Любая тема')}
                </button>
              </div>
            </div>

            {sourceTab === 'squad' && (
              <div className="st-subject-grid">
                {SUBJECTS.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    className="st-subj-btn"
                    data-active={subjectId === s.id || undefined}
                    onClick={() => setSubjectId(s.id)}
                  >
                    <span className="st-subj-emoji" aria-hidden="true">{s.emoji}</span>
                    <span>
                      <strong>{language === 'ru' ? s.ru : s.kk}</strong>
                      <small>{s.gradeSpan || '5–11'} · {s.textbookLessonCount ? `${s.textbookLessonCount} §` : 'ҰБТ'}</small>
                    </span>
                  </button>
                ))}
              </div>
            )}

            {sourceTab === 'upload' && (
              <div style={{ display: 'grid', gap: 10 }}>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center', justifyContent: 'space-between' }}>
                  <span style={{ fontSize: 12.5, color: 'rgba(248,244,235,0.75)' }}>
                    {t(
                      'Басқа курстың конспектін не сұрақ-жауабын қой немесе .txt/.md/.csv/.json файл жүкте:',
                      'Вставь конспект/вопросы с любого курса или загрузи .txt/.md/.csv/.json файл:',
                    )}
                  </span>
                  <label className="st-ghost-btn" style={{ cursor: 'pointer' }}>
                    <Upload size={14} />
                    <span>{t('Файл таңдау', 'Загрузить файл')}</span>
                    <input
                      type="file"
                      accept=".txt,.md,.csv,.tsv,.json"
                      style={{ display: 'none' }}
                      onChange={handleFileUpload}
                    />
                  </label>
                </div>
                <textarea
                  className="st-textarea"
                  rows={5}
                  value={customRaw}
                  onChange={(e) => setCustomRaw(e.target.value)}
                  placeholder="Сұрақ — Дұрыс жауап (әр жолға бір факт)..."
                />
                <div style={{ fontSize: 12, color: '#5ef2c6', fontWeight: 700 }}>
                  ✅ {t(`Базадан табылды: ${parsedCustomFacts.length} сұрақ-факт`, `Распознано из базы: ${parsedCustomFacts.length} вопросов-фактов`)}
                </div>
              </div>
            )}

            {sourceTab === 'topic' && (
              <div style={{ display: 'grid', gap: 8 }}>
                <label style={{ fontSize: 13, color: 'rgba(248,244,235,0.78)' }}>
                  {t('Қай тақырып бойынша Рекс сұрасын?', 'По какой теме Рекс будет тебя принимать?')}
                </label>
                <input
                  type="text"
                  className="st-input"
                  value={freeTopic}
                  onChange={(e) => setFreeTopic(e.target.value)}
                  placeholder="Мысалы: Қазақ хандығы, Тригонометрия, Фотосинтез..."
                />
              </div>
            )}

            {callError && (
              <div className="st-error-note" role="alert">
                {callError}
              </div>
            )}

            <div className="st-launch-row">
              <button
                type="button"
                className="st-primary-btn st-call-cta"
                disabled={loadingBase || (sourceTab === 'upload' && parsedCustomFacts.length === 0)}
                onClick={() => void startRealVoiceCall()}
              >
                <Phone size={18} />
                <span>
                  {loadingBase
                    ? t('Қосылуда…', 'Подключаюсь…')
                    : quota.remainingSec <= 10
                      ? t('Уақыт бітті · VIP көру', 'Лимит вышел · Открыть VIP')
                      : t(`📞 ҚОҢЫРАУ ШАЛУ · ${personaName}`, `📞 ПОЗВОНИТЬ · ${personaName}`)}
                </span>
              </button>

              <button
                type="button"
                className="st-ghost-btn"
                disabled={loadingBase || (sourceTab === 'upload' && parsedCustomFacts.length === 0)}
                onClick={() => void startChatSession()}
              >
                <MessageSquare size={16} />
                <span>{t('Жазбаша / Микрофонмен', 'Письменно / Микрофон')}</span>
              </button>
            </div>
          </section>

          {/* Right: Animated Rex Model Showcase */}
          <aside className="st-rex-preview" data-persona={persona}>
            <div className="st-rex-preview-stage">
              <VoiceAvatar persona={avatarPersona} state="idle" size="lg" />
              <h2>{personaName}</h2>
              <p>
                {persona === 'rex'
                  ? t(
                      'Нағыз сабақ тапсыру қоңырауы! Тікелей дауыспен сөйлес — қателессең күліп түзетеді, дұрыс айтсаң қолдайды.',
                      'Реальный звонок для Сабақ тапсыру! Говоришь прямо голосом — как с живым куратором.',
                    )
                  : t(
                      'Сабырлы емтихан алушы. Сұрақтарды қазақша қойып, біліміңді жүйелі тексереді.',
                      'Спокойный экзаменатор. Задаёт вопросы на казахском и системно проверяет знания.',
                    )}
              </p>
              <div className="st-rex-chips">
                <span>🎙️ {t('Тікелей дауыс', 'Живой звонок')}</span>
                <span>📚 {t('16 пән · 5–11', '16 предметов')}</span>
                <span>⏱️ {pro ? '5 мин / 5ч' : '3 мин FREE'}</span>
              </div>
            </div>
          </aside>
        </div>
      )}

      {/* CHAT / TURN-BY-TURN EXAM STAGE */}
      {phase === 'chat' && currentQ && (
        <div className="st-live-stage">
          <aside className="st-rex-preview st-rex-preview--live" data-persona={persona}>
            <div className="st-rex-preview-stage">
              <VoiceAvatar
                persona={avatarPersona}
                state={speaking ? 'speaking' : listening ? 'listening' : 'idle'}
                size="lg"
              />
              <h2>{personaName}</h2>
              <p style={{ margin: 0, fontSize: 13 }}>
                {speaking
                  ? t('Сөйлеп тұр…', 'Говорит…')
                  : listening
                    ? t('Сені тыңдап тұр…', 'Слушает тебя…')
                    : t('Жауабыңды күтіп тұр', 'Ждёт твой ответ')}
              </p>
              <div style={{ display: 'flex', gap: 14, fontSize: 13, fontWeight: 800, marginTop: 4 }}>
                <span style={{ color: '#5ef2c6' }}>✅ {correctCount}/{answeredCount}</span>
                <span style={{ color: '#f3c969' }}>🔥 {streak}</span>
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, justifyContent: 'center', marginTop: 6 }}>
                <button
                  type="button"
                  className="st-ghost-btn"
                  style={{ padding: '7px 12px', fontSize: 12 }}
                  onClick={() => {
                    stopVoice();
                    void startRealVoiceCall();
                  }}
                >
                  <Phone size={13} />
                  <span>{t('Қоңырауға өту', 'В звонок')}</span>
                </button>
                <button
                  type="button"
                  className="st-ghost-btn"
                  style={{ padding: '7px 12px', fontSize: 12 }}
                  onClick={() => {
                    stopVoice();
                    setPhase('setup');
                  }}
                >
                  {t('Аяқтау', 'Стоп')}
                </button>
              </div>
            </div>
          </aside>

          <div className="st-card">
            {reaction && (
              <div className="st-speech-bubble" data-mood={mood}>
                <div style={{ fontSize: 11, fontWeight: 900, letterSpacing: '0.08em', textTransform: 'uppercase', color: '#f3c969', marginBottom: 5 }}>
                  🎙️ {personaName}
                </div>
                <div>{reaction}</div>
                {lastCorrectFact && mood === 'roast' && (
                  <div style={{ marginTop: 10, padding: '8px 12px', borderRadius: 12, background: 'rgba(94, 242, 198, 0.12)', border: '1px solid rgba(94, 242, 198, 0.35)', fontSize: 13, color: '#bdfae6' }}>
                    📌 <strong>{t('Дұрыс жауап:', 'Правильный ответ:')}</strong> {lastCorrectFact}
                  </div>
                )}
              </div>
            )}

            <div className="st-question-box">
              <div className="st-question-kicker">
                {t('СҰРАҚ', 'ВОПРОС')} · #{answeredCount + 1} · {callSubjectLabel || selectedSubject.kk}
              </div>
              <p className="st-question-text">{currentQ.q}</p>
              {showHint && (
                <div style={{ fontSize: 13, color: '#ffe074', marginTop: 4 }}>
                  💡 {t('Көмек:', 'Подсказка:')} {currentQ.hint}
                </div>
              )}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                void submitAnswer();
              }}
              style={{ display: 'grid', gap: 10 }}
            >
              <div style={{ display: 'flex', gap: 8 }}>
                <input
                  ref={inputRef}
                  type="text"
                  className="st-input"
                  value={answerInput}
                  onChange={(e) => setAnswerInput(e.target.value)}
                  disabled={busy}
                  placeholder={t('Жауабыңды жаз немесе микрофонды бас…', 'Напиши ответ или нажми микрофон…')}
                />
                <button
                  type="button"
                  className="st-ghost-btn"
                  onClick={toggleMic}
                  style={listening ? { borderColor: '#ff5c5c', color: '#ff8a8a' } : undefined}
                  title={t('Дауыспен жауап беру', 'Ответить голосом')}
                >
                  {listening ? <MicOff size={18} /> : <Mic size={18} />}
                </button>
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 9, justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  <button type="button" className="st-ghost-btn" onClick={() => setShowHint((v) => !v)}>
                    <HelpCircle size={14} />
                    <span>{t('Көмек', 'Подсказка')}</span>
                  </button>
                  <button
                    type="button"
                    className="st-ghost-btn"
                    disabled={busy}
                    onClick={() => void submitAnswer('білмеймін')}
                  >
                    🏳️ {t('Білмеймін', 'Не знаю')}
                  </button>
                </div>

                <button type="submit" className="st-primary-btn" disabled={busy || !answerInput.trim()}>
                  <Send size={15} />
                  <span>{busy ? t('Тексеруде…', 'Проверяю…') : t('Жауап беру', 'Ответить')}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
