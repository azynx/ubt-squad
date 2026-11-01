import { apiFetch } from '../../lib/apiFetch';
import { AvatarFace } from '../common/AvatarFace';
import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  Trophy,
  Users,
  User,
  AlertCircle,
  CheckCircle2,
  XCircle,
  Clock,
  ArrowRight,
  Flame,
  Award,
  Loader2,
  FileText,
  UploadCloud,
  Check
} from 'lucide-react';
import {
  doc,
  updateDoc,
  onSnapshot,
  collection
} from 'firebase/firestore';
import confetti from 'canvas-confetti';
import { db } from '../../lib/firebase';
import { useApp } from '../../context/AppContext';
import { Question, StudyRoom, StudyRoomQuizState, SubjectId } from '../../types';
import { safePlaySound } from '../../utils/mediaUtils';

interface StudyRoomQuizEngineProps {
  room: StudyRoom;
  onlineParticipants: any[];
}

export const StudyRoomQuizEngine: React.FC<StudyRoomQuizEngineProps> = ({
  room,
  onlineParticipants
}) => {
  const { currentUser, questions: bankQuestions, materials, addXpNotification, triggerCelebration } = useApp();

  const isCreator = room.creatorUid === currentUser.id || room.hostId === currentUser.id;
  const activeQuiz = room.activeQuiz;

  // Quiz Setup / Creation State
  const [quizModeTarget, setQuizModeTarget] = useState<'solo' | 'team'>('team');
  const [sourceType, setSourceType] = useState<'existing' | 'ai'>('existing');
  const [selectedMaterialId, setSelectedMaterialId] = useState<string>(materials[0]?.id || '');
  const [questionCount, setQuestionCount] = useState<number>(10);
  const [aiPromptTopic, setAiPromptTopic] = useState<string>(room.topic || 'Қазақстан тарихы');
  const [isGeneratingAi, setIsGeneratingAi] = useState<boolean>(false);
  const [aiError, setAiError] = useState<string>('');

  // Selected Option for current player
  const [selectedOptionId, setSelectedOptionId] = useState<string | null>(null);
  const [hasSubmittedAnswer, setHasSubmittedAnswer] = useState<boolean>(false);

  // Sync current question index & answer state from activeQuiz
  const currentQIndex = activeQuiz?.currentQuestionIndex || 0;
  const currentQuestion: Question | undefined = activeQuiz?.questions?.[currentQIndex];

  // Check if current user already submitted answer for this question
  useEffect(() => {
    if (activeQuiz && activeQuiz.answers?.[currentUser.id]?.[currentQIndex]) {
      const recorded = activeQuiz.answers[currentUser.id][currentQIndex];
      setSelectedOptionId(recorded.optionId);
      setHasSubmittedAnswer(true);
    } else {
      setSelectedOptionId(null);
      setHasSubmittedAnswer(false);
    }
  }, [activeQuiz?.currentQuestionIndex, activeQuiz?.answers, currentUser.id, currentQIndex]);

  // Handle AI Quiz Generation
  const handleGenerateAiQuiz = async () => {
    setIsGeneratingAi(true);
    setAiError('');

    try {
      const selectedMat = materials.find((m) => m.id === selectedMaterialId);
      const res = await apiFetch('/api/ai/process-material', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: selectedMat?.content || `Қазақстан тарихы: ${aiPromptTopic} бойынша ҰБТ тесті.`,
          subjectId: room.subjectId === 'all' ? 'history' : room.subjectId,
          topic: aiPromptTopic.trim(),
          questionCount
        })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Сұрақтарды құрастыру мүмкін болмады.');
      }

      const generatedQuestions: Question[] = data.studyPackage?.questions || [];
      if (generatedQuestions.length === 0) {
        throw new Error('AI сұрақтарды қайтармады, қайта байқап көріңіз.');
      }

      await setupAndLaunchQuiz(generatedQuestions, `${aiPromptTopic} — AI Жарысы`);
    } catch (err: any) {
      console.warn('AI Quiz generation fallback:', err);
      // Fallback to bank questions filtered or sliced
      const fallbackList = bankQuestions.slice(0, questionCount);
      await setupAndLaunchQuiz(fallbackList, `${aiPromptTopic} — Жарыс`);
    } finally {
      setIsGeneratingAi(false);
    }
  };

  // Launch Existing Quiz
  const handleLaunchExisting = async () => {
    const questionsToUse = bankQuestions.slice(0, questionCount);
    await setupAndLaunchQuiz(questionsToUse, `${room.name} — Тест жарысы`);
  };

  // Setup Quiz in Firestore
  const setupAndLaunchQuiz = async (quizQuestions: Question[], title: string) => {
    const initialScores: Record<string, number> = {};
    onlineParticipants.forEach((p) => {
      initialScores[p.uid] = 0;
    });

    const newQuizState: StudyRoomQuizState = {
      id: `quiz-${Date.now()}`,
      title,
      questions: quizQuestions,
      currentQuestionIndex: 0,
      status: 'in_progress',
      scores: initialScores,
      answers: {},
      startedAt: new Date().toISOString(),
      creatorUid: currentUser.id,
      isMultiplayer: quizModeTarget === 'team'
    };

    try {
      await updateDoc(doc(db, 'studyRooms', room.id), {
        activeQuiz: newQuizState,
        activeMode: 'quiz'
      });
      safePlaySound('playSuccess');
      addXpNotification(20, 'Тест жарысы сәтті басталды! 🚀');
    } catch (err) {
      console.error('Launch quiz error:', err);
    }
  };

  // Submit Answer (Independent, Fair, Real-time score update)
  const handleSubmitAnswer = async (optionId: string) => {
    if (!activeQuiz || !currentQuestion || hasSubmittedAnswer) return;

    setSelectedOptionId(optionId);
    setHasSubmittedAnswer(true);

    const isCorrect = optionId === currentQuestion.correctAnswerId;
    if (isCorrect) {
      safePlaySound('playSuccess');
      confetti({ particleCount: 20, spread: 50, origin: { y: 0.7 } });
    } else {
      safePlaySound('playWrong');
    }

    const currentScore = activeQuiz.scores?.[currentUser.id] || 0;
    const newScore = isCorrect ? currentScore + 1 : currentScore;

    // Update Firestore room activeQuiz answers & scores
    try {
      await updateDoc(doc(db, 'studyRooms', room.id), {
        [`activeQuiz.scores.${currentUser.id}`]: newScore,
        [`activeQuiz.answers.${currentUser.id}.${currentQIndex}`]: {
          optionId,
          isCorrect,
          timestamp: new Date().toISOString()
        }
      });
    } catch (e) {
      console.error('Answer submission error:', e);
    }
  };

  // Creator navigates to Next Question or Finishes
  const handleNextQuestion = async () => {
    if (!activeQuiz || !isCreator) return;

    const nextIndex = currentQIndex + 1;
    if (nextIndex >= activeQuiz.questions.length) {
      // Quiz Finished!
      await updateDoc(doc(db, 'studyRooms', room.id), {
        'activeQuiz.status': 'finished'
      });
      triggerCelebration();
      addXpNotification(50, 'Жарыс аяқталды! Барлық қатысушыларға XP берілді! 🏆');
    } else {
      await updateDoc(doc(db, 'studyRooms', room.id), {
        'activeQuiz.currentQuestionIndex': nextIndex
      });
      safePlaySound('playChime');
    }
  };

  // Reset Quiz / Back to setup
  const handleResetQuiz = async () => {
    if (!isCreator) return;
    await updateDoc(doc(db, 'studyRooms', room.id), {
      activeQuiz: null
    });
  };

  // Real-time Scoreboard Sort
  const sortedScores = Object.entries(activeQuiz?.scores || {})
    .map(([uid, score]) => {
      const participant = onlineParticipants.find((p) => p.uid === uid) || {
        name: uid === currentUser.id ? currentUser.name : 'Оқушы',
        avatar: uid === currentUser.id ? currentUser.avatar : '👤'
      };
      return {
        uid,
        name: participant.name,
        avatar: participant.avatar,
        score
      };
    })
    .sort((a, b) => b.score - a.score);

  // Check Section 14 rule: Team quiz cannot start while creator is alone
  const isAlone = onlineParticipants.length < 2;

  return (
    <div className="sr-game space-y-6">
      {/* 1. QUIZ CREATION / SETUP VIEW */}
      {(!activeQuiz || activeQuiz.status === 'idle') && (
        <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-6 shadow-xl">
          <div className="flex items-center gap-3 pb-4 border-b border-slate-800">
            <span className="p-2 rounded-xl bg-amber-500/10 text-amber-400">
              <Trophy className="w-5 h-5" />
            </span>
            <div>
              <h3 className="text-lg font-black text-white">
                Study Room — Тест Жарысы (Quiz Battle)
              </h3>
              <p className="text-xs text-slate-400">
                Сквад достарыңмен синхронды сұрақтар бойынша білім сайысы
              </p>
            </div>
          </div>

          {/* Section 13: "Кім үшін?" Selector */}
          <div className="space-y-2">
            <label className="block text-xs font-bold text-slate-300">
              Сайыс түрі (Кім үшін?):
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setQuizModeTarget('team')}
                className={`p-3.5 rounded-2xl border text-left flex items-center gap-3 transition-all ${
                  quizModeTarget === 'team'
                    ? 'bg-amber-500/10 border-amber-500 text-white shadow-md shadow-amber-500/10'
                    : 'bg-slate-800/80 border-slate-700 text-slate-400 hover:text-white'
                }`}
              >
                <Users className="w-5 h-5 text-amber-400 shrink-0" />
                <div>
                  <h4 className="text-xs font-extrabold">🏆 Командамен жарыс</h4>
                  <p className="text-[10px] text-slate-400">Бөлмедегі достармен онлайн сайыс</p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setQuizModeTarget('solo')}
                className={`p-3.5 rounded-2xl border text-left flex items-center gap-3 transition-all ${
                  quizModeTarget === 'solo'
                    ? 'bg-emerald-500/10 border-emerald-500 text-white shadow-md shadow-emerald-500/10'
                    : 'bg-slate-800/80 border-slate-700 text-slate-400 hover:text-white'
                }`}
              >
                <User className="w-5 h-5 text-emerald-400 shrink-0" />
                <div>
                  <h4 className="text-xs font-extrabold">👤 Өзім үшін</h4>
                  <p className="text-[10px] text-slate-400">Жалғыз жаттығу режимі</p>
                </div>
              </button>
            </div>
          </div>

          {/* Section 10: Source Selection */}
          <div className="space-y-2">
            <label className="block text-xs font-bold text-slate-300">Сұрақтар көзі:</label>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setSourceType('existing')}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                  sourceType === 'existing'
                    ? 'bg-amber-500 text-slate-950 font-black'
                    : 'bg-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                Базадағы дайын сұрақтар
              </button>
              <button
                type="button"
                onClick={() => setSourceType('ai')}
                className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all ${
                  sourceType === 'ai'
                    ? 'bg-amber-500 text-slate-950 font-black'
                    : 'bg-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>AI арқылы Quiz жасау</span>
              </button>
            </div>
          </div>

          {sourceType === 'ai' && (
            <div className="p-4 rounded-2xl bg-slate-850 border border-slate-700 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">
                  AI тақырыбы немесе материалы:
                </label>
                <input
                  type="text"
                  value={aiPromptTopic}
                  onChange={(e) => setAiPromptTopic(e.target.value)}
                  placeholder="Мысалы: Қазақ хандығының ішкі және сыртқы саясаты"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              {materials.length > 0 && (
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">
                    Сквад материалынан алу:
                  </label>
                  <select
                    value={selectedMaterialId}
                    onChange={(e) => setSelectedMaterialId(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white focus:outline-none focus:border-amber-500"
                  >
                    {materials.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.title}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>
          )}

          {/* Question Count Selector: 5, 10, 20, 30, 50 */}
          <div className="space-y-2">
            <label className="block text-xs font-bold text-slate-300">
              Сұрақтар саны:
            </label>
            <div className="flex gap-2">
              {[5, 10, 20, 30, 50].map((cnt) => (
                <button
                  key={cnt}
                  type="button"
                  onClick={() => setQuestionCount(cnt)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
                    questionCount === cnt
                      ? 'bg-amber-500 text-slate-950 font-black shadow-md'
                      : 'bg-slate-800 text-slate-400 hover:text-white'
                  }`}
                >
                  {cnt}
                </button>
              ))}
            </div>
          </div>

          {/* Section 14 Rule Validation */}
          {quizModeTarget === 'team' && isAlone && (
            <div className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center gap-3">
              <AlertCircle className="w-5 h-5 text-amber-400 shrink-0" />
              <div className="text-xs text-amber-300">
                <strong>❌ Бастау мүмкін емес:</strong> Кемінде 1 досың қосылуы керек.
                Достарыңды бөлмеге шақырыңыз немесе «Өзім үшін» режимін таңдаңыз.
              </div>
            </div>
          )}

          {aiError && <p className="text-xs text-rose-400 font-semibold">{aiError}</p>}

          {/* Launch Buttons */}
          <div className="flex items-center justify-end gap-3 pt-2">
            {sourceType === 'ai' ? (
              <button
                type="button"
                onClick={handleGenerateAiQuiz}
                disabled={isGeneratingAi || (quizModeTarget === 'team' && isAlone)}
                className="px-6 py-3 rounded-2xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs flex items-center gap-2 disabled:opacity-50 transition-all shadow-lg shadow-amber-500/20"
              >
                {isGeneratingAi ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>AI сұрақтарды құрастыруда...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    <span>AI Quiz жасау және бастау</span>
                  </>
                )}
              </button>
            ) : (
              <button
                type="button"
                onClick={handleLaunchExisting}
                disabled={quizModeTarget === 'team' && isAlone}
                className="px-6 py-3 rounded-2xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs flex items-center gap-2 disabled:opacity-50 transition-all shadow-lg shadow-amber-500/20"
              >
                <Trophy className="w-4 h-4" />
                <span>Жарысты бастау</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* 2. ACTIVE LIVE QUIZ BATTLE (Section 11, 12, 15) */}
      {activeQuiz && activeQuiz.status === 'in_progress' && currentQuestion && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Question Area (2 Cols) */}
          <div className="lg:col-span-2 p-6 sm:p-7 rounded-3xl bg-slate-900 border border-slate-800 shadow-xl space-y-6 flex flex-col justify-between">
            {/* Top Question Progress */}
            <div>
              <div className="flex items-center justify-between text-xs text-slate-400 pb-3 border-b border-slate-800">
                <span className="font-bold text-amber-400 uppercase tracking-wider">
                  Сұрақ {currentQIndex + 1} / {activeQuiz.questions.length}
                </span>
                <span className="font-mono bg-slate-800 px-2.5 py-1 rounded-lg">
                  Ұпай: +1 XP
                </span>
              </div>

              <h3 className="text-base sm:text-lg font-extrabold text-white mt-4 leading-relaxed">
                {currentQuestion.question}
              </h3>
            </div>

            {/* Answer Options */}
            <div className="space-y-2.5 my-2">
              {currentQuestion.options.map((opt) => {
                const isSelected = selectedOptionId === opt.id;
                const isCorrectOption = opt.id === currentQuestion.correctAnswerId;

                let btnStyle = 'bg-slate-800/90 border-slate-700 text-slate-200 hover:border-slate-500';
                if (hasSubmittedAnswer) {
                  if (isSelected && isCorrectOption) {
                    btnStyle = 'bg-emerald-500/20 border-emerald-500 text-emerald-300 font-bold';
                  } else if (isSelected && !isCorrectOption) {
                    btnStyle = 'bg-rose-500/20 border-rose-500 text-rose-300 font-bold';
                  } else if (isCorrectOption) {
                    btnStyle = 'bg-emerald-500/10 border-emerald-500/60 text-emerald-300';
                  }
                } else if (isSelected) {
                  btnStyle = 'bg-amber-500/20 border-amber-500 text-amber-300 font-bold';
                }

                return (
                  <button
                    key={opt.id}
                    disabled={hasSubmittedAnswer}
                    onClick={() => handleSubmitAnswer(opt.id)}
                    className={`w-full p-4 rounded-2xl border text-left text-xs sm:text-sm flex items-center justify-between transition-all transform active:scale-[0.99] ${btnStyle}`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="w-6 h-6 rounded-lg bg-slate-700/80 flex items-center justify-center font-mono font-bold text-xs uppercase text-slate-300">
                        {opt.id}
                      </span>
                      <span className="leading-snug">{opt.text}</span>
                    </div>

                    {hasSubmittedAnswer && isCorrectOption && (
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    )}
                    {hasSubmittedAnswer && isSelected && !isCorrectOption && (
                      <XCircle className="w-4 h-4 text-rose-400 shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Explanation / Footer */}
            <div className="pt-4 border-t border-slate-800 flex items-center justify-between">
              <div>
                {hasSubmittedAnswer && currentQuestion.explanation && (
                  <p className="text-xs text-slate-300 line-clamp-2 max-w-md">
                    💡 <strong className="text-amber-400">Түсіндірме:</strong> {currentQuestion.explanation}
                  </p>
                )}
              </div>

              {isCreator ? (
                <button
                  type="button"
                  onClick={handleNextQuestion}
                  className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs flex items-center gap-2 shadow-lg shadow-amber-500/20 transition-all transform active:scale-95"
                >
                  <span>
                    {currentQIndex + 1 >= activeQuiz.questions.length
                      ? 'Жарысты аяқтау 🏆'
                      : 'Келесі сұрақ'}
                  </span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              ) : (
                <span className="text-xs text-slate-400">
                  Хост келесі сұраққа көшуді басқарады...
                </span>
              )}
            </div>
          </div>

          {/* Section 12: Real-time Live Scoreboard */}
          <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 shadow-xl space-y-4">
            <div className="flex items-center gap-2 pb-3 border-b border-slate-800">
              <Trophy className="w-4 h-4 text-amber-400" />
              <h4 className="text-sm font-black text-white uppercase tracking-wider">
                🏆 ЖАРЫС КЕСТЕСІ
              </h4>
            </div>

            <div className="space-y-2.5">
              {sortedScores.map((player, idx) => {
                const isMe = player.uid === currentUser.id;
                return (
                  <div
                    key={player.uid}
                    className={`p-3 rounded-2xl border flex items-center justify-between transition-all ${
                      isMe
                        ? 'bg-amber-500/10 border-amber-500/40 text-white'
                        : 'bg-slate-800/60 border-slate-700/60 text-slate-300'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="w-5 text-center text-xs font-mono font-black text-amber-400">
                        #{idx + 1}
                      </span>
                      <span className="text-xl"><AvatarFace avatar={player.avatar} /></span>
                      <span className="text-xs font-bold truncate max-w-[120px]">
                        {player.name} {isMe && '(Сіз)'}
                      </span>
                    </div>

                    <span className="text-xs font-black font-mono px-2.5 py-1 rounded-lg bg-slate-800 text-emerald-400 border border-slate-700">
                      {player.score} ұпай
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* 3. FINISHED QUIZ SUMMARY */}
      {activeQuiz && activeQuiz.status === 'finished' && (
        <div className="p-8 rounded-3xl bg-slate-900 border border-amber-500/30 shadow-2xl text-center space-y-6 max-w-xl mx-auto animate-in zoom-in-95">
          <div className="w-16 h-16 rounded-full bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-3xl mx-auto">
            🏆
          </div>

          <div className="space-y-1">
            <h3 className="text-2xl font-black text-white">ЖАРЫС АЯҚТАЛДЫ!</h3>
            <p className="text-xs text-slate-400">
              Сквад мүшелері барлық сұрақтарды аяқтады. Жеңімпаздар марапатталды!
            </p>
          </div>

          {/* Final Leaderboard */}
          <div className="space-y-2 p-4 rounded-2xl bg-slate-850 border border-slate-800">
            {sortedScores.map((p, idx) => (
              <div
                key={p.uid}
                className="flex items-center justify-between p-2.5 rounded-xl bg-slate-800 text-xs font-bold text-white"
              >
                <div className="flex items-center gap-2">
                  <span className="font-mono text-amber-400">#{idx + 1}</span>
                  <span><AvatarFace avatar={p.avatar} /></span>
                  <span>{p.name}</span>
                </div>
                <span className="text-emerald-400 font-mono font-black">{p.score} ұпай</span>
              </div>
            ))}
          </div>

          {isCreator && (
            <button
              onClick={handleResetQuiz}
              className="px-6 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs inline-flex items-center gap-2 transition-all"
            >
              <span>Жаңа тест жарысын бастау</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
};
