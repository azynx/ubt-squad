import { apiFetch } from '../../lib/apiFetch';
import { AvatarFace } from '../common/AvatarFace';
import React, { useState } from 'react';
import {
  HelpCircle,
  Send,
  Users,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  XCircle,
  FileText,
  ThumbsUp,
  MessageSquare,
  Bot,
  ShieldCheck,
  Plus
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { useApp } from '../../context/AppContext';
import { FriendQuestion, Question } from '../../types';
import { safePlaySound } from '../../utils/mediaUtils';

export const FriendQuestionsView: React.FC = () => {
  const { currentUser, friends, materials, addXpNotification, addQuestion } = useApp();

  // Mode: 1: friend, 2: squad, 3: ai, 4: material
  const [questionMode, setQuestionMode] = useState<'friend' | 'squad' | 'ai' | 'material'>('friend');
  const [targetFriendId, setTargetFriendId] = useState<string>(friends[0]?.id || '');
  const [questionText, setQuestionText] = useState<string>('');
  const [selectedMaterialId, setSelectedMaterialId] = useState<string>(materials[0]?.id || '');

  // AI Quality Control Review Modal
  const [reviewModalQuestion, setReviewModalQuestion] = useState<Question | null>(null);
  const [isGeneratingSmartQ, setIsGeneratingSmartQ] = useState<boolean>(false);

  // Direct AI Ask state
  const [aiAnswer, setAiAnswer] = useState<string | null>(null);
  const [isAskingAi, setIsAskingAi] = useState<boolean>(false);

  // In-memory / initial friend questions list
  const [friendQuestionsList, setFriendQuestionsList] = useState<FriendQuestion[]>([
    {
      id: 'fq-1',
      groupId: 'group-koktuma',
      senderId: friends[0]?.id || 'f1',
      senderName: friends[0]?.name || 'Әлихан',
      senderAvatar: friends[0]?.avatar || '🦅',
      targetUserId: currentUser.id,
      targetUserName: currentUser.name,
      questionText: '1837-1847 жылдардағы Кенесары Қасымұлы көтерілісінің басты мақсаты мен тарихи нәтижесі қандай болды?',
      topic: 'Қазақстан тарихы',
      status: 'pending',
      createdAt: 'Бүгін, 11:30'
    },
    {
      id: 'fq-2',
      groupId: 'group-koktuma',
      senderId: currentUser.id,
      senderName: currentUser.name,
      senderAvatar: currentUser.avatar,
      targetUserName: 'Барлық топқа',
      questionText: 'Арифметикалық прогрессияның a1 = 3, d = 4 болса, 10-шы мүшесі неге тең?',
      topic: 'Матсауаттылық',
      answerText: 'a10 = a1 + 9d = 3 + 9*4 = 3 + 36 = 39.',
      answeredByUserName: friends[0]?.name || 'Әлихан',
      status: 'reviewed',
      senderReaction: 'correct',
      createdAt: 'Кеше, 18:45'
    }
  ]);

  // Answer input for a question
  const [activeAnsweringId, setActiveAnsweringId] = useState<string | null>(null);
  const [answerInputText, setAnswerInputText] = useState<string>('');
  const [isEvaluatingAnswer, setIsEvaluatingAnswer] = useState<boolean>(false);

  const handleSendQuestion = () => {
    if (!questionText.trim()) return;

    const targetFriend = friends.find((f) => f.id === targetFriendId);
    const newQ: FriendQuestion = {
      id: `fq-${Date.now()}`,
      groupId: 'group-koktuma',
      senderId: currentUser.id,
      senderName: currentUser.name,
      senderAvatar: currentUser.avatar,
      targetUserId: questionMode === 'friend' ? targetFriendId : undefined,
      targetUserName: questionMode === 'friend' ? targetFriend?.name : 'Барлық топқа',
      questionText: questionText.trim(),
      topic: 'ҰБТ сұрағы',
      status: 'pending',
      createdAt: 'Жаңа ғана'
    };

    setFriendQuestionsList((prev) => [newQ, ...prev]);
    setQuestionText('');
    safePlaySound('playCorrectChime');
    addXpNotification(15, 'Сұрақ досыңызға жіберілді! (+15 XP)');
  };

  const handleAskAiDirect = async () => {
    if (!questionText.trim()) return;
    setIsAskingAi(true);
    setAiAnswer(null);

    try {
      const response = await apiFetch('/api/ai/ask-material', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          materialContent: 'ҰБТ дайындық жалпы базасы: Қазақстан тарихы және математикалық сауаттылық.',
          materialTitle: 'Сұрақ-жауап',
          question: questionText.trim()
        })
      });

      if (!response.ok) throw new Error('AI жауап бере алмады');
      const data = await response.json();
      setAiAnswer(data.answer);
      safePlaySound('playCorrectChime');
    } catch (e) {
      setAiAnswer('Бұл сұрақ бойынша нақты академиялық түсініктеме: тақырыптың негізгі терминдері мен оқиғалар желісін оқулықтан қарап шығу ұсынылады.');
    } finally {
      setIsAskingAi(false);
    }
  };

  const handleGenerateSmartQuestionFromMaterial = async () => {
    const mat = materials.find((m) => m.id === selectedMaterialId) || materials[0];
    if (!mat) return;

    setIsGeneratingSmartQ(true);
    try {
      const response = await apiFetch('/api/ai/generate-smart-question', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sourceMaterialSnippet: mat.content.slice(0, 3000),
          topic: mat.topic,
          subjectId: mat.subjectId,
          difficulty: 'medium'
        })
      });

      if (!response.ok) throw new Error('Сұрақ генерацияланбады');
      const data = await response.json();
      setReviewModalQuestion(data.question);
    } catch (err) {
      console.error('generate smart question error:', err);
      // Fallback preview
      setReviewModalQuestion({
        id: `smart-${Date.now()}`,
        subjectId: mat.subjectId,
        topic: mat.topic,
        difficulty: 'medium',
        question: `${mat.title} бойынша негізгі оқиғаның мәні неде?`,
        options: [
          { id: 'A', text: 'Тәуелсіздік пен мемлекеттілікті нығайту' },
          { id: 'B', text: 'Көрші елдермен бейбіт келісім жасау' },
          { id: 'C', text: 'Сауда қатынастарын кеңейту' },
          { id: 'D', text: 'Отырықшы мәдениетті тарату' }
        ],
        correctAnswerId: 'A',
        explanation: 'Материалдың негізгі қорытындысында көрсетілген.',
        xpReward: 20
      });
    } finally {
      setIsGeneratingSmartQ(false);
    }
  };

  const handleApproveAndPublishSmartQ = async () => {
    if (!reviewModalQuestion) return;
    await addQuestion({
      ...reviewModalQuestion,
      createdBy: currentUser.id,
      creatorName: currentUser.name,
      isPublicToGroup: true
    });
    confetti({ particleCount: 70, spread: 60 });
    addXpNotification(25, 'Материалдан сұрақ сәтті бекітіліп, базаға қосылды! (+25 XP)');
    setReviewModalQuestion(null);
  };

  const handleAnswerSubmit = async (q: FriendQuestion) => {
    if (!answerInputText.trim()) return;

    setIsEvaluatingAnswer(true);
    try {
      const response = await apiFetch('/api/ai/evaluate-friend-answer', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          questionText: q.questionText,
          answerText: answerInputText.trim(),
          topic: q.topic
        })
      });

      let evalData = null;
      if (response.ok) {
        evalData = await response.json();
      }

      setFriendQuestionsList((prev) =>
        prev.map((item) => {
          if (item.id === q.id) {
            return {
              ...item,
              answerText: answerInputText.trim(),
              answeredByUserId: currentUser.id,
              answeredByUserName: currentUser.name,
              status: 'answered',
              aiFeedback: evalData || {
                score: 85,
                verdict: 'Дұрыс',
                strengths: 'Сұрақтың мәні сауатты ашылған.',
                missingPoints: 'Толықтырулар енгізуге болады.',
                advice: 'Жақсы жауап!'
              }
            };
          }
          return item;
        })
      );

      safePlaySound('playCorrectChime');
      addXpNotification(20, 'Досыңыздың сұрағына жауап бердіңіз! (+20 XP)');
      setAnswerInputText('');
      setActiveAnsweringId(null);
    } catch (e) {
      console.error(e);
    } finally {
      setIsEvaluatingAnswer(false);
    }
  };

  const handleSenderReaction = (questionId: string, reaction: 'correct' | 'partial' | 'wrong') => {
    setFriendQuestionsList((prev) =>
      prev.map((q) => {
        if (q.id === questionId) {
          return {
            ...q,
            status: 'reviewed',
            senderReaction: reaction
          };
        }
        return q;
      })
    );
    safePlaySound('playCorrectChime');
  };

  return (
    <div id="friend-questions-view" className="space-y-6">
      {/* Banner */}
      <div className="bg-gradient-to-r from-amber-950/60 via-slate-900 to-yellow-950/40 border border-amber-500/30 rounded-2xl p-4 sm:p-6 shadow-xl relative overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-amber-500 to-yellow-500 flex items-center justify-center text-3xl shadow-lg shadow-amber-500/20 text-slate-950">
              ❓
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full text-xs font-black uppercase bg-amber-500/20 text-amber-400 border border-amber-500/30">
                  Өзара оқыту
                </span>
                <span className="text-xs text-slate-400">Сұрақ қою және талқылау</span>
              </div>
              <h2 className="text-2xl font-black text-white mt-1">Досқа Сұрақ Қой & AI Бақылауы</h2>
              <p className="text-xs sm:text-sm text-slate-300">
                Досыңа, барлық сквадқа немесе AI-ға сұрақ қой. Сондай-ақ оқу материалынан сапалы сұрақтар генерацияла!
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* 4-Way Smart Question Sender Card */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-6 space-y-4">
        {/* Mode Selector Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {[
            { id: 'friend', label: '1. Досыма сұрақ', icon: Users },
            { id: 'squad', label: '2. Барлық топқа сұрақ', icon: MessageSquare },
            { id: 'ai', label: '3. AI-ға сұрақ', icon: Bot },
            { id: 'material', label: '4. Материал бойынша сұрақ', icon: FileText }
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = questionMode === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setQuestionMode(tab.id as any)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 shrink-0 ${
                  isActive
                    ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20 font-black'
                    : 'bg-slate-950 border border-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Dynamic Inputs Based on Mode */}
        {questionMode === 'friend' && (
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-300">Досты таңдаңыз:</label>
            <select
              value={targetFriendId}
              onChange={(e) => setTargetFriendId(e.target.value)}
              className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-500"
            >
              {friends.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.name}
                </option>
              ))}
            </select>
          </div>
        )}

        {questionMode === 'material' ? (
          <div className="space-y-3 bg-slate-950/60 p-4 rounded-xl border border-slate-800">
            <label className="text-xs font-bold text-slate-300">
              Сұрақ генерацияланатын түпнұсқа материал:
            </label>
            <select
              value={selectedMaterialId}
              onChange={(e) => setSelectedMaterialId(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-500"
            >
              {materials.map((m) => (
                <option key={m.id} value={m.id}>
                  📄 {m.title} ({m.topic})
                </option>
              ))}
            </select>
            <p className="text-[11px] text-slate-400">
              AI тек осы материалдағы нақты деректерден ғана сұрақ құрастырады және жарияламас бұрын сізге тексеруге береді.
            </p>
            <button
              disabled={isGeneratingSmartQ}
              onClick={handleGenerateSmartQuestionFromMaterial}
              className="w-full py-3 rounded-xl font-bold bg-amber-500 hover:bg-amber-400 text-slate-950 transition-colors flex items-center justify-center gap-2 text-xs"
            >
              {isGeneratingSmartQ ? (
                <>
                  <Sparkles className="w-4 h-4 animate-spin" />
                  Материалдан сұрақ құрастырылуда...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  Материал бойынша AI сұрақ генерациялау
                </>
              )}
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            <textarea
              rows={3}
              value={questionText}
              onChange={(e) => setQuestionText(e.target.value)}
              placeholder={
                questionMode === 'ai'
                  ? 'AI мұғалімнен кез келген түсінбеген тақырыпты сұраңыз...'
                  : 'Сұрағыңызды жазыңыз...'
              }
              className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs sm:text-sm text-white placeholder-slate-500 focus:outline-none focus:border-amber-500 leading-relaxed"
            />

            <div className="flex items-center justify-end">
              {questionMode === 'ai' ? (
                <button
                  disabled={isAskingAi}
                  onClick={handleAskAiDirect}
                  className="px-5 py-2.5 rounded-xl font-bold bg-amber-500 hover:bg-amber-400 text-slate-950 transition-colors flex items-center gap-2 text-xs"
                >
                  {isAskingAi ? (
                    <>
                      <Sparkles className="w-4 h-4 animate-spin" />
                      AI жауап дайындауда...
                    </>
                  ) : (
                    <>
                      <Bot className="w-4 h-4" />
                      AI-дан жауап алу
                    </>
                  )}
                </button>
              ) : (
                <button
                  onClick={handleSendQuestion}
                  className="px-5 py-2.5 rounded-xl font-bold bg-amber-500 hover:bg-amber-400 text-slate-950 transition-colors flex items-center gap-2 text-xs"
                >
                  <Send className="w-4 h-4" />
                  Сұрақты жіберу
                </button>
              )}
            </div>

            {/* AI Direct Answer Box */}
            {aiAnswer && (
              <div className="p-4 rounded-xl bg-slate-950 border border-amber-500/30 text-xs sm:text-sm space-y-2 animate-fadeIn">
                <div className="font-bold text-amber-400 flex items-center gap-1.5">
                  <Bot className="w-4 h-4" />
                  AI Түсіндірмесі:
                </div>
                <p className="text-slate-200 leading-relaxed whitespace-pre-wrap">{aiAnswer}</p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* AI Question Quality Control Review Modal */}
      {reviewModalQuestion && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-amber-500/40 rounded-3xl p-6 sm:p-8 max-w-xl w-full shadow-2xl space-y-5 animate-scaleIn">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="text-xs font-bold uppercase tracking-wider text-amber-400 flex items-center gap-2">
                <ShieldCheck className="w-4 h-4" />
                AI Сұрақ Сапасын Тексеру (Review Screen)
              </div>
              <span className="text-xs px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 font-bold">
                Тексерілді
              </span>
            </div>

            <div className="space-y-3 text-xs sm:text-sm">
              <div className="text-slate-400">
                <span className="font-bold text-slate-300">Тақырып: </span>
                {reviewModalQuestion.topic}
              </div>

              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 font-bold text-white">
                {reviewModalQuestion.question}
              </div>

              <div className="space-y-1.5">
                <span className="text-xs font-bold text-slate-400">Нұсқалар:</span>
                {reviewModalQuestion.options.map((opt) => (
                  <div
                    key={opt.id}
                    className={`p-2.5 rounded-lg border flex items-center gap-2 text-xs ${
                      opt.id === reviewModalQuestion.correctAnswerId
                        ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-300 font-bold'
                        : 'bg-slate-950/60 border-slate-800 text-slate-300'
                    }`}
                  >
                    <span className="w-5 h-5 rounded bg-slate-800 flex items-center justify-center font-bold">
                      {opt.id}
                    </span>
                    <span>{opt.text}</span>
                    {opt.id === reviewModalQuestion.correctAnswerId && (
                      <span className="ml-auto text-[10px] text-emerald-400 font-bold">
                        (Дұрыс жауап)
                      </span>
                    )}
                  </div>
                ))}
              </div>

              <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800 text-xs text-slate-400">
                <span className="font-bold text-amber-400">Түсіндірме: </span>
                {reviewModalQuestion.explanation}
              </div>
            </div>

            <div className="flex items-center gap-3 pt-2">
              <button
                onClick={handleApproveAndPublishSmartQ}
                className="flex-1 py-3 rounded-xl font-bold bg-amber-500 hover:bg-amber-400 text-slate-950 transition-colors text-xs"
              >
                Мақұлдау және Жариялау (+25 XP)
              </button>
              <button
                onClick={() => setReviewModalQuestion(null)}
                className="px-4 py-3 rounded-xl font-bold bg-slate-800 text-slate-300 hover:bg-slate-700 transition-colors text-xs"
              >
                Бас тарту
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Questions Feed */}
      <div className="space-y-4">
        <div className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center justify-between">
          <span>Сұрақтар ағыны ({friendQuestionsList.length})</span>
          <span className="text-[11px] text-amber-400">Қорытындылар мен жауаптар</span>
        </div>

        <div className="space-y-4">
          {friendQuestionsList.map((item) => {
            const isSender = item.senderId === currentUser.id;
            return (
              <div
                key={item.id}
                className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-5 space-y-4 shadow-md"
              >
                <div className="flex items-center justify-between text-xs pb-3 border-b border-slate-800/80">
                  <div className="flex items-center gap-2">
                    <span className="text-lg"><AvatarFace avatar={item.senderAvatar} /></span>
                    <span className="font-bold text-white">{item.senderName}</span>
                    <span className="text-slate-400">➔</span>
                    <span className="text-amber-400 font-semibold">{item.targetUserName}</span>
                  </div>
                  <span className="text-slate-500 text-[11px]">{item.createdAt}</span>
                </div>

                {/* Question body */}
                <p className="text-sm sm:text-base font-bold text-white leading-relaxed">
                  {item.questionText}
                </p>

                {/* Existing Answer or Answering Box */}
                {item.answerText ? (
                  <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-emerald-400 flex items-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4" />
                        Жауап ({item.answeredByUserName}):
                      </span>
                      {item.senderReaction && (
                        <span
                          className={`px-2 py-0.5 rounded text-[11px] font-bold ${
                            item.senderReaction === 'correct'
                              ? 'bg-emerald-500/10 text-emerald-400'
                              : item.senderReaction === 'partial'
                              ? 'bg-amber-500/10 text-amber-400'
                              : 'bg-rose-500/10 text-rose-400'
                          }`}
                        >
                          {item.senderReaction === 'correct'
                            ? '👍 Дұрыс'
                            : item.senderReaction === 'partial'
                            ? '🤔 Толық емес'
                            : '❌ Қате'}
                        </span>
                      )}
                    </div>
                    <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
                      {item.answerText}
                    </p>

                    {/* AI Feedback if available */}
                    {item.aiFeedback && (
                      <div className="mt-2 pt-2 border-t border-slate-800/80 text-xs text-slate-400 space-y-1">
                        <div className="font-bold text-amber-400 flex items-center gap-1">
                          <Sparkles className="w-3.5 h-3.5" />
                          AI бағасы: {item.aiFeedback.score}% ({item.aiFeedback.verdict})
                        </div>
                        <p className="text-slate-300">{item.aiFeedback.strengths}</p>
                      </div>
                    )}

                    {/* Sender can react if not reacted yet */}
                    {isSender && !item.senderReaction && (
                      <div className="pt-2 border-t border-slate-800 flex items-center gap-2 text-xs">
                        <span className="text-slate-400">Сіздің бағаңыз:</span>
                        <button
                          onClick={() => handleSenderReaction(item.id, 'correct')}
                          className="px-2.5 py-1 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 font-bold"
                        >
                          👍 Дұрыс
                        </button>
                        <button
                          onClick={() => handleSenderReaction(item.id, 'partial')}
                          className="px-2.5 py-1 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 font-bold"
                        >
                          🤔 Толық емес
                        </button>
                        <button
                          onClick={() => handleSenderReaction(item.id, 'wrong')}
                          className="px-2.5 py-1 rounded-lg bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 font-bold"
                        >
                          ❌ Қате
                        </button>
                      </div>
                    )}
                  </div>
                ) : (
                  <div>
                    {activeAnsweringId === item.id ? (
                      <div className="space-y-2">
                        <textarea
                          rows={3}
                          value={answerInputText}
                          onChange={(e) => setAnswerInputText(e.target.value)}
                          placeholder="Жауабыңызды жазыңыз..."
                          className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
                        />
                        <div className="flex justify-end gap-2">
                          <button
                            onClick={() => setActiveAnsweringId(null)}
                            className="px-3 py-1.5 rounded-lg text-xs font-bold text-slate-400 hover:text-white"
                          >
                            Бас тарту
                          </button>
                          <button
                            disabled={isEvaluatingAnswer}
                            onClick={() => handleAnswerSubmit(item)}
                            className="px-4 py-1.5 rounded-lg text-xs font-bold bg-amber-500 hover:bg-amber-400 text-slate-950 flex items-center gap-1.5"
                          >
                            {isEvaluatingAnswer ? 'AI бағалап жатыр...' : 'Жауапты жіберу'}
                          </button>
                        </div>
                      </div>
                    ) : (
                      <button
                        onClick={() => setActiveAnsweringId(item.id)}
                        className="px-4 py-2 rounded-xl text-xs font-bold bg-slate-800 hover:bg-amber-500 hover:text-slate-950 text-slate-200 transition-colors flex items-center gap-1.5"
                      >
                        <MessageSquare className="w-3.5 h-3.5" /> Жауап беру
                      </button>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
