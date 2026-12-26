import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Brain,
  Camera,
  Check,
  Copy,
  Feather,
  ImagePlus,
  Lightbulb,
  Menu,
  Mic,
  MicOff,
  Moon,
  Pencil,
  Pin,
  Plus,
  RefreshCw,
  Search,
  Send,
  Smartphone,
  Sparkles,
  Square,
  Sun,
  Trash2,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useShellLanguage } from '../../components/shell/navigation';
import { apiFetch } from '../../lib/apiFetch';
import { ProGate, usePro } from '../unt/gate';
import { OmniCameraModal, compressImageToBase64 } from './OmniCameraModal';
import { OmniGlyphAura } from './OmniGlyphAura';
import { OmniHoloBoard } from './OmniHoloBoard';
import {
  OMNI_DESTINATIONS,
  buildInstantNavReply,
  detectNavigationIntent,
  setCopilotTrail,
} from './omniActions';
import {
  createThread,
  deleteThread,
  filterAndGroupThreads,
  loadThreads,
  renameThread,
  saveThreads,
  togglePinThread,
  upsertThreadMessage,
  type OmniThread,
} from './omniHistory';
import { splitStreamAndMeta } from './omniStreamParser';
import { OMNI_SHOWCASES, type OmniShowcase } from './showcases';
import type { OmniMessage, OmniPersona } from './types';
import '../../design/liquidGlass.css';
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
  const tr = useCallback((kk: string, ru: string) => (language === 'ru' ? ru : kk), [language]);
  const { pro } = usePro();

  // Visual theme toggle inside Omni (Obsidian Dark vs Alabaster Light)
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

  // Persistent Chat History state
  const [threads, setThreads] = useState<OmniThread[]>(() => {
    const loaded = loadThreads(currentUser?.id);
    if (loaded.length > 0) return loaded;
    return [createThread('astra')];
  });
  const [activeThreadId, setActiveThreadId] = useState<string>(() => threads[0]?.id || '');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [historySearch, setHistorySearch] = useState('');
  const [editingThreadId, setEditingThreadId] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState('');

  // Composer & Controls state
  const [persona, setPersona] = useState<OmniPersona>('astra');
  const [deepThink, setDeepThink] = useState(false);
  const [autopilot, setAutopilot] = useState(true);
  const [voiceOn, setVoiceOn] = useState(false);
  const [draft, setDraft] = useState('');
  const [attachedImg, setAttachedImg] = useState<{ base64: string; previewUrl: string; mime: string } | null>(null);
  const [attachMenuOpen, setAttachMenuOpen] = useState(false);
  const [cameraOpen, setCameraOpen] = useState(false);
  const [listening, setListening] = useState(false);
  const [sending, setSending] = useState(false);
  const [sendFlashSuccess, setSendFlashSuccess] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const [quotaInfo, setQuotaInfo] = useState<{ used: number; remaining: number; limit: number } | null>(null);
  const [proGateReason, setProGateReason] = useState<string | null>(null);
  const [pendingWarp, setPendingWarp] = useState<PendingWarp | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const streamEndRef = useRef<HTMLDivElement | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const recognitionRef = useRef<any>(null);
  const abortRef = useRef<AbortController | null>(null);

  // Sync threads across account switch & persist cleanly
  useEffect(() => {
    const loaded = loadThreads(currentUser?.id);
    if (loaded.length > 0) {
      setThreads(loaded);
      setActiveThreadId(loaded[0].id);
    } else {
      const fresh = createThread('astra');
      setThreads([fresh]);
      setActiveThreadId(fresh.id);
    }
  }, [currentUser?.id]);

  useEffect(() => {
    saveThreads(currentUser?.id, threads);
  }, [currentUser?.id, threads]);

  const activeThread = useMemo(
    () => threads.find((t) => t.id === activeThreadId) || threads[0],
    [threads, activeThreadId],
  );
  const messages = activeThread?.messages || [];

  const groupedHistory = useMemo(
    () => filterAndGroupThreads(threads, historySearch),
    [threads, historySearch],
  );

  // Student's real recent unresolved mistake
  const latestMistake = useMemo(() => {
    const unresolved = mistakes.filter((m) => !m.reviewed);
    if (!unresolved.length) return null;
    const latest = unresolved[unresolved.length - 1];
    const q = questions.find((item) => item.id === latest.questionId);
    const text = latest.questionText || q?.question || q?.questionText || '';
    return text ? { record: latest, text } : null;
  }, [mistakes, questions]);

  // Load quota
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
      abortRef.current?.abort();
      audioRef.current?.pause();
      try {
        recognitionRef.current?.stop();
      } catch {}
    };
  }, []);

  // Warp countdown timer for Phone Autopilot
  useEffect(() => {
    if (!pendingWarp) return;
    if (pendingWarp.secondsLeft <= 0) {
      const target = OMNI_DESTINATIONS[pendingWarp.tab];
      if (target) setCopilotTrail(target);
      const tabToOpen = pendingWarp.tab;
      setPendingWarp(null);
      setActiveTab(tabToOpen);
      return;
    }
    const timer = globalThis.setTimeout(() => {
      setPendingWarp((cur) => (cur ? { ...cur, secondsLeft: cur.secondsLeft - 1 } : null));
    }, 900);
    return () => globalThis.clearTimeout(timer);
  }, [pendingWarp, setActiveTab]);

  const handleNewChat = () => {
    abortRef.current?.abort();
    const existingEmpty = threads.find((t) => t.messages.length === 0 && !t.title.trim());
    if (existingEmpty) {
      setActiveThreadId(existingEmpty.id);
    } else {
      const fresh = createThread(persona);
      setThreads((prev) => [fresh, ...prev]);
      setActiveThreadId(fresh.id);
    }
    setSidebarOpen(false);
  };

  const speakShortReply = useCallback(
    async (text: string) => {
      if (!voiceOn || !text.trim()) return;
      const snippet = text.slice(0, 260);
      const fallbackBrowser = () => {
        if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
          try {
            window.speechSynthesis.cancel();
            const utter = new SpeechSynthesisUtterance(snippet);
            utter.lang = language === 'kk' ? 'kk-KZ' : 'ru-RU';
            window.speechSynthesis.speak(utter);
          } catch {}
        }
      };
      if (!isAuthenticated) {
        fallbackBrowser();
        return;
      }
      try {
        const resp = await apiFetch('/api/ai/omni/tts', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text: snippet, language, persona }),
        });
        if (!resp.ok) {
          fallbackBrowser();
          return;
        }
        const blob = await resp.blob();
        const url = URL.createObjectURL(blob);
        audioRef.current?.pause();
        const audio = new Audio(url);
        audioRef.current = audio;
        audio.onended = () => URL.revokeObjectURL(url);
        await audio.play();
      } catch {
        fallbackBrowser();
      }
    },
    [voiceOn, language, persona, isAuthenticated],
  );

  const scheduleNavigationIfNeeded = useCallback(
    (tabId: string | null | undefined) => {
      if (!tabId || !OMNI_DESTINATIONS[tabId] || !autopilot) return;
      const dest = OMNI_DESTINATIONS[tabId];
      setPendingWarp({
        tab: dest.tab,
        label: language === 'ru' ? dest.labelRu : dest.labelKk,
        secondsLeft: 2,
      });
    },
    [autopilot, language],
  );

  const pushMsg = useCallback(
    (threadId: string, msg: OmniMessage) => {
      setThreads((prev) => upsertThreadMessage(prev, threadId, msg, language));
    },
    [language],
  );

  const handleRunShowcase = (sc: OmniShowcase) => {
    const tid = activeThread?.id || createThread(persona).id;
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
    setThreads((prev) => upsertThreadMessage(upsertThreadMessage(prev, tid, uMsg, language), tid, oMsg, language));
    if (payload.navigateTo) scheduleNavigationIfNeeded(payload.navigateTo);
    else void speakShortReply(payload.spokenShort || payload.reply);
  };

  const stopGeneration = () => {
    abortRef.current?.abort();
    abortRef.current = null;
    setSending(false);
  };

  const sendMessage = async (overrideText?: string) => {
    const text = (overrideText ?? draft).trim();
    if ((!text && !attachedImg) || sending) return;

    const tid = activeThread?.id || createThread(persona).id;
    const userMsg: OmniMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: text || tr('Есептің фотосын жібердім', 'Отправил фото задания'),
      imagePreview: attachedImg?.previewUrl,
      persona,
      ts: Date.now(),
    };

    pushMsg(tid, userMsg);
    if (!overrideText) setDraft('');
    const currentImg = attachedImg;
    setAttachedImg(null);
    setAttachMenuOpen(false);

    // 1. Instant Zero-Token Screen Autopilot routing for navigation commands
    if (!currentImg && text) {
      const navMatch = detectNavigationIntent(text);
      if (navMatch) {
        const navPayload = buildInstantNavReply(navMatch.target, language, currentUser?.name);
        pushMsg(tid, {
          id: `o-${Date.now() + 1}`,
          role: 'omni',
          text: navPayload.reply,
          persona,
          payload: navPayload,
          ts: Date.now() + 1,
          elapsedMs: 12,
        });
        scheduleNavigationIfNeeded(navPayload.navigateTo);
        void speakShortReply(navPayload.spokenShort || navPayload.reply);
        return;
      }
    }

    if (!isAuthenticated) {
      pushMsg(tid, {
        id: `o-${Date.now() + 1}`,
        role: 'omni',
        text: tr(
          'Тікелей ИИ ағыны үшін аккаунтқа кір — немесе жоғарыдағы 0-токен демоларды тексеріп көр!',
          'Войди в аккаунт для живого быстрого ИИ-ответа — или кликни любую демонстрацию выше!',
        ),
        persona,
        ts: Date.now() + 1,
      });
      return;
    }

    const botMsgId = `o-${Date.now() + 1}`;
    const startedAt = performance.now();
    setSending(true);
    setSendFlashSuccess(false);

    // Create live streaming placeholder message
    pushMsg(tid, {
      id: botMsgId,
      role: 'omni',
      text: '',
      thought: deepThink ? (language === 'kk' ? 'Ойланып жатырмын...' : 'Анализирую...') : undefined,
      streaming: true,
      persona,
      ts: Date.now() + 1,
    });

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const recentMistakes = mistakes
        .filter((m) => !m.reviewed)
        .slice(-3)
        .map((m) => {
          const q = questions.find((it) => it.id === m.questionId);
          return (m.questionText || q?.question || q?.questionText || '').slice(0, 120);
        })
        .filter(Boolean);

      const resp = await apiFetch('/api/ai/omni/stream', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          message: text,
          language,
          persona: deepThink ? 'deep' : persona,
          deepThink,
          imageBase64: currentImg?.base64,
          imageMime: currentImg?.mime,
          history: messages.slice(-8).map((m) => ({ role: m.role, text: m.text })),
          studentContext: {
            name: currentUser?.name,
            subjects: currentUser?.selectedSubjects,
            weakestSubject: currentUser?.weakestSubject,
            recentMistakes,
          },
        }),
      });

      if (!resp.ok || !resp.body) {
        const data = await resp.json().catch(() => ({}));
        if (resp.status === 429 || resp.status === 403) {
          setThreads((prev) =>
            prev.map((t) =>
              t.id === tid ? { ...t, messages: t.messages.filter((m) => m.id !== botMsgId) } : t,
            ),
          );
          setProGateReason(
            data?.error ||
              tr('Күнделікті тегін лимит (3 сұраныс) бітті. Pro тарифіне өт!', 'Дневной лимит (3 запроса) исчерпан. Открой Pro для 80 запросов/день!'),
          );
          return;
        }
        throw new Error(data?.error || 'Stream error');
      }

      const reader = resp.body.getReader();
      const decoder = new TextDecoder();
      let sseBuffer = '';
      let rawAccum = '';
      let finalPayload: { navigateTo?: string | null; visual?: any; drill?: any[]; spokenShort?: string } | null = null;

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        sseBuffer += decoder.decode(value, { stream: true });
        const events = sseBuffer.split('\n\n');
        sseBuffer = events.pop() || '';

        for (const evBlock of events) {
          const dataLine = evBlock
            .split('\n')
            .find((l) => l.startsWith('data:'));
          if (!dataLine) continue;
          try {
            const ev = JSON.parse(dataLine.slice(5).trim());
            if (ev.type === 'chunk' && typeof ev.delta === 'string') {
              rawAccum += ev.delta;
              const parsed = splitStreamAndMeta(rawAccum);
              if (parsed.meta) finalPayload = parsed.meta;
              pushMsg(tid, {
                id: botMsgId,
                role: 'omni',
                text: parsed.text,
                thought: parsed.thought || undefined,
                streaming: true,
                persona,
                payload: finalPayload ? { reply: parsed.text, ...finalPayload } : undefined,
                ts: Date.now(),
              });
            } else if (ev.type === 'done') {
              if (typeof ev.used === 'number' && typeof ev.remaining === 'number') {
                const limit = ev.plan === 'pro' ? 80 : 3;
                setQuotaInfo({ used: ev.used, remaining: ev.remaining, limit });
              }
            }
          } catch {}
        }
      }

      const parsedFinal = splitStreamAndMeta(rawAccum);
      const elapsedMs = Math.round(performance.now() - startedAt);
      const replyPayload = parsedFinal.meta ? { reply: parsedFinal.text, ...parsedFinal.meta } : undefined;

      pushMsg(tid, {
        id: botMsgId,
        role: 'omni',
        text: parsedFinal.text || tr('Дайын!', 'Готово!'),
        thought: parsedFinal.thought || undefined,
        streaming: false,
        elapsedMs,
        persona,
        payload: replyPayload,
        ts: Date.now(),
      });

      setSendFlashSuccess(true);
      globalThis.setTimeout(() => setSendFlashSuccess(false), 1200);

      if (replyPayload?.navigateTo) scheduleNavigationIfNeeded(replyPayload.navigateTo);
      else void speakShortReply(replyPayload?.spokenShort || parsedFinal.text);
    } catch (err: any) {
      if (err?.name !== 'AbortError') {
        pushMsg(tid, {
          id: botMsgId,
          role: 'omni',
          text: err?.message || tr('Қате орын алды. Қайта байқап көр.', 'Произошёл сбой соединения. Попробуй снова.'),
          streaming: false,
          persona,
          ts: Date.now(),
        });
      } else {
        pushMsg(tid, {
          id: botMsgId,
          role: 'omni',
          text: activeThread?.messages.find((m) => m.id === botMsgId)?.text || tr('Тоқтатылды.', 'Остановлено.'),
          streaming: false,
          persona,
          ts: Date.now(),
        });
      }
    } finally {
      setSending(false);
      abortRef.current = null;
    }
  };

  const handleFilePick = async (file: File | undefined) => {
    if (!file) return;
    try {
      const { base64, previewUrl, mime } = await compressImageToBase64(file);
      setAttachedImg({ base64, previewUrl, mime });
    } catch {}
  };

  const handlePaste = async (e: React.ClipboardEvent) => {
    const items = e.clipboardData?.items;
    if (!items) return;
    for (const item of Array.from(items)) {
      if (item.type.startsWith('image/')) {
        const f = item.getAsFile();
        if (f) {
          e.preventDefault();
          await handleFilePick(f);
          break;
        }
      }
    }
  };

  const toggleVoiceMic = () => {
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SR) return;
    if (listening) {
      try {
        recognitionRef.current?.stop();
      } catch {}
      setListening(false);
      return;
    }
    const rec = new SR();
    rec.lang = language === 'kk' ? 'kk-KZ' : 'ru-RU';
    rec.interimResults = false;
    rec.onresult = (ev: any) => {
      const txt = ev.results?.[0]?.[0]?.transcript || '';
      setListening(false);
      if (txt) void sendMessage(txt);
    };
    rec.onerror = () => setListening(false);
    rec.onend = () => setListening(false);
    recognitionRef.current = rec;
    setListening(true);
    rec.start();
  };

  const handleCopyText = (id: string, text: string) => {
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedId(id);
    globalThis.setTimeout(() => setCopiedId(null), 1400);
  };

  const handleRegenerate = () => {
    const lastUser = [...messages].reverse().find((m) => m.role === 'user');
    if (lastUser) void sendMessage(lastUser.text);
  };

  const renderThreadRow = (th: OmniThread) => {
    const isActive = th.id === activeThread?.id;
    const isEditing = editingThreadId === th.id;
    return (
      <div
        key={th.id}
        className={`om2-thread-item ${isActive ? 'is-active' : ''}`}
        onClick={() => {
          setActiveThreadId(th.id);
          setSidebarOpen(false);
        }}
      >
        {isEditing ? (
          <form
            className="flex-1 flex gap-1"
            onSubmit={(e) => {
              e.preventDefault();
              setThreads((prev) => renameThread(prev, th.id, editingTitle));
              setEditingThreadId(null);
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <input
              autoFocus
              value={editingTitle}
              onChange={(e) => setEditingTitle(e.target.value)}
              onBlur={() => setEditingThreadId(null)}
              className="w-full px-2 py-0.5 rounded bg-black/40 text-xs outline-none border border-blue-400"
            />
          </form>
        ) : (
          <>
            <span className="text-[12.5px] font-bold truncate flex-1">
              {th.pinned ? '📌 ' : ''}
              {th.title || tr('Жаңа диалог', 'Новый чат')}
            </span>
            <span className="om2-thread-actions" onClick={(e) => e.stopPropagation()}>
              <button
                type="button"
                aria-label="Pin"
                onClick={() => setThreads((prev) => togglePinThread(prev, th.id))}
                className="p-1 hover:text-amber-300"
              >
                <Pin size={12} />
              </button>
              <button
                type="button"
                aria-label="Rename"
                onClick={() => {
                  setEditingThreadId(th.id);
                  setEditingTitle(th.title || '');
                }}
                className="p-1 hover:text-sky-300"
              >
                <Pencil size={12} />
              </button>
              <button
                type="button"
                aria-label="Delete"
                onClick={() => {
                  setThreads((prev) => {
                    const next = deleteThread(prev, th.id);
                    if (next.length === 0) {
                      const fresh = createThread(persona);
                      setActiveThreadId(fresh.id);
                      return [fresh];
                    }
                    if (th.id === activeThread?.id) setActiveThreadId(next[0].id);
                    return next;
                  });
                }}
                className="p-1 hover:text-rose-400"
              >
                <Trash2 size={12} />
              </button>
            </span>
          </>
        )}
      </div>
    );
  };

  const renderComposer = () => (
    <div className="om2-composer-wrap">
      {attachedImg && (
        <div className="mb-2 inline-flex items-center gap-2 px-3 py-1.5 rounded-2xl lgx-surface">
          <img src={attachedImg.previewUrl} alt="Upload preview" className="w-10 h-10 object-cover rounded-lg" />
          <span className="text-xs font-bold">{tr('Фото дайын', 'Снимок готов к разбору')}</span>
          <button type="button" onClick={() => setAttachedImg(null)} className="p-1">
            <X size={14} />
          </button>
        </div>
      )}

      <form
        className="lgx-capsule"
        onSubmit={(e) => {
          e.preventDefault();
          void sendMessage();
        }}
      >
        <div className="lgx-capsule-inner p-3.5 sm:px-4 sm:py-3.5 flex flex-col gap-2.5">
          <textarea
            rows={messages.length === 0 ? 2 : 1}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onPaste={handlePaste}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                void sendMessage();
              }
            }}
            placeholder={tr('Кез келген сұрақ жаз, фото сал не «пробный ҰБТ аш» де...', 'Ask anything… или «открой пробный ЕНТ» / вставь фото Ctrl+V')}
            className="om2-textarea"
          />

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5 relative">
              <button
                type="button"
                onClick={() => setAttachMenuOpen((v) => !v)}
                className="lgx-pill lgx-pill--ghost lgx-pill--sm"
                aria-label={tr('Тіркеу', 'Прикрепить фото/камеру')}
              >
                <Plus size={15} />
              </button>

              {attachMenuOpen && (
                <div className="absolute bottom-12 left-0 z-30 lgx-surface p-2 flex flex-col gap-1.5 min-w-[180px]">
                  <button
                    type="button"
                    onClick={() => {
                      setAttachMenuOpen(false);
                      setCameraOpen(true);
                    }}
                    className="lgx-pill lgx-pill--ghost lgx-pill--sm w-full justify-start"
                  >
                    <Camera size={14} /> <span>{tr('Камера', 'Камера задачи')}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setAttachMenuOpen(false);
                      fileInputRef.current?.click();
                    }}
                    className="lgx-pill lgx-pill--ghost lgx-pill--sm w-full justify-start"
                  >
                    <ImagePlus size={14} /> <span>{tr('Галерея', 'Загрузить файл')}</span>
                  </button>
                </div>
              )}

              {/* Persona pill selector matching Ref 1 Normal ▾ */}
              <button
                type="button"
                onClick={() => setPersona((p) => (p === 'astra' ? 'rex' : 'astra'))}
                className="lgx-pill lgx-pill--ghost lgx-pill--sm"
                title={tr('Стильді ауыстыру', 'Переключить стиль общения')}
              >
                <Feather size={13} />
                <span>{persona === 'rex' ? 'Rex 🔥' : 'Normal · Astra'}</span>
              </button>

              {/* Ref 1 DeepThink toggle pill */}
              <button
                type="button"
                data-active={deepThink ? 'true' : undefined}
                onClick={() => setDeepThink((v) => !v)}
                className="lgx-pill lgx-pill--ghost lgx-pill--sm"
              >
                <Lightbulb size={13} />
                <span>DeepThink</span>
              </button>

              {/* Phone Screen Autopilot toggle */}
              <button
                type="button"
                data-active={autopilot ? 'true' : undefined}
                onClick={() => setAutopilot((v) => !v)}
                className="lgx-pill lgx-pill--ghost lgx-pill--sm"
              >
                <Smartphone size={13} />
                <span>{tr('Экран', 'Автопилот')}</span>
              </button>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                data-state={listening ? 'loading' : undefined}
                onClick={toggleVoiceMic}
                className="lgx-pill lgx-pill--ghost lgx-pill--sm"
              >
                {listening ? <MicOff size={14} /> : <Mic size={14} />}
                <span>{tr('Дауыс', 'Voice')}</span>
              </button>

              {sending ? (
                <button
                  type="button"
                  data-state="loading"
                  onClick={stopGeneration}
                  className="lgx-pill lgx-pill--sm"
                  aria-label="Stop"
                >
                  <Square size={13} />
                  <span>{tr('Тоқта', 'Стоп')}</span>
                </button>
              ) : (
                <button
                  type="submit"
                  data-state={sendFlashSuccess ? 'success' : undefined}
                  disabled={!draft.trim() && !attachedImg}
                  className="lgx-pill lgx-pill--sm"
                  aria-label="Send"
                >
                  {sendFlashSuccess ? <Check size={15} /> : <Send size={14} />}
                </button>
              )}
            </div>
          </div>
        </div>
      </form>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        hidden
        onChange={(e) => void handleFilePick(e.target.files?.[0])}
      />
    </div>
  );

  return (
    <div className="lgx-stage om2-shell" data-theme={themeMode}>
      {/* Mobile History Drawer Backdrop */}
      {sidebarOpen && <div className="om2-rail-backdrop" onClick={() => setSidebarOpen(false)} />}

      {/* Persistent Chat History Rail */}
      {!sidebarCollapsed && (
        <aside className={`om2-rail ${sidebarOpen ? 'is-open' : ''}`} aria-label="Chat history">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-black tracking-widest uppercase text-amber-400 flex items-center gap-1.5">
              <Sparkles size={13} /> OMNI HISTORY
            </span>
            <button
              type="button"
              onClick={handleNewChat}
              className="lgx-pill lgx-pill--sm"
            >
              <Plus size={14} />
              <span>{tr('Жаңа', 'Новый чат')}</span>
            </button>
          </div>

          <div className="om2-search">
            <Search size={14} className="opacity-60" />
            <input
              type="text"
              value={historySearch}
              onChange={(e) => setHistorySearch(e.target.value)}
              placeholder={tr('Чаттардан іздеу...', 'Поиск по истории...')}
            />
          </div>

          <div className="om2-thread-list">
            {groupedHistory.pinned.length > 0 && (
              <>
                <div className="om2-thread-group-label">{tr('Бекітілген', 'Закреплено')}</div>
                {groupedHistory.pinned.map(renderThreadRow)}
              </>
            )}
            {groupedHistory.today.length > 0 && (
              <>
                <div className="om2-thread-group-label">{tr('Бүгін', 'Сегодня')}</div>
                {groupedHistory.today.map(renderThreadRow)}
              </>
            )}
            {groupedHistory.earlier.length > 0 && (
              <>
                <div className="om2-thread-group-label">{tr('Бұрын', 'Ранее')}</div>
                {groupedHistory.earlier.map(renderThreadRow)}
              </>
            )}
            {groupedHistory.pinned.length + groupedHistory.today.length + groupedHistory.earlier.length === 0 && (
              <div className="text-xs opacity-60 px-2 py-4">
                {tr('Тарих осында сақталады.', 'Все твои диалоги и разборы задач сохранятся здесь.')}
              </div>
            )}
          </div>

          <div className="pt-2 border-t border-white/10 text-[11px] flex items-center justify-between opacity-80">
            <span>{pro ? 'PRO · 80/день' : `FREE · ${quotaInfo?.remaining ?? 3}/3`}</span>
            <button
              type="button"
              onClick={() => setActiveTab('subscription')}
              className="underline font-bold cursor-pointer"
            >
              {pro ? 'PRO ✦' : tr('Ашу', 'Апгрейд')}
            </button>
          </div>
        </aside>
      )}

      {/* Main Stage */}
      <div className="om2-main">
        {messages.length === 0 && <OmniGlyphAura active={sending} light={themeMode === 'light'} />}

        {/* Top Bar */}
        <header className="om2-topbar">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                if (window.innerWidth < 1024) setSidebarOpen((v) => !v);
                else setSidebarCollapsed((v) => !v);
              }}
              className="lgx-pill lgx-pill--ghost lgx-pill--sm"
              aria-label="Toggle history"
            >
              <Menu size={15} />
              <span className="hidden sm:inline">{tr('Тарих', 'История')}</span>
            </button>

            <span className="om2-wordmark">
              <span>SQUAD</span>
              <span className="b-hl">OMNI 2.0</span>
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setVoiceOn((v) => !v)}
              className="lgx-pill lgx-pill--ghost lgx-pill--sm"
              title={tr('Дауыспен оқу', 'Автоозвучка ответов')}
            >
              {voiceOn ? <Volume2 size={14} /> : <VolumeX size={14} />}
            </button>

            {/* Ref 2 Liquid Glass Dark / Light Theme Switch */}
            <button
              type="button"
              onClick={() => setThemeMode((m) => (m === 'dark' ? 'light' : 'dark'))}
              className="lgx-switch"
              aria-label="Toggle light/dark theme"
            >
              <span className="lgx-switch-knob">
                {themeMode === 'dark' ? <Moon size={14} /> : <Sun size={14} />}
              </span>
              <span>{themeMode === 'dark' ? 'Obsidian' : 'Alabaster'}</span>
            </button>
          </div>
        </header>

        {/* Hero Empty State OR Streaming Conversation */}
        {messages.length === 0 ? (
          <section className="om2-hero">
            <div className="text-center space-y-2">
              <div className="b-hand text-2xl sm:text-3xl text-amber-400">
                {tr('секундтан аз кідіріс · тірі ағын', 'мгновенный ответ · история чатов')}
              </div>
              <h1 className="om2-hero-title">
                {tr('Ойыңды жаз. Экранды басқар.', 'Мысли быстрее. Решай глубже.')}
              </h1>
              <p className="om2-hero-sub">
                {tr(
                  'Жылдам жауап 0.5 сек ішінде, фото-есеп, DeepThink талдау және дауыспен платформа бөлімдерін ашу.',
                  'Стриминг ответа с первой секунды, DeepThink-разбор, скан задач по фото и автопилот по всей платформе UBT SQUAD.',
                )}
              </p>
            </div>

            {renderComposer()}

            {/* Asymmetric Editorial Bento Cards */}
            <div className="om2-bento">
              {latestMistake ? (
                <button
                  type="button"
                  onClick={() =>
                    void sendMessage(
                      language === 'kk'
                        ? `Мен осы сұрақтан қателестім, түсіндірші: "${latestMistake.text}"`
                        : `Разбери пожалуйста мою ошибку из Банка ошибок: "${latestMistake.text}"`,
                    )
                  }
                  className="lgx-surface om2-bento-card"
                >
                  <span className="text-[11px] font-black uppercase tracking-wider text-rose-400">
                    🔴 {tr('Қателер банкінен', 'Твоя свежая ошибка')}
                  </span>
                  <span className="text-sm font-extrabold line-clamp-2">{latestMistake.text}</span>
                </button>
              ) : null}

              {OMNI_SHOWCASES.slice(0, latestMistake ? 3 : 4).map((sc) => (
                <button
                  key={sc.id}
                  type="button"
                  onClick={() => handleRunShowcase(sc)}
                  className="lgx-surface om2-bento-card"
                >
                  <span className="text-[11px] font-black uppercase tracking-wider text-amber-400">
                    {sc.icon} {tr('0 ЛИМИТ · ДЕМО', '0 ТОКЕНОВ · ИНТЕРАКТИВ')}
                  </span>
                  <span className="text-sm font-extrabold">{sc.title[language]}</span>
                </button>
              ))}
            </div>
          </section>
        ) : (
          <>
            <div className="om2-stream">
              {messages.map((m) =>
                m.role === 'user' ? (
                  <div key={m.id} className="om2-msg-user">
                    {m.imagePreview && (
                      <img src={m.imagePreview} alt="Task" className="max-h-44 rounded-xl mb-2" />
                    )}
                    <div>{m.text}</div>
                  </div>
                ) : (
                  <article key={m.id} className="lgx-surface om2-msg-omni">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-black uppercase tracking-wider text-amber-400 inline-flex items-center gap-1.5">
                        <Brain size={13} />
                        {m.persona === 'rex' ? 'Rex 🔥' : 'SQUAD OMNI ✦'}
                        {m.elapsedMs ? ` · ${(m.elapsedMs / 1000).toFixed(1)}s` : ''}
                      </span>

                      {!m.streaming && (
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => handleCopyText(m.id, m.text)}
                            className="p-1.5 rounded-lg hover:bg-white/10"
                            aria-label="Copy"
                          >
                            {copiedId === m.id ? <Check size={13} className="text-emerald-400" /> : <Copy size={13} />}
                          </button>
                          <button
                            type="button"
                            onClick={handleRegenerate}
                            className="p-1.5 rounded-lg hover:bg-white/10"
                            aria-label="Regenerate"
                          >
                            <RefreshCw size={13} />
                          </button>
                        </div>
                      )}
                    </div>

                    {m.thought && (
                      <details open={m.streaming} className="om2-thought-box">
                        <summary className="cursor-pointer font-bold select-none">
                          💡 DeepThink · {tr('Ойлау барысы', 'Ход размышлений')}
                        </summary>
                        <div className="mt-1.5 whitespace-pre-wrap leading-relaxed">{m.thought}</div>
                      </details>
                    )}

                    <div className="text-[14.5px] leading-relaxed whitespace-pre-wrap">
                      {m.text}
                      {m.streaming && <span className="om2-cursor" />}
                    </div>

                    {m.payload?.visual && <OmniHoloBoard visual={m.payload.visual} language={language} />}

                    {m.payload?.drill && m.payload.drill.length > 0 && (
                      <div className="grid gap-2 pt-2 border-t border-white/10">
                        {m.payload.drill.map((q, qi) => (
                          <div key={qi} className="p-3 rounded-xl bg-black/25 space-y-2">
                            <div className="text-xs font-extrabold">{q.question}</div>
                            <div className="flex flex-wrap gap-1.5">
                              {q.options.map((opt, oi) => (
                                <button
                                  key={oi}
                                  type="button"
                                  onClick={() => {
                                    if (oi === q.answerIndex) {
                                      addXpNotification(10, '+10 XP OMNI');
                                    }
                                  }}
                                  className="lgx-pill lgx-pill--ghost lgx-pill--sm"
                                >
                                  {opt}
                                </button>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {m.payload?.navigateTo && OMNI_DESTINATIONS[m.payload.navigateTo] && (
                      <div>
                        <button
                          type="button"
                          onClick={() => setActiveTab(m.payload!.navigateTo!)}
                          className="lgx-pill lgx-pill--sm"
                        >
                          <span>
                            {language === 'ru'
                              ? OMNI_DESTINATIONS[m.payload.navigateTo].labelRu
                              : OMNI_DESTINATIONS[m.payload.navigateTo].labelKk}
                          </span>
                          <ArrowRight size={14} />
                        </button>
                      </div>
                    )}
                  </article>
                ),
              )}

              {pendingWarp && (
                <div className="lgx-surface p-3.5 flex flex-wrap items-center justify-between gap-2 border border-amber-400/50">
                  <span className="text-xs font-black">
                    🚀 {tr('Ашылуда:', 'Переход в')} {pendingWarp.label} ({pendingWarp.secondsLeft}s)
                  </span>
                  <div className="flex gap-2">
                    <button type="button" onClick={() => setPendingWarp(null)} className="lgx-pill lgx-pill--ghost lgx-pill--sm">
                      {tr('Болдырмау', 'Отмена')}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const target = OMNI_DESTINATIONS[pendingWarp.tab];
                        if (target) setCopilotTrail(target);
                        const tab = pendingWarp.tab;
                        setPendingWarp(null);
                        setActiveTab(tab);
                      }}
                      className="lgx-pill lgx-pill--sm"
                    >
                      {tr('Қазір ашу', 'Открыть сразу')}
                    </button>
                  </div>
                </div>
              )}

              <div ref={streamEndRef} />
            </div>

            {renderComposer()}
          </>
        )}
      </div>

      {cameraOpen && (
        <OmniCameraModal
          open={cameraOpen}
          language={language}
          onClose={() => setCameraOpen(false)}
          onCapture={(base64, previewUrl, mime) => {
            setAttachedImg({ base64, previewUrl, mime });
            setCameraOpen(false);
          }}
        />
      )}

      {proGateReason && <ProGate reason={proGateReason} onClose={() => setProGateReason(null)} />}
    </div>
  );
};
