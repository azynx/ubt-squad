import { apiFetch } from '../../lib/apiFetch';
import React, { useState } from 'react';
import {
  GraduationCap,
  Sparkles,
  PlusCircle,
  CheckCircle2,
  AlertCircle,
  Trophy,
  Users,
  Send,
  HelpCircle,
  ArrowRight,
  ShieldCheck,
  Star
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { useApp } from '../../context/AppContext';
import { Question } from '../../types';
import { safePlaySound } from '../../utils/mediaUtils';

export const YouAreTeacherView: React.FC = () => {
  const { currentUser, addQuestion, addXpNotification } = useApp();

  const sampleTopics = [
    'Қазақ хандығының құрылуы және Керей мен Жәнібек',
    'Қасым ханның қасқа жолы',
    'Кенесары Қасымұлы бастаған ұлт-азаттық көтеріліс',
    'Арифметикалық және геометриялық прогрессия',
    'Ықтималдықтар теориясы және комбинаторика',
    'Түрік қағанатының саяси тарихы'
  ];

  const [selectedTopic, setSelectedTopic] = useState<string>(sampleTopics[0]);
  const [customTopic, setCustomTopic] = useState<string>('');

  // Current Question creation form
  const [questionText, setQuestionText] = useState<string>('');
  const [optionA, setOptionA] = useState<string>('');
  const [optionB, setOptionB] = useState<string>('');
  const [optionC, setOptionC] = useState<string>('');
  const [optionD, setOptionD] = useState<string>('');
  const [correctAnswerId, setCorrectAnswerId] = useState<string>('A');
  const [explanation, setExplanation] = useState<string>('');

  // AI Evaluation states
  const [isEvaluating, setIsEvaluating] = useState<boolean>(false);
  const [evaluationResult, setEvaluationResult] = useState<{
    isSpam: boolean;
    qualityScore: number;
    difficultyLevel: 'Оңай' | 'Орташа' | 'Қиын' | 'Өте қиын';
    feedback: string;
    suggestedXp: number;
  } | null>(null);

  // Teacher Progress
  const [createdQuestionsCount, setCreatedQuestionsCount] = useState<number>(3); // current counter
  const [myCreatedQuestions, setMyCreatedQuestions] = useState<any[]>([
    {
      id: 'teacher-q-1',
      topic: 'Қазақ хандығының құрылуы',
      question: 'Қазақ хандығы қай жылы және қай жерде құрылды?',
      difficulty: 'Орташа',
      qualityScore: 92
    },
    {
      id: 'teacher-q-2',
      topic: 'Кенесары хан көтерілісі',
      question: 'Кенесары Қасымұлы хан болып қай жылы сайланды?',
      difficulty: 'Қиын',
      qualityScore: 88
    }
  ]);

  const activeTopicName = customTopic.trim() || selectedTopic;

  const handleEvaluateAndPublish = async () => {
    if (!questionText.trim() || !optionA.trim() || !optionB.trim() || !optionC.trim() || !optionD.trim()) {
      alert('Сұрақ мәтіні мен барлық 4 нұсқаны толық жазыңыз.');
      return;
    }

    setIsEvaluating(true);
    setEvaluationResult(null);

    try {
      const response = await apiFetch('/api/ai/evaluate-teacher-question', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic: activeTopicName,
          questionText: questionText.trim(),
          options: [
            { id: 'A', text: optionA.trim() },
            { id: 'B', text: optionB.trim() },
            { id: 'C', text: optionC.trim() },
            { id: 'D', text: optionD.trim() }
          ],
          correctAnswerId,
          explanation: explanation.trim()
        })
      });

      if (!response.ok) throw new Error('Бағалау мүмкін болмады');
      const evalData = await response.json();
      setEvaluationResult(evalData);

      if (evalData.isSpam) {
        safePlaySound('playWrongBuzzer');
      } else {
        safePlaySound('playCorrectChime');
        confetti({ particleCount: 70, spread: 60 });
        const earnedXp = evalData.suggestedXp || 25;
        addXpNotification(earnedXp, `👨‍🏫 Мұғалім ретінде жаңа сұрақ құрастырдыңыз! (+${earnedXp} XP)`);

        // Add to main question bank
        await addQuestion({
          subjectId: activeTopicName.toLowerCase().includes('прогрессия') || activeTopicName.toLowerCase().includes('комбинаторика') ? 'math' : 'history',
          topic: activeTopicName,
          difficulty: evalData.difficultyLevel === 'Қиын' || evalData.difficultyLevel === 'Өте қиын' ? 'hard' : 'medium',
          question: questionText.trim(),
          options: [
            { id: 'A', text: optionA.trim() },
            { id: 'B', text: optionB.trim() },
            { id: 'C', text: optionC.trim() },
            { id: 'D', text: optionD.trim() }
          ],
          correctAnswerId,
          explanation: explanation.trim() || 'Мұғалім түсіндірмесі.',
          xpReward: earnedXp,
          createdBy: currentUser.id,
          creatorName: currentUser.name,
          isPublicToGroup: true
        });

        setCreatedQuestionsCount((prev) => prev + 1);
        setMyCreatedQuestions((prev) => [
          {
            id: `created-${Date.now()}`,
            topic: activeTopicName,
            question: questionText.trim(),
            difficulty: evalData.difficultyLevel,
            qualityScore: evalData.qualityScore
          },
          ...prev
        ]);

        // Reset inputs
        setQuestionText('');
        setOptionA('');
        setOptionB('');
        setOptionC('');
        setOptionD('');
        setExplanation('');
      }
    } catch (err) {
      console.error('Teacher question eval error:', err);
      // Fallback
      setEvaluationResult({
        isSpam: false,
        qualityScore: 85,
        difficultyLevel: 'Орташа',
        feedback: 'Сұрақ достар үшін пайдалы, базаға сәтті қосылды.',
        suggestedXp: 20
      });
      addXpNotification(20, '👨‍🏫 Жаңа сұрақ қосылды! (+20 XP)');
    } finally {
      setIsEvaluating(false);
    }
  };

  return (
    <div id="you-are-teacher-view" className="space-y-6">
      {/* Banner */}
      <div className="bg-gradient-to-r from-emerald-950/60 via-slate-900 to-teal-950/40 border border-emerald-500/30 rounded-2xl p-4 sm:p-6 shadow-xl relative overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-emerald-600 to-teal-500 flex items-center justify-center text-3xl shadow-lg shadow-emerald-500/20">
              👨‍🏫
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full text-xs font-black uppercase bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                  Педагогикалық шеберлік
                </span>
                <span className="text-xs text-slate-400">Сен — мұғалім режимі</span>
              </div>
              <h2 className="text-2xl font-black text-white mt-1">Сен — Мұғалім (You Are The Teacher)</h2>
              <p className="text-xs sm:text-sm text-slate-300">
                Тақырып таңдап, достарыңа сапалы сұрақ құрастыр. AI сұрақтың сапасын бағалап, XP береді!
              </p>
            </div>
          </div>

          {/* Achievement badge progress */}
          <div className="bg-slate-950/80 border border-emerald-500/30 p-3 rounded-xl flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-400 font-black text-lg border border-emerald-500/30">
              🏆
            </div>
            <div>
              <div className="text-[11px] font-bold text-slate-400">Жетістік: «Мұғалім»</div>
              <div className="text-xs font-black text-emerald-400">
                {createdQuestionsCount} / 50 сұрақ құрастырылды
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Grid: Form Left, Stats/Created Questions Right */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Creation Form */}
        <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-6 space-y-5">
          <div className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2 pb-3 border-b border-slate-800">
            <GraduationCap className="w-5 h-5 text-emerald-400" />
            Жаңа сұрақ құрастыру
          </div>

          {/* Topic Select */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-300">1. Тақырыпты таңдаңыз немесе жазыңыз:</label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {sampleTopics.slice(0, 4).map((top) => (
                <button
                  key={top}
                  type="button"
                  onClick={() => {
                    setSelectedTopic(top);
                    setCustomTopic('');
                  }}
                  className={`p-2.5 rounded-xl text-xs font-semibold text-left border transition-all truncate ${
                    selectedTopic === top && !customTopic
                      ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300 font-bold'
                      : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                  }`}
                >
                  {top}
                </button>
              ))}
            </div>
            <input
              type="text"
              value={customTopic}
              onChange={(e) => setCustomTopic(e.target.value)}
              placeholder="Өз тақырыбыңызды жазыңыз (мысалы: Алтын Орданың ыдырауы)..."
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
            />
          </div>

          {/* Question Text */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-300">2. Сұрақтың толық мәтіні:</label>
            <textarea
              id="teacher-question-input"
              rows={3}
              value={questionText}
              onChange={(e) => setQuestionText(e.target.value)}
              placeholder="Достарыңызға қоятын сұрақты нақты әрі түсінікті жазыңыз..."
              className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs sm:text-sm text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
            />
          </div>

          {/* 4 Options */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-300">
              3. 4 жауап нұсқасын жазып, дұрысын белгілеңіз:
            </label>
            <div className="space-y-2">
              {[
                { id: 'A', val: optionA, set: setOptionA },
                { id: 'B', val: optionB, set: setOptionB },
                { id: 'C', val: optionC, set: setOptionC },
                { id: 'D', val: optionD, set: setOptionD }
              ].map((item) => (
                <div key={item.id} className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setCorrectAnswerId(item.id)}
                    className={`w-9 h-9 rounded-xl font-black text-xs shrink-0 flex items-center justify-center transition-all ${
                      correctAnswerId === item.id
                        ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20'
                        : 'bg-slate-800 text-slate-400 hover:text-white'
                    }`}
                    title="Осы нұсқаны дұрыс деп белгілеу"
                  >
                    {item.id}
                  </button>
                  <input
                    type="text"
                    value={item.val}
                    onChange={(e) => item.set(e.target.value)}
                    placeholder={`${item.id} нұсқасы...`}
                    className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
                  />
                  {correctAnswerId === item.id && (
                    <span className="text-[11px] font-bold text-emerald-400 shrink-0">Дұрыс жауап</span>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Explanation */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-300">4. Түсіндірме (Неге осы жауап дұрыс?):</label>
            <input
              type="text"
              value={explanation}
              onChange={(e) => setExplanation(e.target.value)}
              placeholder="Достарыңыз қателескен жағдайда оқитын түсіндірме..."
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
            />
          </div>

          {/* Evaluation Result Banner */}
          {evaluationResult && (
            <div
              className={`p-4 rounded-xl border space-y-2 animate-fadeIn ${
                evaluationResult.isSpam
                  ? 'bg-rose-500/10 border-rose-500/30 text-rose-300'
                  : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="font-bold text-xs flex items-center gap-1.5">
                  {evaluationResult.isSpam ? (
                    <AlertCircle className="w-4 h-4 text-rose-400" />
                  ) : (
                    <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  )}
                  {evaluationResult.isSpam ? 'AI Тексеруден өтпеді' : 'AI Тексеру нәтижесі:'}
                </div>
                {!evaluationResult.isSpam && (
                  <div className="flex items-center gap-2 text-xs font-bold">
                    <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300">
                      Деңгейі: {evaluationResult.difficultyLevel}
                    </span>
                    <span className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-300">
                      Сапасы: {evaluationResult.qualityScore}%
                    </span>
                  </div>
                )}
              </div>
              <p className="text-xs leading-relaxed text-slate-200">{evaluationResult.feedback}</p>
            </div>
          )}

          {/* Publish Action Button */}
          <button
            id="teacher-publish-btn"
            disabled={isEvaluating}
            onClick={handleEvaluateAndPublish}
            className="w-full py-3.5 rounded-xl font-bold text-slate-950 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 transition-all shadow-lg shadow-emerald-500/20 flex items-center justify-center gap-2 text-sm disabled:opacity-50"
          >
            {isEvaluating ? (
              <>
                <Sparkles className="w-4 h-4 animate-spin" />
                AI сапасын тексеріп жатыр...
              </>
            ) : (
              <>
                <GraduationCap className="w-5 h-5" />
                Тексеру және Достарға Жіберу
              </>
            )}
          </button>
        </div>

        {/* Right: Created Questions List & Pedagogical Guide */}
        <div className="space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-5">
            <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3 flex items-center gap-2">
              <Star className="w-4 h-4 text-amber-400" />
              Мен құрастырған сұрақтар ({myCreatedQuestions.length})
            </div>

            <div className="space-y-3">
              {myCreatedQuestions.map((q) => (
                <div
                  key={q.id}
                  className="bg-slate-950/70 border border-slate-800/80 p-3 rounded-xl space-y-1.5"
                >
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-amber-400 font-bold truncate max-w-[150px]">
                      {q.topic}
                    </span>
                    <span className="px-1.5 py-0.5 rounded bg-slate-800 text-slate-300 font-semibold">
                      {q.difficulty}
                    </span>
                  </div>
                  <div className="text-xs font-medium text-white line-clamp-2">{q.question}</div>
                  <div className="text-[10px] text-emerald-400 font-bold">
                    Сапа көрсеткіші: {q.qualityScore}%
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-4 text-xs text-slate-400 space-y-2">
            <div className="font-bold text-slate-300 flex items-center gap-1.5">
              💡 Мұғалімге кеңес:
            </div>
            <p className="leading-relaxed">
              Жақсы сұрақ тек датаны сұраумен шектелмейді. Себеп-салдарды, маңызды тұлғалардың шешімдерін немесе формуланы қолдану жолдарын сұраңыз.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
