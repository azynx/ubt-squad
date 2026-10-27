import React, { useState } from 'react';
import { StoryQuestion } from '../../types/story';
import { CheckCircle2, AlertTriangle, HelpCircle, ArrowRight, Sparkles, ShieldCheck, RefreshCw } from 'lucide-react';
import { playSuccessChime, playAlertWarning, playChoiceClick } from '../../utils/storyAudio';
import { LETTERS, QzOption } from '../../design/quiz/QuizKit';

interface StoryQuestionViewProps {
  question: StoryQuestion;
  onAnswerResolved: (selectedOptionId: string, isCorrect: boolean) => void;
}

export const StoryQuestionView: React.FC<StoryQuestionViewProps> = ({
  question,
  onAnswerResolved
}) => {
  const [selectedOptionId, setSelectedOptionId] = useState<string | null>(null);
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [showHint, setShowHint] = useState(false);

  const selectedOption = question.options.find((opt) => opt.id === selectedOptionId);
  const isCorrect = selectedOption?.isCorrect ?? false;

  const handleSubmitAnswer = () => {
    if (!selectedOptionId || hasSubmitted) return;
    setHasSubmitted(true);
    if (selectedOption?.isCorrect) {
      playSuccessChime();
    } else {
      playAlertWarning();
    }
  };

  const handleRetry = () => {
    setSelectedOptionId(null);
    setHasSubmitted(false);
    setShowHint(true);
  };

  const handleProceed = () => {
    if (selectedOptionId) {
      onAnswerResolved(selectedOptionId, isCorrect);
    }
  };

  return (
    <div className="rounded-3xl bg-slate-900/95 border border-amber-500/30 p-5 sm:p-7 shadow-2xl backdrop-blur-xl space-y-5 animate-in fade-in zoom-in-95 duration-200">
      {/* Question Header & Telemetry */}
      <div className="flex items-center justify-between gap-3 border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2">
          <span className="text-xl">⚙️</span>
          <div>
            <span className="text-[10px] font-black uppercase tracking-wider text-amber-400">
              Интерактивті Физикалық Шешім
            </span>
            <p className="text-xs text-slate-400 font-semibold">
              NEXUS жүйесін калибрлеу талап етіледі
            </p>
          </div>
        </div>

        {question.hint && (
          <button
            onClick={() => setShowHint(!showHint)}
            className="px-2.5 py-1 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-300 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <HelpCircle className="w-3.5 h-3.5 text-amber-400" />
            <span>{showHint ? 'Көмекті жабу' : 'Көмек'}</span>
          </button>
        )}
      </div>

      {/* Hint Banner if active */}
      {showHint && (
        <div className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-200 text-xs leading-relaxed animate-in fade-in duration-150 space-y-1">
          <p className="font-bold flex items-center gap-1.5 text-amber-300">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Академиялық кеңес:</span>
          </p>
          <p>{question.hint}</p>
          {question.formulaHint && (
            <p className="font-mono font-bold text-amber-400 pt-0.5">
              Қолданатын формула: {question.formulaHint}
            </p>
          )}
        </div>
      )}

      {/* Question Prompt */}
      <div className="text-sm sm:text-base font-bold text-white leading-relaxed">
        {question.prompt}
      </div>

      {/* Options List */}
      <div className="qz qz-options" role="radiogroup">
        {question.options.map((option: { id: string; text: string; isCorrect?: boolean }, i: number) => {
          const isSelected = selectedOptionId === option.id;
          const state = hasSubmitted
            ? option.isCorrect
              ? 'right'
              : isSelected
                ? 'wrong'
                : 'dim'
            : isSelected
              ? 'selected'
              : 'idle';
          return (
            <QzOption
              key={option.id}
              letter={LETTERS[i] ?? option.id}
              text={option.text}
              state={state}
              fresh={hasSubmitted}
              disabled={hasSubmitted}
              onSelect={() => {
                playChoiceClick();
                setSelectedOptionId(option.id);
              }}
            />
          );
        })}
      </div>

      {/* Story Consequence Feedback Panel */}
      {hasSubmitted && (
        <div
          className={`p-4 rounded-2xl border leading-relaxed text-xs sm:text-sm animate-in fade-in duration-200 space-y-2 ${
            isCorrect
              ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-100'
              : 'bg-rose-500/15 border-rose-500/40 text-rose-100'
          }`}
        >
          <div className="flex items-center gap-2 font-black text-xs uppercase tracking-wider">
            {isCorrect ? (
              <>
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span className="text-emerald-400">{question.correctConsequence}</span>
              </>
            ) : (
              <>
                <AlertTriangle className="w-4 h-4 text-rose-400" />
                <span className="text-rose-400">{question.wrongConsequence}</span>
              </>
            )}
          </div>

          <p className="text-slate-200 text-xs leading-relaxed">
            {question.explanation}
          </p>

          {!isCorrect && selectedOption?.misconceptionFeedback && (
            <div className="p-2.5 rounded-xl bg-slate-900/80 border border-rose-500/30 text-rose-300 text-xs">
              <strong className="block text-[11px] uppercase mb-0.5">Қатенің мәні:</strong>
              {selectedOption.misconceptionFeedback}
            </div>
          )}

          <div className="pt-1 text-[11px] font-mono text-amber-300">
            📡 Телепломба: {question.systemRestorationSignal}
          </div>
        </div>
      )}

      {/* Bottom Submit / Action Row */}
      <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 border-t border-slate-800">
        {!hasSubmitted ? (
          <button
            disabled={!selectedOptionId}
            onClick={handleSubmitAnswer}
            className={`w-full sm:w-auto ml-auto px-7 py-3.5 rounded-2xl font-black text-xs sm:text-sm flex items-center justify-center gap-2 transition-all cursor-pointer shadow-lg active:scale-95 touch-manipulation ${
              selectedOptionId
                ? 'bg-amber-500 hover:bg-amber-400 text-slate-950 shadow-amber-500/25'
                : 'bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700'
            }`}
          >
            <span>Шешімді енгізу</span>
            <ArrowRight className="w-4 h-4 stroke-[3]" />
          </button>
        ) : (
          <div className="flex items-center gap-3 w-full justify-between flex-wrap">
            {!isCorrect ? (
              <button
                onClick={handleRetry}
                className="px-4 py-3 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs flex items-center gap-2 transition-colors cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5 text-amber-400" />
                <span>Қайта тексеру</span>
              </button>
            ) : (
              <div className="text-xs font-bold text-emerald-400 flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" />
                <span>Физикалық заң орындалды</span>
              </div>
            )}

            <button
              onClick={handleProceed}
              disabled={!isCorrect}
              className="ml-auto px-6 py-3.5 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs sm:text-sm flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/20 transition-all cursor-pointer active:scale-95 touch-manipulation"
            >
              <span>{isCorrect ? 'Оқиғаны жалғастыру' : 'Алдымен қайта тексер'}</span>
              <ArrowRight className="w-4 h-4 stroke-[3]" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
