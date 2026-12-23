import { useShellLanguage } from './shell/navigation';
import React, { useState } from 'react';
import {
  Send,
  CheckCircle2,
  Clock,
  MessageSquare,
  HelpCircle,
  Play
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { QuizModal } from './QuizModal';
import { Question } from '../types';

export const FriendChallenges = ({selected: selectedFriendId, select}: {selected: string; select: (id: string) => void}) => {
  const [lang] = useShellLanguage();
  const ru = lang === 'ru';
  const {
    challenges,
    questions,
    friends,
    currentUser,
    sendQuestionToFriend,
    resolveChallenge
  } = useApp();

  const [questionId, setSelectedQuestionId] = useState('');
  const selectedQuestionId = questions.find(q => q.id === questionId)?.id || questions[0]?.id || '';
  const [copyId, setCopyId] = useState('');
  const [manual, setManual] = useState<{id: string; text: string} | null>(null);
  async function copyQuestion(id: string, q: Question, note: string) {
    const text = [note, q.question || q.questionText, ...q.options.map((opt, i) => String.fromCharCode(65 + i) + '. ' + opt.text)].filter(Boolean).join('\n');
    try {
      await navigator.clipboard.writeText(text);
      setManual(null);
      setCopyId(id);
    } catch { setManual({id, text}); }
  }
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
      <p className="crew-note">{ru ? 'Задания сохраняются только в этом сеансе. Друг не получит уведомление.' : 'Тапсырмалар тек осы сеанста сақталады. Досыңа хабарлама бармайды.'}</p>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Col: Send new challenge form */}
        <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 shadow-xl space-y-4">
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <Send className="w-4 h-4 text-sky-400" />
            <span>{ru ? 'Новое задание' : 'Жаңа тапсырма бағыттау'}</span>
          </h3>

          {!friends.length ? <p className="crew-note">{ru ? 'Пригласи друга по коду на вкладке «Команда».' : '«Команда» бөліміндегі кодпен досыңды шақыр.'}</p> :
          <form onSubmit={handleSend} className="space-y-3.5">
            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1">
                {ru ? '1. Выбери друга' : '1. Қай досқа жібересіз?'}
              </label>
              <select
                value={selectedFriendId}
                onChange={(e) => select(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white focus:outline-none focus:border-sky-500"
              >
                {friends.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.name} ({f.accuracy}% дәлдік)
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1">
                {ru ? '2. Выбери вопрос' : '2. Сұрақты таңдаңыз'}
              </label>
              <select
                value={selectedQuestionId}
                onChange={(e) => setSelectedQuestionId(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white focus:outline-none focus:border-sky-500 truncate"
              >
                {questions.map((q) => (
                  <option key={q.id} value={q.id}>
                    [{q.subjectId === 'history' ? 'Тарих' : 'Матсауат'}] {q.topic} — {(q.question || q.questionText || '').slice(0, 45)}...
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1">
                {ru ? '3. Комментарий' : '3. Досқа арнайы хат / ескертпе'}
              </label>
              <textarea
                rows={3}
                value={personalNote}
                onChange={(e) => setPersonalNote(e.target.value)}
                placeholder={ru ? "На что обратить внимание?" : "Неге назар аударған жөн?"}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-sky-500"
              />
            </div>

            <button
              type="submit" disabled={!selectedQuestionId || !selectedFriendId}
              className="w-full py-3 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-xs shadow-lg shadow-sky-500/20 flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{ru ? 'Создать задание' : 'Тапсырма құру'}</span>
            </button>

            {isSentSuccess && (
              <div className="p-3 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs text-center font-bold animate-in fade-in duration-150">
                {ru ? 'Задание создано' : 'Тапсырма құрылды'}
              </div>
            )}
          </form>}
        </div>

        {/* Right 2 Cols: Challenges Feed / List */}
        <div className="lg:col-span-2 p-6 rounded-3xl bg-slate-900 border border-slate-800 shadow-xl space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-amber-400" />
              <span>{ru ? 'Мои задания' : 'Сквад челлендждер тарихы'}</span>
            </h3>
            <span className="text-xs text-slate-400">{challenges.length}</span>
          </div>

          <div className="space-y-3">
            {challenges.length === 0 ? (
              <p className="text-sm text-slate-300 py-6 text-center">{ru ? 'Здесь появятся твои задания.' : 'Әзірге ешқандай тапсырма жіберілмеген.'}</p>
            ) : (
              challenges.map((ch) => {
                const q = questions.find((item) => item.id === ch.questionId);
                const isResolved = ch.status === 'completed';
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
                          <span>{ru ? 'Выполнено' : 'Орындалды'}</span>
                        </span>
                      ) : (
                        <span className="px-2.5 py-0.5 rounded-lg bg-amber-500/10 text-amber-300 border border-amber-500/30 text-[11px] font-bold flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          <span>{ru ? 'В работе' : 'Күтілуде'}</span>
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
                        <p className="text-slate-300 line-clamp-2">{q.question || q.questionText}</p>
                      </div>
                    )}

                    {q && <button type="button" className="text-sm font-bold underline" onClick={() => copyQuestion(ch.id, q, ch.note)}>
                      {copyId === ch.id ? (ru ? 'Скопировано' : 'Көшірілді') : (ru ? 'Скопировать для друга' : 'Досыңа жіберу үшін көшіру')}
                    </button>}
                    {manual?.id === ch.id && <textarea readOnly value={manual.text} onFocus={e => e.target.select()} className="w-full" />}
                    {/* Action */}
                    {!isResolved && (
                      <div className="pt-1 flex items-center justify-end">
                        <button
                          onClick={() => handleSolveChallenge(ch.id, ch.questionId)}
                          className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
                        >
                          <Play className="w-3.5 h-3.5 fill-slate-950" />
                          <span>{ru ? 'Решить задание' : 'Тапсырманы шешу'}</span>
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
          title={ru ? 'Задание сквада' : 'Сквад тапсырмасы'}
          onFinish={() => {
            if (activeChallengeId) resolveChallenge(activeChallengeId);
          }}
          onClose={() => {
            setActiveQuiz(null);
            setActiveChallengeId(null);
          }}
        />
      )}
    </div>
  );
};
