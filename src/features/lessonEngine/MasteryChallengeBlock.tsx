import React, { useState } from 'react';
import { Trophy, Clock, CheckCircle2, XCircle, Sparkles, Award, RotateCcw } from 'lucide-react';
import { MasteryChallengeBlockData } from './types';
import { MultipleChoiceBlock } from './MultipleChoiceBlock';
import { NumericInputBlock } from './NumericInputBlock';

interface MasteryChallengeBlockProps {
  block: MasteryChallengeBlockData;
  onChallengeComplete?: (passed: boolean, score: number, accuracy: number) => void;
}

export const MasteryChallengeBlock: React.FC<MasteryChallengeBlockProps> = ({
  block,
  onChallengeComplete
}) => {
  const [currentQIndex, setCurrentQIndex] = useState(0);
  const [results, setResults] = useState<Record<number, boolean>>({});
  const [isFinished, setIsFinished] = useState(false);

  const currentQ = block.questions[currentQIndex];
  const totalQuestions = block.questions.length;

  const handleQuestionAnswer = (isCorrect: boolean) => {
    const nextResults = { ...results, [currentQIndex]: isCorrect };
    setResults(nextResults);

    if (currentQIndex < totalQuestions - 1) {
      setTimeout(() => {
        setCurrentQIndex(currentQIndex + 1);
      }, 700);
    } else {
      const correctCount = Object.values(nextResults).filter(Boolean).length;
      const accuracy = correctCount / totalQuestions;
      const passed = accuracy >= block.targetAccuracy;
      setIsFinished(true);
      if (onChallengeComplete) {
        onChallengeComplete(passed, correctCount, accuracy);
      }
    }
  };

  const handleRestart = () => {
    setResults({});
    setCurrentQIndex(0);
    setIsFinished(false);
  };

  const correctCount = Object.values(results).filter(Boolean).length;
  const accuracy = totalQuestions > 0 ? (correctCount / totalQuestions) * 100 : 0;
  const passed = accuracy >= block.targetAccuracy * 100;

  return (
    <div className="kw-surface-panel p-6 sm:p-7 space-y-6 relative overflow-hidden">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/[0.08] pb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400 shadow-inner">
            <Trophy className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] font-mono font-bold tracking-widest text-amber-400 uppercase">
              Шеберлік сынағы · Тәуелсіз бақылау
            </span>
            <h3 className="text-lg sm:text-xl font-extrabold text-white tracking-tight">
              {block.title}
            </h3>
          </div>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-center">
          <span className="px-3 py-1 rounded-full bg-amber-500/15 border border-amber-500/30 text-xs font-mono font-bold text-amber-300">
            +{block.rewardXp} XP
          </span>
          <span className="px-2.5 py-1 rounded-full bg-white/5 border border-white/10 text-xs font-mono text-slate-300">
            Талап: {Math.round(block.targetAccuracy * 100)}%
          </span>
        </div>
      </div>

      {!isFinished ? (
        <div className="space-y-5">
          {/* Question Step Trackers */}
          <div className="flex items-center justify-between text-xs text-slate-400 bg-[#090D1A] p-3 rounded-xl border border-white/10">
            <span className="font-mono font-bold text-white">
              Сұрақ {currentQIndex + 1} / {totalQuestions}
            </span>

            <div className="flex items-center gap-2">
              {block.questions.map((_, idx) => {
                const answered = results[idx] !== undefined;
                const wasCorrect = results[idx] === true;
                return (
                  <div
                    key={idx}
                    className={`w-3 h-3 rounded-full transition-all duration-300 ${
                      idx === currentQIndex
                        ? 'bg-amber-400 ring-4 ring-amber-400/30 scale-110'
                        : answered
                        ? wasCorrect
                          ? 'bg-emerald-400 shadow-sm shadow-emerald-400/40'
                          : 'bg-rose-400'
                        : 'bg-slate-700/60'
                    }`}
                  />
                );
              })}
            </div>
          </div>

          {currentQ.type === 'multiple_choice' ? (
            <MultipleChoiceBlock
              block={currentQ}
              onAnswer={(isCorrect) => handleQuestionAnswer(isCorrect)}
            />
          ) : (
            <NumericInputBlock
              block={currentQ}
              onAnswer={(isCorrect) => handleQuestionAnswer(isCorrect)}
            />
          )}
        </div>
      ) : (
        /* Finished State View */
        <div className="p-8 rounded-3xl bg-[#090D1A] border border-white/10 text-center space-y-5 shadow-2xl relative overflow-hidden">
          <div
            className={`w-16 h-16 mx-auto rounded-3xl flex items-center justify-center ${
              passed
                ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 shadow-xl shadow-emerald-500/30'
                : 'bg-rose-500/20 text-rose-400 border border-rose-500/40'
            }`}
          >
            {passed ? <Award className="w-8 h-8" /> : <XCircle className="w-8 h-8" />}
          </div>

          <div className="space-y-1">
            <h4 className="text-xl font-black text-white">
              {passed ? 'Шеберлік сынағы сәтті тапсырылды! 🌟' : 'Қайта дайындалу қажет'}
            </h4>
            <p className="text-xs sm:text-sm text-slate-300 max-w-md mx-auto leading-relaxed">
              {passed
                ? `Сіз ${totalQuestions} сұрақтың ${correctCount}-не дұрыс жауап беріп, ${Math.round(accuracy)}% нәтижемен дағдыны бекіттіңіз!`
                : `Нәтиже: ${correctCount}/${totalQuestions} (${Math.round(accuracy)}%). Шеберлік дәрежесі үшін ${Math.round(block.targetAccuracy * 100)}% талап етіледі.`}
            </p>
          </div>

          <div className="pt-2">
            <button
              onClick={handleRestart}
              className="px-5 py-2.5 rounded-xl border border-white/15 hover:bg-white/5 text-xs text-slate-200 font-bold inline-flex items-center gap-2 cursor-pointer transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Сынақты қайта тапсыру</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
