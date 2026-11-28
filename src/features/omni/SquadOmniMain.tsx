import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Camera,
  Crown,
  ImagePlus,
  Mic,
  MicOff,
  Send,
  Smartphone,
  Sparkles,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useShellLanguage } from '../../components/shell/navigation';
import { apiFetch } from '../../lib/apiFetch';
import { ProGate, usePro } from '../unt/gate';
import { OmniCameraModal, compressImageToBase64 } from './OmniCameraModal';
import { OmniHoloBoard } from './OmniHoloBoard';
import { OmniWaveCanvas } from './OmniWaveCanvas';
import {
  OMNI_DESTINATIONS,
  buildInstantNavReply,
  detectNavigationIntent,
  setCopilotTrail,
} from './omniActions';
import { OMNI_SHOWCASES, type OmniShowcase } from './showcases';
import type { OmniMessage, OmniPersona, OmniReplyPayload, OmniWaveState } from './types';
import './omni.css';

interface PendingWarp {
  tab: string;
  label: string;
  secondsLeft: number;
}

export const SquadOmniMain: React.FC = () => {
  const {
    currentUser,
    isAuthenticated,
    mistakes,
    questions,
    addXpNotification,
    setActiveTab,
  } = useApp();
  const [language] = useShellLanguage();
  const tr = (kk: string, ru: string) => (language === 'ru' ? ru : kk);
  const { pro } = usePro();

  const [persona, setPersona] = useState<OmniPersona>('astra');
  const [autopilot, setAutopilot] = useState(true);
  const [voiceOn, setVoiceOn] = useState(false);
  const [waveState, setWaveState] = useState<OmniWaveState>('idle');

  const [messages, setMessages] = useState<OmniMessage[]>([]);
  const [draft, setDraft] = useState('');
  const [attachedImg, setAttachedImg] = useState<{ base64: string; previewUrl: string; mime: string } | null>(null);
  const [cameraOpen, setCameraOpen] = useState(false);
  const [listening, setListening] = useState(false);
  const [sending, setSending] = useState(false);
  const [quotaInfo, setQuotaInfo] = useState<{ used: number; remaining: number; limit: number } | null>(null);
  const [proGateReason, setProGateReason] = useState<string | null>(null);
  const [pendingWarp, setPendingWarp] = useState<PendingWarp | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const streamEndRef = useRef<HTMLDivElement | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const recognitionRef = useRef<any>(null);

  // Recent unresolved mistake from MistakeBank so Omni remembers student's actual weak spot
  const latestMistake = useMemo(() => {
    const unresolved = mistakes.filter((m) => !m.reviewed);
    if (!unresolved.length) return null;
    const latest = unresolved[unresolved.length - 1];
    const q = questions.find((item) => item.id === latest.questionId);
    const text = latest.questionText || q?.question || q?.questionText || '';
    return text ? { record: latest, text } : null;
  }, [mistakes, questions]);

  // Load quota on mount for authenticated learners
  useEffect(() => {
    if (!isAuthenticated) {
      setQuotaInfo({ used: 0, remaining: 3, limit: 3 });
      return;
    }
    apiFetch('/api/ai/omni/quota')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d) {
          const limit = d.plan === 'pro' ? d.proLimit : d.freeLimit;
          setQuotaInfo({ used: d.used ?? 0, remaining: d.remaining ?? limit, limit });
        }
      })
      .catch(() => {});
  }, [isAuthenticated, pro]);

  useEffect(() => {
    streamEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages.length, pendingWarp]);

  useEffect(() => {
    return () => {
      audioRef.current?.pause();
      try {
        recognitionRef.current?.stop();
      } catch {}
    };
  }, []);

  // Warp countdown timer when Omni takes phone screen autopilot
  useEffect(() => {
    if (!pendingWarp) return;
    if (pendingWarp.secondsLeft <= 0) {
      const target = OMNI_DESTINATIONS[pendingWarp.tab];
      if (target) setCopilotTrail(target);
      const tabToOpen = pendingWarp.tab;
      setPendingWarp(null);
      setWaveState('idle');
      setActiveTab(tabToOpen);
      return;
    }
    const timer = window.setTimeout(() => {
      setPendingWarp((cur) => (cur ? { ...cur, secondsLeft: cur.secondsLeft - 1 } : null));
    }, 900);
    return () => window.clearTimeout(timer);
  }, [pendingWarp, setActiveTab]);

  const speakShortReply = useCallback(
    async (text: string) => {
      if (!voiceOn || !text.trim()) return;
      const snippet = text.slice(0, 260);
      setWaveState('speaking');

      const fallbackBrowserTts = () => {
        if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
          try {
            window.speechSynthesis.cancel();
            const utter = new SpeechSynthesisUtterance(snippet);
            utter.lang = language === 'kk' ? 'kk-KZ' : 'ru-RU';
            utter.onend = () => setWaveState('idle');
            utter.onerror = () => setWaveState('idle');
            window.speechSynthesis.speak(utter);
            return;
          } catch {}
        }
        setWaveState('idle');
      };

      if (!isAuthenticated) {
        fallbackBrowserTts();
        return;
      }

      try {
        const resp = await apiFetch('/api/ai/omni/tts', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text: snippet, language, persona }),
        });
        if (!resp.ok) {
          fallbackBrowserTts();
          return;
        }
        const blob = await resp.blob();
        const url = URL.createObjectURL(blob);
        audioRef.current?.pause();
        const audio = new Audio(url);
        audioRef.current = audio;
        audio.onended = () => {
          URL.revokeObjectURL(url);
          setWaveState('idle');
        };
        audio.onerror = () => {
          URL.revokeObjectURL(url);
          fallbackBrowserTts();
        };
        await audio.play();
      } catch {
        fallbackBrowserTts();
      }
    },
    [voiceOn, language, persona, isAuthenticated],
  );

  const scheduleNavigationIfNeeded = useCallback(
    (tabId: string | null | undefined) => {
      if (!tabId || !OMNI_DESTINATIONS[tabId]) return;
      const dest = OMNI_DESTINATIONS[tabId];
      if (!autopilot) return;
      setWaveState('navigating');
      setPendingWarp({
        tab: dest.tab,
        label: language === 'ru' ? dest.labelRu : dest.labelKk,
        secondsLeft: 2,
      });
    },
    [autopilot, language],
  );

  const executeWarpNow = (tabId: string) => {
    const target = OMNI_DESTINATIONS[tabId];
    if (target) setCopilotTrail(target);
    setPendingWarp(null);
    setWaveState('idle');
    setActiveTab(tabId);
  };

  const handleRunShowcase = (sc: OmniShowcase) => {
    const uMsg: OmniMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: sc.userPrompt[language],
      ts: Date.now(),
      isDemo: true,
    };
    const payload = sc.response[language];
    const oMsg: OmniMessage = {
      id: `o-${Date.now() + 1}`,
      role: 'omni',
      text: payload.reply,
      persona,
      payload,
      ts: Date.now() + 1,
      isDemo: true,
    };
    setMessages((prev) => [...prev, uMsg, oMsg]);
    if (payload.navigateTo) scheduleNavigationIfNeeded(payload.navigateTo);
    else void speakShortReply(payload.spokenShort || payload.reply);
  };

  const sendMessage = async (overrideText?: string) => {
    const text = (overrideText ?? draft).trim();
    if (!text && !attachedImg) return;
    if (sending) return;

    const userMsg: OmniMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: text || tr('Есептің фотосын жібердім', 'Отправил фото задания'),
      imagePreview: attachedImg?.previewUrl,
      ts: Date.now(),
    };
    setMessages((prev) => [...prev, userMsg]);
    if (!overrideText) setDraft('');
    const currentImg = attachedImg;
    setAttachedImg(null);

    // 1. Instant Zero-Token Screen Autopilot routing for clear navigation commands (without photo)
    if (!currentImg && text) {
      const navMatch = detectNavigationIntent(text);
      if (navMatch) {
        const navPayload = buildInstantNavReply(navMatch.target, language, currentUser?.name);
        const omniMsg: OmniMessage = {
          id: `o-${Date.now() + 1}`,
          role: 'omni',
          text: navPayload.reply,
          persona,
          payload: navPayload,
          ts: Date.now() + 1,
        };
        setMessages((prev) => [...prev, omniMsg]);
        scheduleNavigationIfNeeded(navPayload.navigateTo);
        void speakShortReply(navPayload.spokenShort || navPayload.reply);
        return;
      }
    }

    if (!isAuthenticated) {
      setMessages((prev) => [
        ...prev,
        {
          id: `o-${Date.now() + 1}`,
          role: 'omni',
          text: tr(
            'Тірі ЖИ-талдау және фото-сканер үшін жүйеге кір, ал төмендегі галактикалық демо-мысалдар мен «Экран автопилоты» дәл қазір тегін жұмыс істейді!',
            'Чтобы отправлять свои фото и личные запросы в SQUAD OMNI, войди в аккаунт — а интерактивные демо и управление экраном доступны сразу!',
          ),
          persona,
          ts: Date.now() + 1,
        },
      ]);
      return;
    }

    setSending(true);
    setWaveState('thinking');

    try {
      const recentMistakes = mistakes
        .filter((m) => !m.reviewed)
        .slice(-3)
        .map((m) => {
          const q = questions.find((it) => it.id === m.questionId);
          return (m.questionText || q?.question || q?.questionText || '').slice(0, 120);
        })
        .filter(Boolean);

      const resp = await apiFetch('/api/ai/omni/ask', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          language,
          persona,
          imageBase64: currentImg?.base64,
          imageMime: currentImg?.mime,
          history: messages.slice(-6).map((m) => ({ role: m.role, text: m.text })),
          studentContext: {
            name: currentUser?.name,
            subjects: currentUser?.selectedSubjects,
            weakestSubject: currentUser?.weakestSubject,
            recentMistakes,
          },
        }),
      });

      const data = await resp.json().catch(() => ({}));
      if (resp.status === 429 || data?.limitReached || resp.status === 403 || data?.proRequired) {
        setProGateReason(
          data?.error ||
            tr(
              'SQUAD OMNI Pro тарифінде күніне 80 сұраныс + Deep ✦ режимі ашылады!',
              'В подписке Pro открывается до 80 запросов к SQUAD OMNI в день и режим Deep ✦!',
            ),
        );
        setWaveState('idle');
        return;
      }

      if (!resp.ok || !data?.payload) {
        setMessages((prev) => [
          ...prev,
          {
            id: `o-${Date.now() + 1}`,
            role: 'omni',
            text:
              data?.error ||
              tr('Байланыс сәл үзілді — тағы бір рет жіберіп көрші!', 'Связь на секунду прервалась — отправь ещё раз!'),
            persona,
            ts: Date.now() + 1,
          },
        ]);
        setWaveState('idle');
        return;
      }

      const payload: OmniReplyPayload = data.payload;
      setQuotaInfo({
        used: data.used ?? 0,
        remaining: data.remaining ?? 0,
        limit: data.plan === 'pro' ? 80 : 3,
      });

      const omniMsg: OmniMessage = {
        id: `o-${Date.now() + 1}`,
        role: 'omni',
        text: payload.reply,
        persona,
        payload,
        ts: Date.now() + 1,
      };
      setMessages((prev) => [...prev, omniMsg]);

      if (payload.navigateTo) {
        scheduleNavigationIfNeeded(payload.navigateTo);
      } else {
        setWaveState('idle');
      }
      void speakShortReply(payload.spokenShort || payload.reply);
    } catch {
      setWaveState('idle');
    } finally {
      setSending(false);
    }
  };

  const toggleVoiceInput = () => {
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SR) {
      addXpNotification?.(0, tr('Бұл браузерде микрофонмен теру жоқ.', 'Голосовой ввод не поддерживается в этом браузере.'));
      return;
    }
    if (listening) {
      try {
        recognitionRef.current?.stop();
      } catch {}
      setListening(false);
      setWaveState('idle');
      return;
    }
    const rec = new SR();
    rec.lang = language === 'kk' ? 'kk-KZ' : 'ru-RU';
    rec.interimResults = false;
    rec.onresult = (ev: any) => {
      const spoken = ev.results?.[0]?.[0]?.transcript || '';
      if (spoken) setDraft((prev) => (prev ? `${prev} ${spoken}` : spoken));
    };
    rec.onend = () => {
      setListening(false);
      setWaveState('idle');
    };
    rec.onerror = () => {
      setListening(false);
      setWaveState('idle');
    };
    recognitionRef.current = rec;
    setListening(true);
    setWaveState('listening');
    rec.start();
  };

  const handlePaste = async (e: React.ClipboardEvent<HTMLTextAreaElement>) => {
    const items = Array.from(e.clipboardData?.items || []);
    const imgItem = items.find((it) => it.type.startsWith('image/'));
    if (!imgItem) return;
    const file = imgItem.getAsFile();
    if (!file) return;
    e.preventDefault();
    const out = await compressImageToBase64(file);
    setAttachedImg(out);
  };

  const handleFilePick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const out = await compressImageToBase64(file);
    setAttachedImg(out);
    e.target.value = '';
  };

  return (
    <div className="omni-root">
      {/* Top Bar: Persona & Autopilot Controls */}
      <div className="omni-topbar">
        <div className="omni-personas" role="group" aria-label={tr('Тұлға режимі', 'Режим интеллекта')}>
          <button
            type="button"
            className="omni-persona-btn"
            data-active={persona === 'astra'}
            onClick={() => setPersona('astra')}
          >
            <span>✦ Astra</span>
          </button>
          <button
            type="button"
            className="omni-persona-btn"
            data-active={persona === 'rex'}
            onClick={() => setPersona('rex')}
          >
            <span>🔥 Rex</span>
          </button>
          <button
            type="button"
            className="omni-persona-btn"
            data-active={persona === 'deep'}
            onClick={() => {
              if (!pro) {
                setProGateReason(
                  tr(
                    'Deep ✦ — ҰБТ-ның күрделі 2-балдық есептерін терең талдайтын Pro режимі.',
                    'Deep ✦ — режим глубокого разбора самых сложных задач ЕНТ. Доступен с Pro!',
                  ),
                );
                return;
              }
              setPersona('deep');
            }}
          >
            <span>🧠 Deep {!pro && '🔒'}</span>
          </button>
        </div>

        <div className="omni-controls">
          <button
            type="button"
            className="omni-ctrl-pill"
            data-on={autopilot}
            onClick={() => setAutopilot((v) => !v)}
            title={tr('Сұраныс бойынша бөлімдерді өзі ашады', 'Автоматически открывает нужные разделы платформы')}
          >
            <Smartphone size={13} />
            <span>{tr('Автопилот', 'Автопилот экрана')}: {autopilot ? 'ON' : 'OFF'}</span>
          </button>

          <button
            type="button"
            className="omni-ctrl-pill"
            data-on={voiceOn}
            onClick={() => setVoiceOn((v) => !v)}
          >
            {voiceOn ? <Volume2 size={13} /> : <VolumeX size={13} />}
            <span>{tr('Дауыс', 'Голос')}</span>
          </button>

          <button
            type="button"
            className="omni-quota-pill"
            data-pro={pro || undefined}
            onClick={() => {
              if (!pro) setActiveTab('subscription');
            }}
          >
            <Crown size={12} />
            {pro ? (
              <span>OMNI PRO · {quotaInfo?.remaining ?? 80}</span>
            ) : (
              <span>{tr('Тегін:', 'Бесплатно:')} {quotaInfo?.remaining ?? 3}/3</span>
            )}
          </button>
        </div>
      </div>

      {/* Galactic Emblem & Interwoven Light Strands */}
      <header className="omni-hero">
        <div className="omni-wordmark">
          <h1 className="omni-title">Squad Omni</h1>
          <svg viewBox="0 0 32 32" className="omni-star" aria-hidden="true">
            <defs>
              <linearGradient id="omni-star-grad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#fde68a" />
                <stop offset="55%" stopColor="#fda4af" />
                <stop offset="100%" stopColor="#60a5fa" />
              </linearGradient>
            </defs>
            <path d="M16 1 C17 11 21 15 31 16 C21 17 17 21 16 31 C15 21 11 17 1 16 C11 15 15 11 16 1 Z" fill="url(#omni-star-grad)" />
          </svg>
        </div>
        <p className="omni-sub">
          {waveState === 'thinking'
            ? tr('Галактикалық талдау жүріп жатыр...', 'Omni анализирует и строит доску...')
            : waveState === 'navigating'
              ? tr('Экранды басқарып жатырмын...', 'Переключаю экран твоего устройства...')
              : tr(
                  'Фото не скрин таста, график сұра немесе «Пробный ЕНТ аш» де — тірі серігің бәрін істейді.',
                  'Скинь фото задачи, попроси живой график или скажи «открой пробный ЕНТ / курс Python» — я сразу сделаю.',
                )}
        </p>

        <OmniWaveCanvas state={waveState} />
      </header>

      {/* Zero-Token Showcases + Personal Mistake Analyzer */}
      <div className="omni-chips">
        {latestMistake && (
          <button
            type="button"
            className="omni-chip omni-chip--mistake"
            onClick={() =>
              void sendMessage(
                language === 'kk'
                  ? `Мен осы сұрақтан қателестім, түсіндіріп берші: "${latestMistake.text}"`
                  : `Разбери пожалуйста мою недавнюю ошибку из Банка ошибок: "${latestMistake.text}"`,
              )
            }
          >
            <span>🔴 {tr('Соңғы қатемді талда', 'Разбери мою ошибку')}</span>
          </button>
        )}

        {OMNI_SHOWCASES.map((sc) => (
          <button key={sc.id} type="button" className="omni-chip" onClick={() => handleRunShowcase(sc)}>
            <span>{sc.icon}</span>
            <span>{sc.title[language]}</span>
          </button>
        ))}
      </div>

      {/* Conversation Stream */}
      <div className="omni-stream">
        {messages.length === 0 && (
          <div className="text-center text-xs text-slate-400 py-4 max-w-md mx-auto">
            {tr(
              'Жоғарыдағы кез келген батырманы басып көр (тегін әрі квота жұмсамайды) немесе төменге сұрақ жаз!',
              'Нажми любую кнопку выше для мгновенного демо (0 лимита) или напиши / сфоткай свою задачу ниже.',
            )}
          </div>
        )}

        {messages.map((m) => (
          <div key={m.id} className={`omni-msg ${m.role === 'user' ? 'omni-msg--user' : 'omni-msg--omni'}`}>
            <div className="omni-bubble">
              {m.imagePreview && <img src={m.imagePreview} alt="uploaded task" className="omni-img-thumb" />}
              <div className="whitespace-pre-wrap">{m.text}</div>

              {m.payload?.navigateTo && OMNI_DESTINATIONS[m.payload.navigateTo] && (
                <div className="omni-warp-card">
                  <div className="text-xs">
                    <div className="font-black text-sky-300 flex items-center gap-1.5">
                      <Sparkles size={13} />
                      <span>
                        {tr('Экран автопилоты:', 'Автопилот экрана:')}{' '}
                        {language === 'ru'
                          ? OMNI_DESTINATIONS[m.payload.navigateTo].labelRu
                          : OMNI_DESTINATIONS[m.payload.navigateTo].labelKk}
                      </span>
                    </div>
                    {pendingWarp?.tab === m.payload.navigateTo && (
                      <div className="text-[11px] text-amber-200 mt-0.5">
                        {tr(
                          `${pendingWarp.secondsLeft} сек кейін ашылады...`,
                          `Открываю через ${pendingWarp.secondsLeft} сек...`,
                        )}
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    {pendingWarp?.tab === m.payload.navigateTo && (
                      <button
                        type="button"
                        className="omni-cancel-btn"
                        onClick={() => {
                          setPendingWarp(null);
                          setWaveState('idle');
                        }}
                      >
                        {tr('Болдырмау', 'Отмена')}
                      </button>
                    )}
                    <button
                      type="button"
                      className="omni-warp-btn"
                      onClick={() => executeWarpNow(m.payload!.navigateTo!)}
                    >
                      <span>{tr('Қазір ашу', 'Открыть')}</span>
                      <ArrowRight size={13} />
                    </button>
                  </div>
                </div>
              )}

              {m.payload && (m.payload.visual || (m.payload.drill && m.payload.drill.length > 0)) && (
                <OmniHoloBoard
                  visual={m.payload.visual}
                  drill={m.payload.drill}
                  language={language}
                  onDrillPass={() => {
                    addXpNotification?.(10, tr('SQUAD OMNI дұрыс жауап! +10 XP ✦', 'Верно с SQUAD OMNI! +10 XP ✦'));
                  }}
                />
              )}
            </div>
          </div>
        ))}
        <div ref={streamEndRef} />
      </div>

      {/* Multimodal Bottom Composer */}
      <div className="omni-composer-wrap">
        {attachedImg && (
          <div className="mb-2 inline-flex items-center gap-2 rounded-xl bg-slate-900 border border-sky-400/40 p-1.5 pr-3 text-xs">
            <img src={attachedImg.previewUrl} alt="preview" className="w-10 h-10 rounded-lg object-cover" />
            <span className="text-sky-200 font-semibold">{tr('Фото дайын', 'Фото готово')}</span>
            <button
              type="button"
              onClick={() => setAttachedImg(null)}
              className="bg-transparent border-0 text-slate-400 hover:text-white cursor-pointer"
              aria-label="Remove"
            >
              <X size={14} />
            </button>
          </div>
        )}

        <div className="omni-composer">
          <button
            type="button"
            className="omni-icon-btn"
            onClick={() => setCameraOpen(true)}
            title={tr('Камерамен түсіру', 'Сфоткать задачу камерой')}
          >
            <Camera size={16} />
          </button>

          <button
            type="button"
            className="omni-icon-btn"
            onClick={() => fileInputRef.current?.click()}
            title={tr('Фото не скрин жүктеу', 'Загрузить фото / скриншот')}
          >
            <ImagePlus size={16} />
          </button>
          <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleFilePick} />

          <button
            type="button"
            className="omni-icon-btn"
            data-active={listening}
            onClick={toggleVoiceInput}
            title={tr('Дауыспен сөйлеу', 'Сказать голосом')}
          >
            {listening ? <MicOff size={16} /> : <Mic size={16} />}
          </button>

          <textarea
            className="omni-input"
            rows={1}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onPaste={handlePaste}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                void sendMessage();
              }
            }}
            placeholder={tr(
              'Сұрақ қой, Ctrl+V фото сал немесе «Пробный ЕНТ аш» де...',
              'Спроси, вставь скрин (Ctrl+V) или напиши «Открой пробный ЕНТ»...',
            )}
          />

          <button
            type="button"
            className="omni-send-btn"
            disabled={sending || (!draft.trim() && !attachedImg)}
            onClick={() => void sendMessage()}
            aria-label={tr('Жіберу', 'Отправить')}
          >
            <Send size={16} />
          </button>
        </div>
      </div>

      <OmniCameraModal
        open={cameraOpen}
        language={language}
        onCapture={(base64, previewUrl, mime) => setAttachedImg({ base64, previewUrl, mime })}
        onClose={() => setCameraOpen(false)}
      />

      {proGateReason && <ProGate reason={proGateReason} onClose={() => setProGateReason(null)} />}
    </div>
  );
};
// source of truth: main (squad-omni-1.0)
