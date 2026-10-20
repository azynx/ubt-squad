import React, { useState } from 'react';
import { Layers, RotateCw, Check, X, ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';
import { FlashcardBlockData } from './types';
import { MathFormula } from './MathFormula';

export const FlashcardBlock: React.FC<{ block: FlashcardBlockData }> = ({ block }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [knownCards, setKnownCards] = useState<string[]>([]);
  const [reviewCards, setReviewCards] = useState<string[]>([]);

  const card = block.cards[currentIndex];

  const handleNext = () => {
    setIsFlipped(false);
    if (currentIndex < block.cards.length - 1) {
      setCurrentIndex(currentIndex + 1);
    }
  };

  const handlePrev = () => {
    setIsFlipped(false);
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
    }
  };

  const markKnown = () => {
    if (!knownCards.includes(card.id)) {
      setKnownCards([...knownCards, card.id]);
      setReviewCards(reviewCards.filter((id) => id !== card.id));
    }
    handleNext();
  };

  const markReview = () => {
    if (!reviewCards.includes(card.id)) {
      setReviewCards([...reviewCards, card.id]);
      setKnownCards(knownCards.filter((id) => id !== card.id));
    }
    handleNext();
  };

  return (
    <div className="kw-glass-card p-6 space-y-4">
      <div className="flex items-center justify-between border-b border-slate-700/60 pb-3">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-pink-500/10 border border-pink-500/30 flex items-center justify-center text-pink-400">
            <Layers className="w-4 h-4" />
          </div>
          <h3 className="text-lg font-bold text-slate-100">{block.title}</h3>
        </div>
        <div className="flex items-center gap-2 text-xs font-mono text-slate-400">
          <span>{currentIndex + 1}</span>
          <span>/</span>
          <span>{block.cards.length} карточка</span>
        </div>
      </div>

      {/* 3D-Like Flipping Card */}
      <div
        onClick={() => setIsFlipped(!isFlipped)}
        className="w-full min-h-[180px] p-6 rounded-2xl bg-gradient-to-br from-slate-900 to-indigo-950/40 border border-indigo-500/30 flex flex-col items-center justify-center text-center cursor-pointer select-none transition-all hover:border-indigo-400/50 shadow-inner group"
      >
        <span className="text-[10px] uppercase font-bold tracking-widest text-indigo-400/80 mb-2 flex items-center gap-1">
          <RotateCw className="w-3 h-3 group-hover:rotate-180 transition-transform duration-500" />
          {isFlipped ? 'Артқы жағы (Анықтама)' : 'Алдыңғы жағы (Сұрақ / Ұғым)'}
        </span>

        <div className="text-base sm:text-lg font-bold text-white max-w-lg leading-snug">
          {isFlipped ? card.back : card.front}
        </div>

        {card.formula && isFlipped && (
          <div className="mt-3">
            <MathFormula formula={card.formula} block />
          </div>
        )}

        {card.tip && isFlipped && (
          <div className="mt-3 text-xs text-amber-300/90 italic max-w-md">
            💡 {card.tip}
          </div>
        )}

        <span className="text-[11px] text-slate-400 mt-4 group-hover:text-slate-200 transition-colors">
          Аудару үшін басыңыз ↺
        </span>
      </div>

      {/* Navigation and Feedback Controls */}
      <div className="flex items-center justify-between pt-1">
        <div className="flex items-center gap-1.5">
          <button
            disabled={currentIndex === 0}
            onClick={handlePrev}
            className="p-2 rounded-lg border border-slate-700 bg-slate-800/80 disabled:opacity-40 text-slate-300 hover:text-white cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            disabled={currentIndex === block.cards.length - 1}
            onClick={handleNext}
            className="p-2 rounded-lg border border-slate-700 bg-slate-800/80 disabled:opacity-40 text-slate-300 hover:text-white cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={markReview}
            className="px-3.5 py-1.5 rounded-xl border border-rose-500/40 bg-rose-950/30 text-rose-300 hover:bg-rose-900/40 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
            <span>Қайталау керек</span>
          </button>
          <button
            onClick={markKnown}
            className="px-3.5 py-1.5 rounded-xl border border-emerald-500/40 bg-emerald-950/30 text-emerald-300 hover:bg-emerald-900/40 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Check className="w-3.5 h-3.5" />
            <span>Білемін</span>
          </button>
        </div>
      </div>

      {/* Flashcard completion tally */}
      <div className="flex items-center justify-between text-xs text-slate-400 border-t border-slate-800 pt-2">
        <span>
          Меңгерілген: <strong className="text-emerald-400">{knownCards.length}</strong>
        </span>
        <span>
          Қайталауда: <strong className="text-rose-400">{reviewCards.length}</strong>
        </span>
      </div>
    </div>
  );
};
