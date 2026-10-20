import React, { useState } from 'react';
import { HelpCircle, CheckCircle2, XCircle, Lightbulb, RotateCcw, Check, Sparkles } from 'lucide-react';
import { MultipleChoiceBlockData } from './types';

interface MultipleChoiceBlockProps {
  block: MultipleChoiceBlockData;
  onAnswer?: (isCorrect: boolean, optionId: string, attempts: number) => void;
  showImmediateFeedback?: boolean;
}

export const MultipleChoiceBlock: React.FC<MultipleChoiceBlockProps> = ({
  block,
  onAnswer,
  showImmediateFeedback = true
}) => {
  const [selectedOptionId, setSelectedOptionId] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [attempts, setAttempts] = useState(0);

  const selectedOption = block.options.find((opt) => opt.id === selectedOptionId);
  const isCorrect = selectedOption?.isCorrect ?? false;

  const handleSubmit = () => {
    if (!selectedOptionId) return;
    const nextAttempts = attempts + 1;
    setAttempts(nextAttempts);
    setSubmitted(true);
    if (onAnswer) {
      onAnswer(isCorrect, selectedOptionId, nextAttempts);
    }
  };

  const handleRetry = () => {
    setSubmitted(false);
    setSelectedOptionId(null);
  };

  return (
    <div className="kw-surface-panel p-6 sm:p-7 space-y-5 relative overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-white/[0.08] pb-4">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-indigo-500/15 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
            <HelpCircle className="w-4 h-4" />
          </div>
          <span className="text-xs font-mono font-bold uppercase tracking-wider text-indigo-300">
            Сынақ · Жалғыз дұрыс жауапты тест
          </span>
        </div>

        {block.points && (
          <span className="px-2.5 py-1 rounded-full bg-amber-500/10 border border-amber-500/25 text-xs font-mono font-bold text-amber-300 flex items-center gap-1">
            <Sparkles className="w-3 h-3 text-amber-400" />
            +{block.points} балл
          </span>
        )}
      </div>

      {/* Question */}
      <div className="text-sm sm:text-base font-bold text-white leading-relaxed">
        {block.question}
      </div>

      {/* Options Grid / List */}
      <div className="space-y-3 pt-1">
        {block.options.map((option) => {
          const isSelected = selectedOptionId === option.id;
          let stateClass =
            'bg-[#0C1226]/80 border-white/[0.08] text-slate-200 hover:border-indigo-500/50 hover:bg-[#121B38]';

          if (submitted && showImmediateFeedback) {
            if (option.isCorrect) {
              stateClass = 'border-emerald-500/80 bg-emerald-950/40 text-emerald-200 shadow-md shadow-emerald-500/15';
            } else if (isSelected && !option.isCorrect) {
              stateClass = 'border-rose-500/80 bg-rose-950/40 text-rose-200 shadow-md shadow-rose-500/15';
            }
          } else if (isSelected) {
            stateClass = 'border-indigo-400 bg-indigo-950/50 text-white ring-1 ring-indigo-400/50 shadow-md shadow-indigo-600/20';
          }

          return (
            <button
              key={option.id}
              disabled={submitted && isCorrect}
              onClick={() => {
                if (!submitted || !isCorrect) {
                  setSelectedOptionId(option.id);
                  if (submitted) setSubmitted(false);
                }
              }}
              className={`w-full text-left p-4 rounded-2xl border transition-all duration-200 flex items-center justify-between group cursor-pointer disabled:cursor-default ${stateClass}`}
            >
              <div className="flex items-center gap-3.5">
                {/* Raycast Keycap Badge */}
                <span
                  className={`w-7 h-7 rounded-xl font-mono text-xs font-black flex items-center justify-center shrink-0 border transition-colors ${
                    isSelected
                      ? 'bg-indigo-600 border-indigo-400 text-white'
                      : 'bg-[#070A14] border-white/10 text-slate-400 group-hover:text-white'
                  }`}
                >
                  {option.id.toUpperCase()}
                </span>
                <span className="text-xs sm:text-sm font-medium leading-relaxed">{option.text}</span>
              </div>

              {submitted && showImmediateFeedback && (
                <div className="shrink-0 pl-2">
                  {option.isCorrect && (
                    <div className="w-6 h-6 rounded-full bg-emerald-500/20 border border-emerald-400 flex items-center justify-center text-emerald-400">
                      <Check className="w-3.5 h-3.5 stroke-[3]" />
                    </div>
                  )}
                  {isSelected && !option.isCorrect && (
                    <div className="w-6 h-6 rounded-full bg-rose-500/20 border border-rose-400 flex items-center justify-center text-rose-400">
                      <XCircle className="w-3.5 h-3.5" />
                    </div>
                  )}
                </div>
              )}
            </button>
          );
        })}
      </div>

      {/* Action Footer & Hint Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
        <div>
          {block.hint && !showHint && !isCorrect && (
            <button
              onClick={() => setShowHint(true)}
              className="text-xs font-bold text-amber-400 hover:text-amber-300 flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Lightbulb className="w-3.5 h-3.5" />
              <span>Көмек / Кеңесті көрсету</span>
            </button>
          )}
        </div>

        <div className="flex items-center gap-2 self-end sm:self-center">
          {submitted && !isCorrect && (
            <button
              onClick={handleRetry}
              className="px-4 py-2 rounded-xl border border-white/15 text-xs text-slate-300 hover:text-white hover:bg-white/5 transition-all flex items-center gap-1.5 cursor-pointer font-bold"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Қайта таңдау</span>
            </button>
          )}

          {!submitted && (
            <button
              disabled={!selectedOptionId}
              onClick={handleSubmit}
              className="px-6 py-2.5 rounded-xl kw-btn-primary disabled:opacity-40 disabled:cursor-not-allowed text-xs sm:text-sm font-extrabold cursor-pointer transition-all shadow-md"
            >
              Жауапты тексеру
            </button>
          )}
        </div>
      </div>

      {/* Hint Drawer */}
      {showHint && (
        <div className="p-4 rounded-2xl bg-[#14120A] border border-amber-500/30 text-xs text-amber-200 flex items-start gap-2.5 shadow-inner">
          <Lightbulb className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
          <div className="leading-relaxed">
            <strong className="text-amber-300">Кеңес: </strong> {block.hint}
          </div>
        </div>
      )}

      {/* Explanation Feedback Card */}
      {submitted && showImmediateFeedback && selectedOption && (
        <div
          className={`p-4 rounded-2xl border text-xs sm:text-sm leading-relaxed ${
            isCorrect
              ? 'bg-emerald-950/25 border-emerald-500/40 text-emerald-200'
              : 'bg-rose-950/25 border-rose-500/40 text-rose-200'
          }`}
        >
          <div className="font-extrabold mb-1.5 flex items-center gap-2">
            {isCorrect ? (
              <>
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>Дұрыс! ҰБТ талабына сәйкес дағды бекітілді.</span>
              </>
            ) : (
              <>
                <XCircle className="w-4 h-4 text-rose-400" />
                <span>Қате жауап. Мұқият талдау жасайық:</span>
              </>
            )}
          </div>
          <p className="leading-relaxed">{selectedOption.explanation}</p>
        </div>
      )}
    </div>
  );
};
