import React, { useState } from 'react';
import { CheckSquare, Square, CheckCircle, XCircle, Lightbulb, RotateCcw } from 'lucide-react';
import { MultipleSelectBlockData } from './types';

interface MultipleSelectBlockProps {
  block: MultipleSelectBlockData;
  onAnswer?: (isCorrect: boolean, selectedIds: string[], attempts: number) => void;
}

export const MultipleSelectBlock: React.FC<MultipleSelectBlockProps> = ({ block, onAnswer }) => {
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [submitted, setSubmitted] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [attempts, setAttempts] = useState(0);

  const correctIds = block.options.filter((o) => o.isCorrect).map((o) => o.id);
  const isCorrect =
    correctIds.length === selectedIds.length &&
    correctIds.every((id) => selectedIds.includes(id));

  const toggleOption = (id: string) => {
    if (submitted && isCorrect) return;
    if (submitted) setSubmitted(false);

    if (selectedIds.includes(id)) {
      setSelectedIds(selectedIds.filter((item) => item !== id));
    } else {
      if (block.maxSelections && selectedIds.length >= block.maxSelections) {
        return;
      }
      setSelectedIds([...selectedIds, id]);
    }
  };

  const handleSubmit = () => {
    if (selectedIds.length === 0) return;
    const nextAttempts = attempts + 1;
    setAttempts(nextAttempts);
    setSubmitted(true);
    if (onAnswer) {
      onAnswer(isCorrect, selectedIds, nextAttempts);
    }
  };

  return (
    <div className="kw-glass-card p-6 space-y-4">
      <div className="flex items-center justify-between border-b border-slate-700/60 pb-3">
        <div className="flex items-center gap-2">
          <CheckSquare className="w-4 h-4 text-emerald-400" />
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-300">
            Бірнеше дұрыс жауапты тест (Мәнмәтіндік / Таңдаулы)
          </span>
        </div>
        <span className="text-xs text-slate-400">
          {block.minSelections ? `Кемінде ${block.minSelections} нұсқа` : 'Бірнешеуін таңда'}
        </span>
      </div>

      <div className="text-sm font-semibold text-slate-100 leading-relaxed">
        {block.question}
      </div>

      {block.instruction && (
        <p className="text-xs text-slate-400 italic">{block.instruction}</p>
      )}

      {/* Options List */}
      <div className="space-y-2 pt-1">
        {block.options.map((option) => {
          const isSelected = selectedIds.includes(option.id);
          let style =
            'border-slate-800 bg-slate-900/60 text-slate-200 hover:border-emerald-500/40 hover:bg-slate-800/60';

          if (submitted) {
            if (option.isCorrect && isSelected) {
              style = 'border-emerald-500 bg-emerald-950/40 text-emerald-200';
            } else if (!option.isCorrect && isSelected) {
              style = 'border-rose-500 bg-rose-950/40 text-rose-200';
            } else if (option.isCorrect && !isSelected) {
              style = 'border-amber-500/50 bg-amber-950/20 text-amber-200';
            }
          } else if (isSelected) {
            style = 'border-emerald-500 bg-emerald-950/30 text-emerald-100';
          }

          return (
            <button
              key={option.id}
              disabled={submitted && isCorrect}
              onClick={() => toggleOption(option.id)}
              className={`w-full text-left p-3 rounded-xl border text-xs sm:text-sm font-medium transition-all flex items-center justify-between cursor-pointer ${style}`}
            >
              <div className="flex items-center gap-3">
                <div className="text-emerald-400">
                  {isSelected ? (
                    <CheckSquare className="w-4 h-4" />
                  ) : (
                    <Square className="w-4 h-4 text-slate-500" />
                  )}
                </div>
                <span>{option.text}</span>
              </div>
              {submitted && (
                <div className="text-xs">
                  {option.isCorrect && <span className="text-emerald-400">✓ Дұрыс</span>}
                  {!option.isCorrect && isSelected && (
                    <span className="text-rose-400">✗ Қате</span>
                  )}
                </div>
              )}
            </button>
          );
        })}
      </div>

      {/* Footer Actions */}
      <div className="flex items-center justify-between pt-2">
        <div>
          {block.hint && !showHint && !isCorrect && (
            <button
              onClick={() => setShowHint(true)}
              className="text-xs text-amber-400/80 hover:text-amber-300 flex items-center gap-1.5 cursor-pointer"
            >
              <Lightbulb className="w-3.5 h-3.5" />
              <span>Көмек / Кеңес</span>
            </button>
          )}
        </div>

        <div className="flex items-center gap-2">
          {submitted && !isCorrect && (
            <button
              onClick={() => {
                setSubmitted(false);
                setSelectedIds([]);
              }}
              className="px-3 py-1.5 rounded-lg border border-slate-700 text-xs text-slate-300 hover:text-white cursor-pointer"
            >
              <RotateCcw className="w-3 h-3 inline mr-1" />
              Қайталау
            </button>
          )}
          {!submitted && (
            <button
              disabled={selectedIds.length === 0}
              onClick={handleSubmit}
              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-bold text-xs shadow-md shadow-emerald-600/30 transition-all cursor-pointer"
            >
              Жауапты бекіту
            </button>
          )}
        </div>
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
              <span>Барлық дұрыс жауаптар дәл табылды!</span>
            </div>
          ) : (
            <div>
              <div className="flex items-center gap-1.5 font-bold mb-1 text-rose-300">
                <XCircle className="w-3.5 h-3.5 text-rose-400" />
                <span>Жауап толық емес немесе артық таңдау бар.</span>
              </div>
              <p className="text-slate-300">
                Дұрыс нұсқалар сары/жасыл жиекпен белгіленді. Тағы бір рет ойланып қараңыз.
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
