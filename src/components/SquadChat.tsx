import React, { useState } from 'react';
import { AvatarFace } from './common/AvatarFace';
import {
  Send,
  MessageSquare,
  Sparkles,
  Users,
  Smile
} from 'lucide-react';
import { useApp } from '../context/AppContext';

export const SquadChat: React.FC = () => {
  const { chatMessages, sendChatMessage, currentUser, setActiveTab } = useApp();
  const [inputText, setInputText] = useState('');

  const quickPrompts = [
    'Бүгін кім 20 есеп шығарады? 🔥',
    'Қазақстан тарихынан бірге тест тапсырайық! 🇰🇿',
    'Пайыз тақырыбын кім жақсы түсіндіре алады? 🤔',
    'Помодоро бөлмесіне қосылыңдар, бірге оқиық! ⏱'
  ];

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;
    sendChatMessage(inputText);
    setInputText('');
  };

  const handleQuickPrompt = (prompt: string) => {
    sendChatMessage(prompt);
  };

  return (
    <div className="space-y-6 pb-12 animate-in fade-in duration-300">
      {/* Header */}
      <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-slate-900 via-slate-900 to-amber-950/30 border border-slate-800 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="text-3xl">💬</span>
            <span className="px-2.5 py-0.5 rounded-lg bg-amber-500/10 text-amber-400 font-bold text-xs uppercase tracking-wider border border-amber-500/20">
              Сквад чаты
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white">Сквад ортасы</h1>
          <p className="text-sm text-slate-300 mt-1 max-w-xl">
            Тек біздің шағын топқа арналған жабық чат. Бір-бірімізді жігерлендіріп, сұрақтар мен нәтижелерді талқылаймыз.
          </p>
        </div>

        <div className="p-3.5 rounded-2xl bg-slate-800/80 border border-slate-700 text-xs text-slate-300 flex items-center gap-2 shrink-0">
          <Users className="w-4 h-4 text-emerald-400" />
          <span>Бүкіл сквад онлайн</span>
        </div>
      </div>

      {/* Quick Study Prompts */}
      <div className="space-y-1.5">
        <p className="text-xs font-semibold text-slate-400 px-1">Жылдам хабарламалар:</p>
        <div className="flex items-center gap-2 overflow-x-auto pb-2">
          {quickPrompts.map((p, idx) => (
            <button
              key={idx}
              onClick={() => handleQuickPrompt(p)}
              className="px-3.5 py-2 rounded-xl bg-slate-800/80 hover:bg-amber-500 hover:text-slate-950 border border-slate-700 text-slate-300 text-xs font-medium whitespace-nowrap transition-colors"
            >
              {p}
            </button>
          ))}
        </div>
      </div>

      {/* Chat Messages Box */}
      <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 shadow-xl flex flex-col h-[520px]">
        {/* Messages List */}
        <div className="flex-1 overflow-y-auto space-y-3.5 pr-2">
          {chatMessages.map((msg) => {
            const isMe = msg.senderId === currentUser.id;
            const isStudyRoomInvite = msg.text.includes('Study Room ашты!') || msg.text.includes('Room code:');
            const codeMatch = msg.text.match(/Room code:\s*([A-Za-z0-9_-]+)/i) || msg.text.match(/\[Қосылу:\s*([A-Za-z0-9_-]+)\]/i);
            const extractedCode = codeMatch ? codeMatch[1] : null;

            return (
              <div
                key={msg.id}
                className={`flex gap-3 items-start ${isMe ? 'flex-row-reverse' : ''}`}
              >
                <div className="w-9 h-9 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center text-xl shrink-0">
                  <AvatarFace avatar={msg.senderAvatar} fill />
                </div>

                <div
                  className={`max-w-md p-3.5 rounded-2xl text-xs space-y-2 ${
                    isStudyRoomInvite
                      ? 'bg-gradient-to-br from-amber-950/60 to-slate-900 border-2 border-amber-500/60 text-white shadow-xl'
                      : isMe
                      ? 'bg-amber-500 text-slate-950 font-medium rounded-tr-none shadow-md'
                      : 'bg-slate-800/80 border border-slate-700/80 text-slate-200 rounded-tl-none'
                  }`}
                >
                  <div className="flex items-center justify-between gap-3 text-[10px]">
                    <span className={`font-bold ${isStudyRoomInvite ? 'text-amber-400' : isMe ? 'text-slate-950' : 'text-amber-400'}`}>
                      {msg.senderName}
                    </span>
                    <span className={isMe && !isStudyRoomInvite ? 'text-slate-800' : 'text-slate-400'}>
                      {msg.timestamp}
                    </span>
                  </div>

                  {isStudyRoomInvite ? (
                    <div className="space-y-2.5">
                      <div className="flex items-center gap-2">
                        <span className="text-2xl">🎓</span>
                        <div>
                          <h4 className="font-extrabold text-xs text-white">
                            {msg.senderName} Study Room ашты!
                          </h4>
                          <p className="text-[11px] text-amber-300">«Бірге оқуға қосыл»</p>
                        </div>
                      </div>

                      {extractedCode && (
                        <div className="px-2.5 py-1 rounded-lg bg-slate-950/80 border border-amber-500/30 flex items-center justify-between">
                          <span className="text-[10px] text-slate-400">Бөлме коды:</span>
                          <span className="font-mono font-black text-amber-400 text-xs">
                            {extractedCode}
                          </span>
                        </div>
                      )}

                      <button
                        onClick={() => {
                          if (extractedCode) {
                            localStorage.setItem('active_study_room_id', extractedCode);
                          }
                          setActiveTab('study');
                        }}
                        className="w-full py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs flex items-center justify-center gap-1.5 shadow-md shadow-amber-500/20 transition-all transform active:scale-95"
                      >
                        <span>Қосылу 🚀</span>
                      </button>
                    </div>
                  ) : (
                    <p className="leading-relaxed whitespace-pre-wrap">{msg.text}</p>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Send Input */}
        <form onSubmit={handleSend} className="pt-4 border-t border-slate-800 flex gap-2">
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Сквад достарына хабарлама жазыңыз..."
            className="flex-1 px-4 py-3 rounded-2xl bg-slate-800 border border-slate-700 text-xs sm:text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-500"
          />
          <button
            type="submit"
            disabled={!inputText.trim()}
            className="px-5 py-3 rounded-2xl bg-amber-500 hover:bg-amber-400 disabled:opacity-40 text-slate-950 font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Send className="w-4 h-4" />
            <span className="hidden sm:inline">Жіберу</span>
          </button>
        </form>
      </div>
    </div>
  );
};
