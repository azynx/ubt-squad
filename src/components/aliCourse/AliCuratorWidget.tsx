import { apiFetch } from '../../lib/apiFetch';
import React, { useState, useEffect, useRef } from 'react';
import {
  Sparkles,
  X,
  Send,
  BookOpen,
  Brain,
  RotateCcw,
  Minimize2,
  CheckCircle2,
  Crown,
  ChevronRight,
  Flame,
  MessageSquare
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { useApp } from '../../context/AppContext';

export interface CuratorResponse {
  message: string;
  emotion: 'normal' | 'happy' | 'motivation' | 'funny' | 'angry' | 'repeat' | 'gift' | 'trust' | 'open_talk';
  animation: 'idle' | 'wave' | 'think' | 'celebrate' | 'point_left' | 'shock';
  actions: string[];
}

export const AliCuratorWidget: React.FC = () => {
  const { currentUser, activeTab, setActiveTab, mistakes } = useApp();

  // Widget visibility - compact by default, no intrusive popups
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [hasUnread, setHasUnread] = useState<boolean>(false);

  // Character States
  const [emotion, setEmotion] = useState<CuratorResponse['emotion']>('motivation');
  const [currentMessage, setCurrentMessage] = useState<string>(
    'Сәлем! Мен — Алимын. Грантқа бірге жетеміз! 💪'
  );

  // Chat conversation
  const [chatHistory, setChatHistory] = useState<Array<{ sender: 'ali' | 'user'; text: string; time: string }>>([
    {
      sender: 'ali',
      text: 'Сәлем! Мен сенің жеке кураторың — Алимын. Сұрағың болса немесе көмек керек болса, жаз!',
      time: 'дәл қазір'
    }
  ]);
  const [inputText, setInputText] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);

  // Daily goals state
  const [dailyGoals] = useState([
    { id: 1, text: '10 сұрақ талдау', done: true },
    { id: 2, text: '1 тақырып оқу', done: true },
    { id: 3, text: '15 мин оқу', done: false }
  ]);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Concise quick prompts (no spam, direct functional queries)
  const quickChips = [
    { label: '🔥 Мотивация', query: 'Маған қысқа мотивация берші!' },
    { label: '🎯 Дайындық жоспары', query: 'Бүгінгі басты қадам қандай?' },
    { label: '😂 Бір әзіл', query: 'Көңіл-күй көтеретін бір қысқа әзіл айтшы!' },
    { label: '🤔 Бір сұрақ қойшы', query: 'Тарихтан маған бір сұрақ қойшы!' }
  ];

  // Auto scroll chat
  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [chatHistory, isLoading, isOpen]);

  // Perform AI action
  const handlePerformAction = (actionName: string) => {
    switch (actionName) {
      case 'show_xp':
        confetti({
          particleCount: 30,
          spread: 50,
          origin: { y: 0.85, x: 0.85 }
        });
        break;
      case 'open_flashcards':
      case 'start_feynman':
      case 'show_next_step':
        setActiveTab('ali_course');
        break;
      default:
        break;
    }
  };

  // Send message to Curator AI backend
  const handleCuratorSend = async (customMessage?: string) => {
    const textToSend = customMessage || inputText.trim();
    if (!textToSend || isLoading) return;

    setInputText('');
    setChatHistory((prev) => [
      ...prev,
      {
        sender: 'user',
        text: textToSend,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }
    ]);

    setIsLoading(true);

    try {
      const response = await apiFetch('/api/ai/curator-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userMessage: textToSend,
          userContext: {
            userName: currentUser?.name || 'Досым',
            xp: currentUser?.xp || 0,
            streak: currentUser?.streak || 1,
            activeTab,
            mistakesCount: mistakes?.length || 0,
            idleTrigger: false
          },
          chatHistory: chatHistory.slice(-4).map((h) => ({
            role: h.sender === 'ali' ? 'assistant' : 'user',
            text: h.text
          }))
        })
      });

      if (!response.ok) throw new Error('Network error');
      const data: CuratorResponse = await response.json();

      setCurrentMessage(data.message);
      setEmotion(data.emotion || 'motivation');

      setChatHistory((prev) => [
        ...prev,
        {
          sender: 'ali',
          text: data.message,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);

      if (Array.isArray(data.actions)) {
        data.actions.forEach((act) => handlePerformAction(act));
      }
    } catch {
      const fallbackMsg = 'Бауырым, мен осындамын! Сабақты тоқтатпаймыз, 140+ баллға бірге жетеміз! 🔥';
      setCurrentMessage(fallbackMsg);
      setEmotion('motivation');
      setChatHistory((prev) => [
        ...prev,
        {
          sender: 'ali',
          text: fallbackMsg,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const getEmotionBadge = (emo: CuratorResponse['emotion']) => {
    switch (emo) {
      case 'happy':
        return { badge: '🥳 Керемет!', color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30' };
      case 'funny':
        return { badge: '😄 Әзіл', color: 'text-amber-300 bg-amber-500/10 border-amber-500/30' };
      case 'angry':
        return { badge: '😤 Жалқауланба!', color: 'text-rose-400 bg-rose-500/10 border-rose-500/30' };
      case 'repeat':
        return { badge: '🔄 Қайталау', color: 'text-sky-400 bg-sky-500/10 border-sky-500/30' };
      case 'trust':
        return { badge: '💙 Сенемін', color: 'text-blue-400 bg-blue-500/10 border-blue-500/30' };
      case 'open_talk':
        return { badge: '☕ Әңгіме', color: 'text-amber-400 bg-amber-500/10 border-amber-500/30' };
      default:
        return { badge: '🔥 Сәлем!', color: 'text-amber-400 bg-amber-500/10 border-amber-500/30' };
    }
  };

  const currentBadge = getEmotionBadge(emotion);

  return (
    <>
      {/* ================= COMPACT FLOATING LAUNCHER ================= */}
      {/* Positioned clearly above mobile bottom bar (bottom-[84px]) so Мәзір and other tabs remain 100% visible and unblocked */}
      {!isOpen && (
        <div className="fixed bottom-[84px] right-3 lg:bottom-6 lg:right-6 z-40">
          <button
            onClick={() => {
              setIsOpen(true);
              setHasUnread(false);
            }}
            className="group relative flex items-center gap-2 p-1 pr-2.5 rounded-full bg-slate-900/95 hover:bg-slate-900 backdrop-blur-md border-2 border-amber-400 shadow-xl shadow-amber-500/20 hover:border-amber-300 hover:scale-105 active:scale-95 transition-all duration-200"
            title="Куратор Али — сенің жеке көмекшің"
          >
            {/* Real Avatar Photo */}
            <div className="relative w-9 h-9 sm:w-11 sm:h-11 rounded-full overflow-hidden border-2 border-amber-400 shrink-0 bg-slate-800 shadow-md">
              <img
                src="/curator_ali.jpg"
                alt="Куратор Али"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-center"
              />
              {/* Online Green Dot */}
              <div className="absolute top-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-400 border-2 border-slate-950 animate-pulse"></div>
            </div>

            <div className="text-left pr-1 hidden xs:block sm:block">
              <div className="flex items-center gap-1">
                <span className="text-[11px] sm:text-xs font-black text-amber-400">Али</span>
                <Crown className="w-2.5 h-2.5 text-amber-400 fill-amber-400" />
              </div>
              <p className="text-[9px] sm:text-[10px] text-slate-300 font-semibold leading-tight">
                Куратор
              </p>
            </div>

            {hasUnread && (
              <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping"></span>
            )}
          </button>
        </div>
      )}

      {/* ================= COMPACT EXPANDED CURATOR PANEL ================= */}
      {/* Positioned safely above mobile bottom bar (bottom-[80px]) so mobile menu stays accessible */}
      {isOpen && (
        <div className="fixed bottom-[80px] right-2 lg:bottom-6 lg:right-6 z-50 w-[calc(100vw-16px)] sm:w-[350px] max-w-[360px] bg-slate-950/95 backdrop-blur-xl border border-amber-500/40 rounded-3xl shadow-2xl flex flex-col overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-200 max-h-[68vh] sm:max-h-[78vh]">
          {/* Header */}
          <div className="bg-gradient-to-r from-slate-900 via-amber-950/30 to-slate-900 px-3 py-2 border-b border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="relative w-7 h-7 rounded-full overflow-hidden border border-amber-400 shrink-0">
                <img
                  src="/curator_ali.jpg"
                  alt="Куратор Али"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
              <div>
                <div className="flex items-center gap-1">
                  <h3 className="text-xs font-black text-white">Куратор Али</h3>
                  <span className={`text-[8.5px] font-bold px-1.5 py-0.2 rounded-full border ${currentBadge.color}`}>
                    {currentBadge.badge}
                  </span>
                </div>
                <p className="text-[9px] text-slate-400 leading-tight">
                  Жеке кураторың ☕
                </p>
              </div>
            </div>

            <button
              onClick={() => setIsOpen(false)}
              className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
              title="Жабу"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Quick Study Navigation & Status Bar */}
          <div className="p-2.5 bg-slate-900/60 border-b border-slate-800/80 flex items-center justify-between text-[11px]">
            <div className="flex items-center gap-1.5 text-slate-300">
              <span className="text-sm">🐱</span>
              <span className="font-semibold text-slate-300">Бүгінгі мақсат:</span>
              <span className="text-amber-400 font-bold">2/3</span>
            </div>

            {/* Quick links to essential tools */}
            <div className="flex items-center gap-1">
              <button
                onClick={() => {
                  setActiveTab('ali_course');
                  setIsOpen(false);
                }}
                className="px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 text-[10px] font-bold flex items-center gap-1"
                title="Сабақтарға өту"
              >
                <BookOpen className="w-2.5 h-2.5 text-amber-400" />
                <span>Сабақтар</span>
              </button>
            </div>
          </div>

          {/* Chat Feed */}
          <div className="p-3 overflow-y-auto space-y-2 max-h-[220px] min-h-[140px] text-xs">
            {chatHistory.map((item, idx) => (
              <div
                key={idx}
                className={`flex flex-col ${item.sender === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[85%] p-2.5 rounded-xl leading-relaxed text-[11.5px] ${
                    item.sender === 'user'
                      ? 'bg-amber-500 text-slate-950 font-bold rounded-tr-none'
                      : 'bg-slate-900 border border-slate-800 text-slate-200 rounded-tl-none font-medium'
                  }`}
                >
                  {item.text}
                </div>
                <span className="text-[9px] text-slate-500 mt-0.5 px-1">
                  {item.sender === 'ali' ? 'Али' : 'Сіз'} • {item.time}
                </span>
              </div>
            ))}

            {isLoading && (
              <div className="flex items-center gap-1.5 p-2 rounded-xl bg-slate-900 border border-slate-800 text-[11px] text-amber-400 font-bold w-fit animate-pulse">
                <Sparkles className="w-3.5 h-3.5 animate-spin" />
                <span>Али ойланып жатыр...</span>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Quick Prompts Chips */}
          <div className="px-2.5 py-1.5 border-t border-slate-800/80 bg-slate-950/80 overflow-x-auto flex gap-1 scrollbar-none">
            {quickChips.map((chip, i) => (
              <button
                key={i}
                disabled={isLoading}
                onClick={() => handleCuratorSend(chip.query)}
                className="px-2 py-0.5 rounded-full bg-slate-900 hover:bg-amber-500/20 hover:text-amber-300 border border-slate-800 text-slate-300 text-[10px] font-medium whitespace-nowrap transition-colors shrink-0"
              >
                {chip.label}
              </button>
            ))}
          </div>

          {/* Input Form */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleCuratorSend();
            }}
            className="p-2 border-t border-slate-800 bg-slate-900 flex items-center gap-1.5"
          >
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Алиге сұрақ немесе хабарлама..."
              disabled={isLoading}
              className="flex-1 bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-400"
            />
            <button
              type="submit"
              disabled={!inputText.trim() || isLoading}
              className="p-2 rounded-lg bg-amber-500 hover:bg-amber-400 disabled:opacity-40 text-slate-950 font-bold text-xs flex items-center justify-center transition-colors shrink-0"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>
      )}
    </>
  );
};
