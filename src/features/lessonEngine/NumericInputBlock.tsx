import React, { useState } from 'react';
import { Calculator, CheckCircle, XCircle, Lightbulb, RotateCcw } from 'lucide-react';
import { NumericInputBlockData } from './types';

interface NumericInputBlockProps {
  block: NumericInputBlockData;
  onAnswer?: (isCorrect: boolean, value: number, attempts: number) => void;
}

export const NumericInputBlock: React.FC<NumericInputBlockProps> = ({ block, onAnswer }) => {
  const [inputValue, setInputValue] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [showSteps, setShowSteps] = useState(false);
  const [attempts, setAttempts] = useState(0);

  const numericValue = parseFloat(inputValue.trim().replace(',', '.'));
  const tolerance = block.tolerance ?? 0.001;
  const isCorrect =
    !isNaN(numericValue) && Math.abs(numericValue - block.correctValue) <= tolerance;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isNaN(numericValue)) return;
    const nextAttempts = attempts + 1;
    setAttempts(nextAttempts);
    setSubmitted(true);
    if (onAnswer) {
      onAnswer(isCorrect, numericValue, nextAttempts);
    }
  };

  return (
    <div className="kw-glass-card p-6 space-y-4">
      <div className="flex items-center justify-between border-b border-slate-700/60 pb-3">
        <div className="flex items-center gap-2">
          <Calculator className="w-4 h-4 text-sky-400" />
          <span className="text-xs font-bold uppercase tracking-wider text-sky-300">
            Сандық жауапты есептеу
          </span>
        </div>
        {block.unit && (
          <span className="text-xs text-slate-400">Өлшем бірлігі: {block.unit}</span>
        )}
      </div>

      <div className="text-sm font-semibold text-slate-100 leading-relaxed">
        {block.question}
      </div>

      <form onSubmit={handleSubmit} className="space-y-4 pt-1">
        <div className="flex items-center gap-3">
          <div className="relative flex-1 max-w-xs">
            <input
              type="text"
              inputMode="decimal"
              value={inputValue}
              disabled={submitted && isCorrect}
              onChange={(e) => {
                setInputValue(e.target.value);
                if (submitted) setSubmitted(false);
              }}
              placeholder="Сандық мәнді енгізіңіз..."
              className={`w-full px-4 py-2.5 rounded-xl bg-slate-900 border text-slate-100 font-mono text-sm focus:outline-none transition-all ${
                submitted
                  ? isCorrect
                    ? 'border-emerald-500 bg-emerald-950/20 text-emerald-200'
                    : 'border-rose-500 bg-rose-950/20 text-rose-200'
                  : 'border-slate-700 focus:border-sky-500'
              }`}
            />
            {block.unit && (
              <span className="absolute right-3 top-2.5 text-xs text-slate-400 font-mono">
                {block.unit}
              </span>
            )}
          </div>

          {!submitted ? (
            <button
              type="submit"
              disabled={!inputValue.trim()}
              className="px-4 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-500 disabled:opacity-50 text-white font-bold text-xs shadow-md shadow-sky-600/30 transition-all cursor-pointer"
            >
              Тексеру
            </button>
          ) : (
            !isCorrect && (
              <button
                type="button"
                onClick={() => {
                  setSubmitted(false);
                  setInputValue('');
                }}
                className="px-3 py-2 rounded-xl border border-slate-700 text-xs text-slate-300 hover:text-white flex items-center gap-1 cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                Қайталау
              </button>
            )
          )}
        </div>
      </form>

      {/* Hints and Solution steps */}
      <div className="flex items-center justify-between text-xs pt-1">
        <div>
          {block.hint && !showHint && !isCorrect && (
            <button
              onClick={() => setShowHint(true)}
              className="text-amber-400/80 hover:text-amber-300 flex items-center gap-1 transition-colors cursor-pointer"
            >
              <Lightbulb className="w-3.5 h-3.5" />
              <span>Көмек сұрау</span>
            </button>
          )}
        </div>

        {submitted && !isCorrect && (
          <button
            onClick={() => setShowSteps(!showSteps)}
            className="text-sky-400/90 hover:text-sky-300 underline underline-offset-2 cursor-pointer"
          >
            {showSteps ? 'Шешу жолын жасыру' : 'Шешу жолын көрсету'}
          </button>
        )}
      </div>

      {showHint && (
        <div className="p-3 rounded-lg bg-amber-950/30 border border-amber-500/20 text-xs text-amber-300">
          <strong>Кеңес: </strong> {block.hint}
        </div>
      )}

      {submitted && (
        <div
          className={`p-3.5 rounded-xl border text-xs ${
            isCorrect
              ? 'bg-emerald-950/20 border-emerald-500/30 text-emerald-200'
              : 'bg-rose-950/20 border-rose-500/30 text-rose-200'
          }`}
        >
          {isCorrect ? (
            <div className="flex items-center gap-1.5 font-bold">
              <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />
              <span>Дұрыс! Есептеу нақты орындалды ({block.correctValue} {block.unit || ''}).</span>
            </div>
          ) : (
            <div className="flex items-center gap-1.5 font-bold">
              <XCircle className="w-3.5 h-3.5 text-rose-400" />
              <span>Қате сан. Есептеу барысын немесе формулаларды тексеріңіз.</span>
            </div>
          )}
        </div>
      )}

      {showSteps && block.stepByStepSolution && (
        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-2 text-xs">
          <span className="font-bold text-slate-300 uppercase tracking-wider block">
            Қадамдық шешу жолы:
          </span>
          <ol className="list-decimal list-inside space-y-1.5 text-slate-300 font-mono">
            {block.stepByStepSolution.map((step, idx) => (
              <li key={idx} className="leading-relaxed">
                {step}
              </li>
            ))}
          </ol>
        </div>
      )}
    </div>
  );
};
