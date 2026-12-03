// СТ КУРАТОР (Бек-Ағай) — Живая сдача темы (Сабақ Тапсыру) по 16 предметам ҰБТ SQUAD,
// загруженной базе из других курсов или любой теме.
// Вопросы — на казахском; реакции и TikTok-прожар — на живом КАЗ+РУС миксе + мемы + голос + строгий VIP-таймер!
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  Clock,
  Crown,
  Flame,
  HelpCircle,
  Mic,
  MicOff,
  RotateCcw,
  Send,
  Smartphone,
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
import { memeReaction } from '../memes/memeBus';
import type { MemeImage } from '../memes/types';
import { StMascot3D, type MascotMood } from './StMascot3D';
import {
  consumeStSecond,
  formatCooldown,
  formatMmSs,
  readStQuota,
  type StQuotaStatus,
} from './stQuota';
import { parseUploadedBase, pickCuratorMeme, playStSfx, type StFactItem } from './stRoastBank';
import './stCurator.css';

type SourceTab = 'squad' | 'upload' | 'topic';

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
  memeTop: string;
  memeBottom: string;
  nextQuestion: TurnQuestion;
  provider: 'gemini' | 'local';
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

  // Source selection state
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
  const [spiceMode, setSpiceMode] = useState<'roast' | 'friendly'>('roast');
  const [voiceOn, setVoiceOn] = useState(true);
  const [tiktokFrame, setTiktokFrame] = useState(false);

  // Quota timer state (VIP: 5 min / 5h; Free: 3 min / week + optional +2 min Bday boost)
  const [quota, setQuota] = useState<StQuotaStatus>(() => readStQuota(uid, pro));

  // Session state
  const [phase, setPhase] = useState<'setup' | 'live' | 'locked'>('setup');
  const [loadingBase, setLoadingBase] = useState(false);
  const [factsPool, setFactsPool] = useState<StFactItem[]>([]);
  const [currentQ, setCurrentQ] = useState<TurnQuestion | null>(null);
  const [mood, setMood] = useState<MascotMood>('idle');
  const [reaction, setReaction] = useState<string>('');
  const [lastCorrectFact, setLastCorrectFact] = useState<string>('');
  const [meme, setMeme] = useState<{ img: MemeImage | null; top: string; bottom: string } | null>(null);
  const [streak, setStreak] = useState(0);
  const [answeredCount, setAnsweredCount] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [history, setHistory] = useState<Array<{ q: string; a: string }>>([]);
  const [answerInput, setAnswerInput] = useState('');
  const [showHint, setShowHint] = useState(false);
  const [busy, setBusy] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [listening, setListening] = useState(false);
  const [cooldownText, setCooldownText] = useState(() => formatCooldown(readStQuota(uid, pro).msUntilReset));

  const recognitionRef = useRef<any>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioUrlRef = useRef<string | null>(null);
  const speechTokenRef = useRef(0);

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

  // Live 1-second quota countdown while session is active
  useEffect(() => {
    if (phase !== 'live') return;
    const id = window.setInterval(() => {
      const next = consumeStSecond(uid, pro, 1);
      setQuota(next);
      setCooldownText(formatCooldown(next.msUntilReset));
      if (next.remainingSec <= 0) {
        setPhase('locked');
        setMood('paywall');
        playStSfx('paywall');
        try { window.speechSynthesis?.cancel(); } catch {}
      }
    }, 1000);
    return () => window.clearInterval(id);
  }, [phase, uid, pro]);

  // Live cooldown ticker while locked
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

  // Stop speech when leaving tab
  useEffect(() => {
    return () => {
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

      // Primary: Natural Gemini / Neural Human Voice from /api/st-curator/tts
      void (async () => {
        try {
          const r = await fetch('/api/st-curator/tts', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ text: clean, style: 'ali' }),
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
          // Offline last-resort fallback only if network audio unavailable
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
    [voiceOn, stopVoice],
  );

  const callTurnApi = useCallback(
    async (payload: Record<string, unknown>): Promise<TurnResult> => {
      const res = await fetch('/api/st-curator/turn', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return (await res.json()) as TurnResult;
    },
    [],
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
      return {
        subjectName: topic,
        topicTitle: topic,
        facts: [],
      };
    }

    // Load real 5-11 textbook factBank + exam questions for chosen ҰБТ SQUAD subject!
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

    // Shuffle and sample up to 36 crisp facts for fast API payload
    const shuffled = [...collected].sort(() => Math.random() - 0.5).slice(0, 36);
    return {
      subjectName: selectedSubject.kk,
      topicTitle: selectedSubject.gradeSpan || '5–11 сынып',
      facts: shuffled,
    };
  }, [sourceTab, parsedCustomFacts, freeTopic, selectedSubject, t]);

  const startSession = async () => {
    const curQuota = readStQuota(uid, pro);
    setQuota(curQuota);
    if (curQuota.remainingSec <= 0) {
      setPhase('locked');
      setMood('paywall');
      playStSfx('paywall');
      return;
    }

    setLoadingBase(true);
    setMood('thinking');
    try {
      const loaded = await loadSelectedFacts();
      setFactsPool(loaded.facts);
      setStreak(0);
      setAnsweredCount(0);
      setCorrectCount(0);
      setHistory([]);
      setLastCorrectFact('');
      setShowHint(false);

      const first = await callTurnApi({
        subjectName: loaded.subjectName,
        topicTitle: loaded.topicTitle,
        mode: spiceMode,
        streak: 0,
        customFacts: loaded.facts,
        history: [],
      });

      setCurrentQ(first.nextQuestion);
      setReaction(first.reaction);
      setMood('idle');
      setMeme({
        img: pickCuratorMeme('idle'),
        top: first.memeTop,
        bottom: first.memeBottom,
      });
      setPhase('live');
      speakLine(`${first.reaction} ${first.nextQuestion.q}`);
      window.setTimeout(() => inputRef.current?.focus(), 180);
    } catch {
      setReaction(t('Байланыс үзілді — қайта бастап көр!', 'Не удалось запустить — попробуй ещё раз!'));
    } finally {
      setLoadingBase(false);
    }
  };

  const submitAnswer = async (overrideAnswer?: string) => {
    if (!currentQ || busy || phase !== 'live') return;
    const raw = (overrideAnswer ?? answerInput).trim();
    if (!raw) return;

    setBusy(true);
    setMood('thinking');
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
      const res = await callTurnApi({
        subjectName,
        topicTitle: sourceTab === 'squad' ? selectedSubject.gradeSpan || '' : '',
        mode: spiceMode,
        streak,
        currentQuestion: { q: currentQ.q, expectedAnswer: currentQ.expectedAnswer },
        userAnswer: raw,
        customFacts: factsPool,
        history: nextHistory,
      });

      const nextStreak = res.isCorrect ? streak + 1 : 0;
      setHistory(nextHistory);
      setAnsweredCount((c) => c + 1);
      if (res.isCorrect) {
        setCorrectCount((c) => c + 1);
        addXpNotification(15, 'СТ Куратор · Дұрыс жауап!');
      }
      setStreak(nextStreak);
      setMood(res.mood);
      setReaction(res.reaction);
      setLastCorrectFact(res.correctFact || currentQ.expectedAnswer);
      setCurrentQ(res.nextQuestion);
      setMeme({
        img: pickCuratorMeme(res.mood),
        top: res.memeTop,
        bottom: res.memeBottom,
      });

      playStSfx(res.mood === 'idle' ? 'hyped' : res.mood);
      memeReaction(res.isCorrect ? 'right' : 'wrong', 'toast');
      speakLine(`${res.reaction} Келесі сұрақ: ${res.nextQuestion.q}`);

      // Contribute to platform Birthday Raid counter quietly
      void fetch('/api/founder-event/contribute', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ delta: res.isCorrect ? 3 : 1 }),
      }).catch(() => {});
    } catch {
      setMood('idle');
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
    const rec = new SR();
    rec.lang = 'kk-KZ';
    rec.interimResults = false;
    rec.maxAlternatives = 1;
    rec.onstart = () => {
      setListening(true);
      setMood('listening');
    };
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

  return (
    <div className="st-root">
      {/* Top Studio Header + Strict Live VIP Timer */}
      <header className="st-topbar">
        <div className="st-brand">
          <div>
            <span className="st-brand-badge">
              <Flame size={12} aria-hidden="true" />
              {t('ТІРІ СТ КУРАТОР · КУРАТОР АЛИ', 'ЖИВОЙ СТ КУРАТОР · КУРАТОР АЛИ')}
            </span>
            <h1>{t('Сабақ Тапсыру (СТ) · Прожарка & Мемы', 'Сдача Темы (СТ) · Прожарка & Мемы')}</h1>
          </div>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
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
                  : t('Аптасына 3 мин → сосын VIP', '3 мин пробные → далее VIP')}
              </span>
            </span>
          </div>

          <button
            type="button"
            className="st-ghost-btn"
            onClick={() => setVoiceOn((v) => !v)}
            title={t('Дауысты қосу/өшіру', 'Вкл/выкл голос')}
          >
            {voiceOn ? <Volume2 size={15} /> : <VolumeX size={15} />}
            <span>{voiceOn ? t('Дауыс ON', 'Голос ON') : t('Үнсіз', 'Тихо')}</span>
          </button>

          {phase === 'live' && (
            <button
              type="button"
              className="st-ghost-btn"
              onClick={() => setTiktokFrame((v) => !v)}
              style={tiktokFrame ? { borderColor: '#f3c969', color: '#f3c969' } : undefined}
            >
              <Smartphone size={15} />
              <span>TikTok 9:16</span>
            </button>
          )}
        </div>
      </header>

      {/* LOCKED / PAYWALL STAGE */}
      {phase === 'locked' && (
        <section className="st-paywall" role="alert">
          <StMascot3D mood="paywall" streak={streak} />
          <h2>
            {pro
              ? t('5 минуттық VIP СТ аяқталды — үзіліс!', 'Твои 5 минут VIP СТ закончились — перерыв!')
              : t('Тегін 3 минут бітті, родной! ⏱️', 'Бесплатные 3 минуты бітті, родной! ⏱️')}
          </h2>
          <p>
            {pro
              ? t(
                  `Красавчик! Келесі 5 минуттық СТ сессиясы ${cooldownText} кейін автоматты түрде ашылады. Сол арада конспект пен қателер банкін қайталап ал!`,
                  `Красавчик! Следующие 5 минут СТ откроются автоматически через ${cooldownText}. Пока можешь повторить конспекты и Банк ошибок!`,
                )
              : t(
                  `Али уақытты санайды! Тегін тест-драйв (3 минут) аяқталды. VIP (Pro) қоссаң — әр 5 сағат сайын 5 минуттан шексіз СТ тапсырып, кез келген курстың базасын жүктей аласың!`,
                  `Али следит за таймером! Бесплатный тест-драйв (3 минуты) закончился. С VIP (Pro) ты получаешь по 5 минут СТ каждые 5 часов + загрузку баз с любых курсов и все 16 предметов!`,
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
              <span>{t('Басты экранға оралу', 'Вернуться к выбору базы')}</span>
            </button>
          </div>
        </section>
      )}

      {/* SETUP STAGE */}
      {phase === 'setup' && (
        <div className="st-setup-grid">
          <section className="st-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
              <strong style={{ fontSize: 16 }}>
                {t('1. Қай базадан СТ тапсырасың?', '1. По какой базе сдаёшь СТ?')}
              </strong>
              <div className="st-tabs" role="group" aria-label="Режим юмора">
                <button
                  type="button"
                  className="st-tab"
                  aria-pressed={spiceMode === 'roast'}
                  onClick={() => setSpiceMode('roast')}
                >
                  🌶️ {t('TikTok Прожарка', 'TikTok Прожарка')}
                </button>
                <button
                  type="button"
                  className="st-tab"
                  aria-pressed={spiceMode === 'friendly'}
                  onClick={() => setSpiceMode('friendly')}
                >
                  😎 {t('Жұмсақ подкол', 'Дружеский')}
                </button>
              </div>
            </div>

            <div className="st-tabs" role="tablist">
              <button
                type="button"
                role="tab"
                className="st-tab"
                aria-pressed={sourceTab === 'squad'}
                onClick={() => setSourceTab('squad')}
              >
                <BookOpen size={15} />
                {t('ҰБТ SQUAD Базасы (16 пән)', 'База ҰБТ SQUAD (16 предметов)')}
              </button>
              <button
                type="button"
                role="tab"
                className="st-tab"
                aria-pressed={sourceTab === 'upload'}
                onClick={() => setSourceTab('upload')}
              >
                <Upload size={15} />
                {t('Өз базамды жүктеу (Басқа курс)', 'Загрузить базу другого курса')}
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
                  rows={6}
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
              <div style={{ display: 'grid', gap: 10 }}>
                <label style={{ fontSize: 13, color: 'rgba(248,244,235,0.78)' }}>
                  {t('Қай тақырып бойынша Куратор Али сұрасын?', 'По какой теме Куратор Али будет тебя гонять?')}
                </label>
                <input
                  type="text"
                  className="st-input"
                  value={freeTopic}
                  onChange={(e) => setFreeTopic(e.target.value)}
                  placeholder="Мысалы: Қазақ хандығы, Тригонометрия, Фотосинтез, IELTS Speaking..."
                />
              </div>
            )}

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center', justifyContent: 'space-between', paddingTop: 4 }}>
              <div style={{ fontSize: 12, color: 'rgba(248,244,235,0.68)' }}>
                {t(
                  'Сұрақ — қазақша · Реакция мен прожарка — тірі КАЗ+РУС · Мемдер қосулы!',
                  'Вопросы — на казахском · Реакции и прожар — живой КАЗ+РУС · Мемы включены!',
                )}
              </div>
              <button
                type="button"
                className="st-primary-btn"
                disabled={loadingBase || (sourceTab === 'upload' && parsedCustomFacts.length === 0)}
                onClick={() => void startSession()}
              >
                <Flame size={17} />
                <span>
                  {loadingBase
                    ? t('Базаны жүктеуде…', 'Загружаю базу…')
                    : quota.remainingSec <= 0
                      ? t('Уақыт бітті · VIP көру', 'Лимит вышел · Открыть VIP')
                      : t('СТ ТАПСЫРУДЫ БАСТАУ 🔥', 'НАЧАТЬ СДАЧУ СТ 🔥')}
                </span>
              </button>
            </div>
          </section>

          {/* Right: 3D Mascot Preview + VIP Rules Card */}
          <aside style={{ display: 'grid', gap: 14 }}>
            <StMascot3D mood="idle" streak={0} />
            <div className="st-card" style={{ padding: 16, gap: 10 }}>
              <strong style={{ color: '#f3c969', fontSize: 13.5 }}>
                🎭 {t('Куратор Алидің ережесі:', 'Правила Куратора Али:')}
              </strong>
              <ul style={{ margin: 0, paddingLeft: 18, display: 'grid', gap: 6, fontSize: 12.5, color: 'rgba(248,244,235,0.82)', lineHeight: 1.45 }}>
                <li>{t('Қателессең — TikTok-тағыдай күлкілі КАЗ+РУС прожарка + мем шығады!', 'Ошибся — лови смешную КАЗ+РУС прожарку и мем прямо на экран!')}</li>
                <li>{t('3 рет қатарынан дұрыс жауап берсең — «Сен точно без ChatGPT?!» тексерісі 👀', 'Ответил 3+ подряд — режим детектива: «Ты точно без ChatGPT?!» 👀')}</li>
                <li>{t('VIP (Pro): әр 5 сағат сайын 5 минут · Тегін: 3 минут тест-драйв.', 'VIP (Pro): 5 минут каждые 5 часов · Free: 3 минуты тест-драйв.')}</li>
              </ul>
            </div>
          </aside>
        </div>
      )}

      {/* LIVE EXAM STAGE */}
      {phase === 'live' && currentQ && (
        <div className="st-live-stage" data-tiktok={tiktokFrame || undefined}>
          {/* Left Column: 3D Mascot + Meme Card */}
          <div style={{ display: 'grid', gap: 14 }}>
            <StMascot3D mood={mood} speaking={speaking} streak={streak} />

            {meme?.img && (
              <div className="st-meme-card">
                <img src={meme.img.src} alt={meme.img.alt} />
                <div className="st-meme-cap st-meme-cap--top">{meme.top}</div>
                <div className="st-meme-cap st-meme-cap--bot">{meme.bottom}</div>
              </div>
            )}

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 12.5, color: 'rgba(248,244,235,0.75)', padding: '0 4px' }}>
              <span>
                ✅ {t('Дұрыс:', 'Верно:')} <strong style={{ color: '#5ef2c6' }}>{correctCount}/{answeredCount}</strong>
              </span>
              <span>
                🔥 {t('Серия:', 'Серия:')} <strong style={{ color: '#f3c969' }}>{streak}</strong>
              </span>
              <button
                type="button"
                className="st-ghost-btn"
                style={{ padding: '6px 10px', fontSize: 11.5 }}
                onClick={() => {
                  try { window.speechSynthesis?.cancel(); } catch {}
                  setPhase('setup');
                }}
              >
                {t('Аяқтау', 'Стоп')}
              </button>
            </div>
          </div>

          {/* Right Column: Live Reaction Bubble + Kazakh Question + Voice/Text Answer */}
          <div className="st-card">
            {reaction && (
              <div className="st-speech-bubble" data-mood={mood}>
                <div style={{ fontSize: 11, fontWeight: 900, letterSpacing: '0.08em', textTransform: 'uppercase', color: '#f3c969', marginBottom: 5 }}>
                  🎙️ Куратор Али {mood === 'roast' ? '· ПРОЖАРКА 🔥' : mood === 'suspicious' ? '· ПОДОЗРЕВАЕТ 🕵️‍♂️' : mood === 'hyped' ? '· ОДОБРЯЕТ 👑' : ''}
                </div>
                <div>{reaction}</div>
                {lastCorrectFact && mood === 'roast' && (
                  <div style={{ marginTop: 10, padding: '8px 12px', borderRadius: 12, background: 'rgba(94, 242, 198, 0.12)', border: '1px solid rgba(94, 242, 198, 0.35)', fontSize: 13, color: '#bdfae6' }}>
                    📌 <strong>{t('Нақты дұрыс жауап:', 'Точный правильный ответ:')}</strong> {lastCorrectFact}
                  </div>
                )}
              </div>
            )}

            <div className="st-question-box">
              <div className="st-question-kicker">
                {t('СТ СҰРАҒЫ (ҚАЗАҚША)', 'ВОПРОС СТ (НА КАЗАХСКОМ)')} · #{answeredCount + 1}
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
                  placeholder={t('Жауабыңды жаз немесе микрофонмен айт…', 'Напиши ответ или продиктуй голосом…')}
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
                    <span>{t('Көмек алу', 'Подсказка')}</span>
                  </button>
                  <button
                    type="button"
                    className="st-ghost-btn"
                    disabled={busy}
                    onClick={() => void submitAnswer('білмеймін')}
                  >
                    🏳️ {t('Білмеймін (жауабын айт)', 'Не знаю (прожарь и скажи)')}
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
