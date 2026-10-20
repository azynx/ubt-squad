import React, { useState } from 'react';
import { ListOrdered, CheckCircle2, ChevronRight, HelpCircle } from 'lucide-react';
import { StepByStepBlockData } from './types';

interface StepByStepBlockProps {
  block: StepByStepBlockData;
  onComplete?: () => void;
}

export const StepByStepBlock: React.FC<StepByStepBlockProps> = ({ block, onComplete }) => {
  const [activeStepIndex, setActiveStepIndex] = useState(0);
  const [completedSteps, setCompletedSteps] = useState<number[]>([]);
  const [selectedOptionByStep, setSelectedOptionByStep] = useState<Record<number, string>>({});
  const [feedbackByStep, setFeedbackByStep] = useState<Record<number, { isCorrect: boolean; text: string }>>({});

  const currentStep = block.steps[activeStepIndex];

  const handleSelectOption = (optionId: string) => {
    if (!currentStep.options) return;
    const option = currentStep.options.find((o) => o.id === optionId);
    if (!option) return;

    setSelectedOptionByStep({ ...selectedOptionByStep, [activeStepIndex]: optionId });
    setFeedbackByStep({
      ...feedbackByStep,
      [activeStepIndex]: { isCorrect: option.isCorrect, text: option.feedback }
    });

    if (option.isCorrect && !completedSteps.includes(activeStepIndex)) {
      const nextCompleted = [...completedSteps, activeStepIndex];
      setCompletedSteps(nextCompleted);
      if (nextCompleted.length === block.steps.length && onComplete) {
        onComplete();
      }
    }
  };

  const handleNextStep = () => {
    if (activeStepIndex < block.steps.length - 1) {
      setActiveStepIndex(activeStepIndex + 1);
    }
  };

  return (
    <div className="kw-glass-card p-6 space-y-4">
      <div className="flex items-center justify-between border-b border-slate-700/60 pb-3">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-violet-500/10 border border-violet-500/30 flex items-center justify-center text-violet-400">
            <ListOrdered className="w-4 h-4" />
          </div>
          <h3 className="text-lg font-bold text-slate-100">{block.title}</h3>
        </div>
        <div className="flex items-center gap-1 text-xs font-mono text-slate-400">
          <span>{activeStepIndex + 1}</span>
          <span>/</span>
          <span>{block.steps.length} қадам</span>
        </div>
      </div>

      <div className="p-3.5 rounded-xl bg-slate-900/60 border border-slate-800 text-sm text-slate-300">
        {block.context}
      </div>

      {/* Step Indicators */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        {block.steps.map((step, idx) => {
          const isDone = completedSteps.includes(idx);
          const isCurrent = idx === activeStepIndex;
          return (
            <button
              key={step.id}
              onClick={() => setActiveStepIndex(idx)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 shrink-0 cursor-pointer ${
                isCurrent
                  ? 'bg-violet-600 text-white shadow-sm shadow-violet-600/30'
                  : isDone
                  ? 'bg-emerald-950/40 text-emerald-300 border border-emerald-500/30'
                  : 'bg-slate-800/80 text-slate-400 border border-slate-700/60'
              }`}
            >
              <span>{idx + 1}-қадам</span>
              {isDone && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />}
            </button>
          );
        })}
      </div>

      {/* Current Step Content */}
      <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-700/80 space-y-3">
        <p className="text-sm font-semibold text-slate-100">{currentStep.prompt}</p>

        {currentStep.options && (
          <div className="space-y-2 pt-1">
            {currentStep.options.map((option) => {
              const isSelected = selectedOptionByStep[activeStepIndex] === option.id;
              const feedback = feedbackByStep[activeStepIndex];
              let btnStyle = 'border-slate-800 bg-slate-900 text-slate-200 hover:border-violet-500/40';

              if (isSelected && feedback) {
                btnStyle = feedback.isCorrect
                  ? 'border-emerald-500 bg-emerald-950/40 text-emerald-200'
                  : 'border-rose-500 bg-rose-950/40 text-rose-200';
              }

              return (
                <button
                  key={option.id}
                  onClick={() => handleSelectOption(option.id)}
                  className={`w-full text-left p-3 rounded-lg border text-xs sm:text-sm font-medium transition-all flex items-center justify-between cursor-pointer ${btnStyle}`}
                >
                  <span>{option.text}</span>
                  {isSelected && feedback && (
                    <span className="text-xs font-bold">
                      {feedback.isCorrect ? '✓ Дұрыс' : '✗ Қате'}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        )}

        {/* Step feedback */}
        {feedbackByStep[activeStepIndex] && (
          <div
            className={`p-3 rounded-lg text-xs leading-relaxed ${
              feedbackByStep[activeStepIndex].isCorrect
                ? 'bg-emerald-950/20 text-emerald-300 border border-emerald-500/20'
                : 'bg-rose-950/20 text-rose-300 border border-rose-500/20'
            }`}
          >
            {feedbackByStep[activeStepIndex].text}
          </div>
        )}
      </div>

      {/* Advance button */}
      <div className="flex items-center justify-end pt-1">
        {activeStepIndex < block.steps.length - 1 && (
          <button
            onClick={handleNextStep}
            className="px-4 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 text-white font-bold text-xs flex items-center gap-1.5 transition-all cursor-pointer"
          >
            <span>Келесі қадам</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* Final Takeaway */}
      {completedSteps.length === block.steps.length && (
        <div className="p-3.5 rounded-xl bg-emerald-950/30 border border-emerald-500/30 text-xs text-emerald-200 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>
            <strong>Қорытынды қорытынды:</strong> {block.finalTakeaway}
          </span>
        </div>
      )}
    </div>
  );
};
