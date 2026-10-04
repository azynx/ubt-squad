import React, { useState } from 'react';
import {
  Send,
  Sparkles,
  CheckCircle2,
  Clock,
  MessageSquare,
  HelpCircle,
  Play
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { QuizModal } from './QuizModal';
import { Question } from '../types';

export const FriendChallenges: React.FC = () => {
  const {
    challenges,
    questions,
    friends,
    currentUser,
    sendQuestionToFriend,
    resolveChallenge
  } = useApp();

  const [selectedFriendId, setSelectedFriendId] = useState(friends[0]?.id || '');
  const [selectedQuestionId, setSelectedQuestionId] = useState(questions[0]?.id || '');
  const [personalNote, setPersonalNote] = useState('');
  const [isSentSuccess, setIsSentSuccess] = useState(false);

  // Active challenge solving modal
  const [activeQuiz, setActiveQuiz] = useState<Question[] | null>(null);
  const [activeChallengeId, setActiveChallengeId] = useState<string | null>(null);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFriendId || !selectedQuestionId) return;

    sendQuestionToFriend(selectedQuestionId, selectedFriendId, personalNote);
    setPersonalNote('');
    setIsSentSuccess(true);
    setTimeout(() => setIsSentSuccess(false), 2500);
  };

  const handleSolveChallenge = (challengeId: string, questionId: string) => {
    const q = questions.find((item) => item.id === questionId);
    if (q) {
      setActiveChallengeId(challengeId);
      setActiveQuiz([q]);
    }
  };

  return (
    <div className="space-y-6 pb-12 animate-in fade-in duration-300">
      {/* Header */}
      <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-sky-950/40 via-slate-900 to-slate-900 border border-sky-500/20 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="text-3xl">🧠</span>
            <span className="px-2.5 py-0.5 rounded-lg bg-sky-500/10 text-sky-400 font-bold text-xs uppercase tracking-wider border border-sky-500/20">
              Сквад челленджі
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white">Досқа сұрақ жіберу</h1>
          <p className="text-sm text-slate-300 mt-1 max-w-xl">
            Өзіңіз қиналған немесе ерекше қақпан сұрақты сквад досыңызға жіберіңіз. Бірге талдау — ең мықты тәсіл!
          </p>
        </div>

        <div className="p-3.5 rounded-2xl bg-slate-800/80 border border-slate-700 text-xs text-amber-400 font-bold flex items-center gap-2">
          <Sparkles className="w-4 h-4" />
          <span>Әрбір шешілген тапсырма үшін: +40 XP</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Col: Send new challenge form */}
        <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 shadow-xl space-y-4">
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <Send className="w-4 h-4 text-sky-400" />
            <span>Жаңа тапсырма бағыттау</span>
          </h3>

          <form onSubmit={handleSend} className="space-y-3.5">
            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1">
                1. Қай досқа жібересіз?
              </label>
              <select
                value={selectedFriendId}
                onChange={(e) => setSelectedFriendId(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white focus:outline-none focus:border-sky-500"
              >
                {friends.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.avatar} {f.name} ({f.accuracy}% дәлдік)
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1">
                2. Сұрақты таңдаңыз
              </label>
              <select
                value={selectedQuestionId}
                onChange={(e) => setSelectedQuestionId(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white focus:outline-none focus:border-sky-500 truncate"
              >
                {questions.map((q) => (
                  <option key={q.id} value={q.id}>
                    [{q.subjectId === 'history' ? 'Тарих' : 'Матсауат'}] {q.topic} — {q.question.slice(0, 45)}...
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1">
                3. Досқа арнайы хат / ескертпе
              </label>
              <textarea
                rows={3}
                value={personalNote}
                onChange={(e) => setPersonalNote(e.target.value)}
                placeholder="Мысалы: «@Daniyar, мына пайыз есебін шығарып көрші, өте қызық 👇»"
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-sky-500"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-xs shadow-lg shadow-sky-500/20 flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Тапсырманы жіберу (+15 XP)</span>
            </button>

            {isSentSuccess && (
              <div className="p-3 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs text-center font-bold animate-in fade-in duration-150">
                Тапсырма сәтті бағытталды! ✅
              </div>
            )}
          </form>
        </div>

        {/* Right 2 Cols: Challenges Feed / List */}
        <div className="lg:col-span-2 p-6 rounded-3xl bg-slate-900 border border-slate-800 shadow-xl space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-amber-400" />
              <span>Сквад челлендждер тарихы</span>
            </h3>
            <span className="text-xs text-slate-400">{challenges.length} тапсырма</span>
          </div>

          <div className="space-y-3">
            {challenges.length === 0 ? (
              <p className="text-xs text-slate-500 py-6 text-center">Әзірге ешқандай тапсырма жіберілмеген.</p>
            ) : (
              challenges.map((ch) => {
                const q = questions.find((item) => item.id === ch.questionId);
                const isResolved = ch.status === 'solved';
                const recipient = friends.find((f) => f.id === ch.toMemberId)?.name || (ch.toMemberId === currentUser.id ? `${currentUser.name} (Сіз)` : 'Сквад досы');

                return (
                  <div
                    key={ch.id}
                    className={`p-4 sm:p-5 rounded-2xl border transition-all space-y-3 ${
                      isResolved
                        ? 'bg-slate-800/40 border-slate-800 opacity-80'
                        : 'bg-slate-800/80 border-sky-500/30 shadow-md'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 text-xs">
                        <span className="font-bold text-white">
                          {ch.fromMemberName} → {recipient}
                        </span>
                        <span className="text-slate-600">•</span>
                        <span className="text-slate-400">{ch.solvedAt || 'Бүгін'}</span>
                      </div>

                      {isResolved ? (
                        <span className="px-2.5 py-0.5 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 text-[11px] font-bold flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3" />
                          <span>Орындалды</span>
                        </span>
                      ) : (
                        <span className="px-2.5 py-0.5 rounded-lg bg-amber-500/10 text-amber-300 border border-amber-500/30 text-[11px] font-bold flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          <span>Күтілуде</span>
                        </span>
                      )}
                    </div>

                    {/* Personal message note */}
                    {ch.note && (
                      <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-700/60 text-xs text-amber-300 italic">
                        💬 «{ch.note}»
                      </div>
                    )}

                    {/* Question summary */}
                    {q && (
                      <div className="text-xs text-slate-200">
                        <p className="font-bold text-sky-400 mb-0.5">
                          {q.subjectId === 'history' ? '🇰🇿 Қазақстан тарихы' : '🧮 Матсауат'} • {q.topic}:
                        </p>
                        <p className="text-slate-300 line-clamp-2">{q.question}</p>
                      </div>
                    )}

                    {/* Action */}
                    {!isResolved && (
                      <div className="pt-1 flex items-center justify-end">
                        <button
                          onClick={() => handleSolveChallenge(ch.id, ch.questionId)}
                          className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
                        >
                          <Play className="w-3.5 h-3.5 fill-slate-950" />
                          <span>Тапсырманы шешу (+40 XP)</span>
                        </button>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>

      {/* Solving Quiz Modal */}
      {activeQuiz && (
        <QuizModal
          questions={activeQuiz}
          title="🧠 Достың сынақ тапсырмасы"
          onClose={() => {
            if (activeChallengeId) resolveChallenge(activeChallengeId);
            setActiveQuiz(null);
            setActiveChallengeId(null);
          }}
        />
      )}
    </div>
  );
};
