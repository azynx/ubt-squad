import React, { useState } from 'react';
import { Puzzle, CheckCircle2, RotateCcw, ArrowDownUp, Check } from 'lucide-react';
import { InteractiveExerciseBlockData, MatchPair } from './types';

export const InteractiveExerciseBlock: React.FC<{
  block: InteractiveExerciseBlockData;
  onComplete?: () => void;
}> = ({ block, onComplete }) => {
  // 1. MATCH PAIRS STATE
  const [selectedTermId, setSelectedTermId] = useState<string | null>(null);
  const [matchedPairIds, setMatchedPairIds] = useState<string[]>([]);
  const [mismatchError, setMismatchError] = useState(false);

  // 2. REORDER STEPS STATE
  const initialSteps = block.orderedSteps ? [...block.orderedSteps].sort(() => Math.random() - 0.5) : [];
  const [currentOrder, setCurrentOrder] = useState<Array<{ id: string; text: string }>>(initialSteps);
  const [isOrderChecked, setIsOrderChecked] = useState(false);
  const [isOrderCorrect, setIsOrderCorrect] = useState(false);

  // MATCH PAIR HANDLER
  const handleTermClick = (id: string) => {
    if (matchedPairIds.includes(id)) return;
    setMismatchError(false);
    setSelectedTermId(id);
  };

  const handleDefClick = (pairId: string) => {
    if (!selectedTermId || matchedPairIds.includes(pairId)) return;
    if (selectedTermId === pairId) {
      const nextMatched = [...matchedPairIds, pairId];
      setMatchedPairIds(nextMatched);
      setSelectedTermId(null);
      setMismatchError(false);
      if (block.pairs && nextMatched.length === block.pairs.length && onComplete) {
        onComplete();
      }
    } else {
      setMismatchError(true);
      setTimeout(() => setMismatchError(false), 1500);
    }
  };

  // REORDER STEP HANDLER
  const moveStep = (index: number, direction: 'up' | 'down') => {
    setIsOrderChecked(false);
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= currentOrder.length) return;
    const next = [...currentOrder];
    const [moved] = next.splice(index, 1);
    next.splice(targetIndex, 0, moved);
    setCurrentOrder(next);
  };

  const checkOrder = () => {
    if (!block.orderedSteps) return;
    const correct = currentOrder.every((item, idx) => item.id === block.orderedSteps![idx].id);
    setIsOrderCorrect(correct);
    setIsOrderChecked(true);
    if (correct && onComplete) {
      onComplete();
    }
  };

  return (
    <div className="kw-glass-card p-6 space-y-4">
      <div className="flex items-center justify-between border-b border-slate-700/60 pb-3">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-teal-500/10 border border-teal-500/30 flex items-center justify-center text-teal-400">
            <Puzzle className="w-4 h-4" />
          </div>
          <h3 className="text-lg font-bold text-slate-100">{block.title}</h3>
        </div>
        <span className="text-xs uppercase font-bold tracking-wider text-teal-300">
          Интерактивті жаттығу
        </span>
      </div>

      <p className="text-sm text-slate-300 leading-relaxed">{block.prompt}</p>

      {/* MODE 1: MATCH PAIRS */}
      {block.exerciseType === 'match_pairs' && block.pairs && (
        <div className="space-y-4 pt-1">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {/* Terms Column */}
            <div className="space-y-2">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">
                Ұғымдар / Терминдер
              </span>
              {block.pairs.map((p) => {
                const isMatched = matchedPairIds.includes(p.id);
                const isSelected = selectedTermId === p.id;
                return (
                  <button
                    key={p.id}
                    disabled={isMatched}
                    onClick={() => handleTermClick(p.id)}
                    className={`w-full text-left p-3 rounded-xl border text-xs sm:text-sm font-medium transition-all cursor-pointer ${
                      isMatched
                        ? 'border-emerald-500/50 bg-emerald-950/20 text-emerald-300 opacity-60'
                        : isSelected
                        ? 'border-teal-400 bg-teal-950/50 text-white ring-1 ring-teal-400'
                        : 'border-slate-800 bg-slate-900/80 text-slate-200 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span>{p.term}</span>
                      {isMatched && <Check className="w-3.5 h-3.5 text-emerald-400" />}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Definitions Column (shuffled) */}
            <div className="space-y-2">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">
                Анықтамалары / Сипаттамалары
              </span>
              {block.pairs.map((p) => {
                const isMatched = matchedPairIds.includes(p.id);
                return (
                  <button
                    key={p.id}
                    disabled={isMatched}
                    onClick={() => handleDefClick(p.id)}
                    className={`w-full text-left p-3 rounded-xl border text-xs sm:text-sm font-medium transition-all cursor-pointer ${
                      isMatched
                        ? 'border-emerald-500/50 bg-emerald-950/20 text-emerald-300 opacity-60'
                        : selectedTermId
                        ? 'border-indigo-500/40 bg-slate-900/90 text-slate-200 hover:border-teal-400 hover:bg-slate-800'
                        : 'border-slate-800 bg-slate-900/60 text-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span>{p.definition}</span>
                      {isMatched && <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0 ml-2" />}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {mismatchError && (
            <div className="p-2.5 rounded-lg bg-rose-950/30 border border-rose-500/30 text-rose-300 text-xs">
              Сәйкестік қате! Терминді қайта таңдап, басқа анықтамамен байланыстырып көріңіз.
            </div>
          )}

          {matchedPairIds.length === block.pairs.length && (
            <div className="p-3.5 rounded-xl bg-emerald-950/30 border border-emerald-500/30 text-emerald-200 text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span>{block.successMessage || 'Барлық ұғымдар мен анықтамалар сәтті сәйкестендірілді!'}</span>
            </div>
          )}
        </div>
      )}

      {/* MODE 2: REORDER STEPS */}
      {block.exerciseType === 'reorder_steps' && (
        <div className="space-y-3 pt-1">
          <div className="space-y-2">
            {currentOrder.map((step, idx) => (
              <div
                key={step.id}
                className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 flex items-center justify-between gap-3 text-xs sm:text-sm text-slate-200"
              >
                <div className="flex items-center gap-3">
                  <span className="w-6 h-6 rounded-lg bg-slate-800 text-slate-400 font-mono text-xs flex items-center justify-center font-bold">
                    {idx + 1}
                  </span>
                  <span>{step.text}</span>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    disabled={idx === 0}
                    onClick={() => moveStep(idx, 'up')}
                    className="p-1 rounded bg-slate-800 hover:bg-slate-700 disabled:opacity-30 text-slate-300 cursor-pointer"
                  >
                    ↑
                  </button>
                  <button
                    disabled={idx === currentOrder.length - 1}
                    onClick={() => moveStep(idx, 'down')}
                    className="p-1 rounded bg-slate-800 hover:bg-slate-700 disabled:opacity-30 text-slate-300 cursor-pointer"
                  >
                    ↓
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="flex items-center justify-between pt-2">
            <button
              onClick={() => {
                setCurrentOrder(initialSteps);
                setIsOrderChecked(false);
              }}
              className="px-3 py-1.5 rounded-lg border border-slate-700 text-xs text-slate-300 hover:text-white flex items-center gap-1 cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              Бастапқы күй
            </button>
            <button
              onClick={checkOrder}
              className="px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-500 text-white font-bold text-xs shadow-md shadow-teal-600/30 transition-all cursor-pointer"
            >
              Реттілікті тексеру
            </button>
          </div>

          {isOrderChecked && (
            <div
              className={`p-3 rounded-xl border text-xs ${
                isOrderCorrect
                  ? 'bg-emerald-950/20 border-emerald-500/30 text-emerald-200'
                  : 'bg-rose-950/20 border-rose-500/30 text-rose-200'
              }`}
            >
              {isOrderCorrect ? (
                <div className="flex items-center gap-1.5 font-bold">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Дұрыс ретпен орналастырылды!</span>
                </div>
              ) : (
                <div>Қадамдардың логикалық реті қате. Сызба бойынша қайта тексеріп көріңіз.</div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
