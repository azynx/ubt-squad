import React, { useState } from 'react';
import {
  RotateCw,
  Sparkles,
  Check,
  ChevronLeft,
  ChevronRight,
  Filter,
  Brain,
  Award,
  Shuffle,
  Volume2
} from 'lucide-react';
import { ALL_DJT_FLASHCARDS, ALINUR_DJT_PERIODS } from '../../data/alinurDjtCourse/periodsData';
import { DjtFlashcard, HistoricalPeriodId } from '../../data/alinurDjtCourse/types';
import { recordRecallAttempt } from '../../services/learningEventService';

interface AlinurDjtFlashcardsViewProps {
  onAddXp?: (amount: number, reason: string) => void;
}

export const AlinurDjtFlashcardsView: React.FC<AlinurDjtFlashcardsViewProps> = ({ onAddXp }) => {
  const [selectedPeriod, setSelectedPeriod] = useState<string>('all');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [masteredIds, setMasteredIds] = useState<Set<string>>(new Set());

  // Filter flashcards
  const filteredCards: DjtFlashcard[] = ALL_DJT_FLASHCARDS.filter((card) => {
    if (selectedPeriod !== 'all' && card.period !== selectedPeriod) return false;
    if (selectedCategory !== 'all' && card.category !== selectedCategory) return false;
    return true;
  });

  const currentCard: DjtFlashcard | undefined = filteredCards[currentIndex];

  const handleNext = () => {
    setIsFlipped(false);
    if (currentIndex < filteredCards.length - 1) {
      setCurrentIndex((prev) => prev + 1);
    } else {
      setCurrentIndex(0);
    }
  };

  const handlePrev = () => {
    setIsFlipped(false);
    if (currentIndex > 0) {
      setCurrentIndex((prev) => prev - 1);
    } else {
      setCurrentIndex(filteredCards.length - 1);
    }
  };

  const handleMarkMastered = (cardId: string) => {
    setMasteredIds((prev) => {
      const next = new Set(prev);
      next.add(cardId);
      return next;
    });

    const currentCard = filteredCards[currentIndex];
    if (currentCard) {
      recordRecallAttempt({
        cardOrQuestionId: cardId,
        subjectId: 'djt',
        topicId: currentCard.period,
        correct: true
      }).catch((err) => {
        console.debug('[LearningEventEngine] Recall event note:', err);
      });
    }

    if (onAddXp) {
      onAddXp(5, 'ДЖТ флэш-картасын жаттау');
    }
    handleNext();
  };

  const handleShuffle = () => {
    setIsFlipped(false);
    setCurrentIndex(Math.floor(Math.random() * filteredCards.length));
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Header */}
      <div className="text-center space-y-2">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-300 text-xs font-bold uppercase">
          <Brain className="w-3.5 h-3.5" />
          <span>Интервалды қайталау тренажеры</span>
        </div>
        <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
          ДЖТ Интерактивті флэш-карталары
        </h2>
        <p className="text-slate-400 text-xs sm:text-sm max-w-lg mx-auto">
          Дүниежүзі тарихының күрделі даталарын, бітім шарттары мен тарихи тұлғаларын көзді жұмып жатқа біліңіз.
        </p>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center justify-center gap-2">
        <button
          onClick={() => { setSelectedPeriod('all'); setCurrentIndex(0); setIsFlipped(false); }}
          className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
            selectedPeriod === 'all'
              ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20'
              : 'bg-slate-900 border border-slate-800 text-slate-400 hover:text-white'
          }`}
        >
          Барлық дәуірлер ({ALL_DJT_FLASHCARDS.length})
        </button>
        {ALINUR_DJT_PERIODS.map((period) => (
          <button
            key={period.id}
            onClick={() => { setSelectedPeriod(period.id); setCurrentIndex(0); setIsFlipped(false); }}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
              selectedPeriod === period.id
                ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20'
                : 'bg-slate-900 border border-slate-800 text-slate-400 hover:text-white'
            }`}
          >
            {period.title}
          </button>
        ))}
      </div>

      {/* Progress Counter & Controls */}
      <div className="flex items-center justify-between px-2">
        <span className="text-xs text-slate-400 font-semibold">
          Карта: <span className="text-amber-400 font-bold">{filteredCards.length > 0 ? currentIndex + 1 : 0}</span> / {filteredCards.length}
        </span>

        <div className="flex items-center gap-2">
          <button
            onClick={handleShuffle}
            className="p-2 rounded-xl bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-400 hover:text-amber-400 text-xs flex items-center gap-1 font-semibold"
            title="Кездейсоқ араластыру"
          >
            <Shuffle className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Араластыру</span>
          </button>

          <span className="px-2.5 py-1 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-bold flex items-center gap-1">
            <Check className="w-3 h-3" />
            <span>Меңгерілді: {masteredIds.size}</span>
          </span>
        </div>
      </div>

      {/* 3D Flip Card */}
      {currentCard ? (
        <div
          onClick={() => setIsFlipped((prev) => !prev)}
          className="w-full min-h-[280px] sm:min-h-[340px] bg-gradient-to-b from-slate-900 via-slate-900 to-slate-950 border-2 border-amber-500/40 hover:border-amber-400/80 rounded-3xl p-6 sm:p-10 flex flex-col justify-between items-center text-center cursor-pointer shadow-2xl relative select-none transition-all group active:scale-[0.99]"
        >
          {/* Card Top Label */}
          <div className="w-full flex items-center justify-between text-xs text-slate-400">
            <span className="px-2.5 py-0.5 rounded-full bg-slate-800 text-amber-300 font-semibold border border-slate-700">
              {currentCard.category === 'date'
                ? '📅 Маңызды дата'
                : currentCard.category === 'person'
                ? '👑 Тарихи тұлға'
                : currentCard.category === 'treaty'
                ? '📜 Бітім шарты / Құжат'
                : '💡 Термин'}
            </span>

            <div className="flex items-center gap-1 text-slate-400 group-hover:text-amber-400 transition-colors">
              <RotateCw className="w-3.5 h-3.5" />
              <span>Аудару</span>
            </div>
          </div>

          {/* Card Center Content */}
          <div className="my-auto py-6">
            {!isFlipped ? (
              <div className="space-y-3">
                <span className="text-xs uppercase tracking-widest text-slate-500 font-bold">Сұрақ / Оқиға</span>
                <h3 className="text-2xl sm:text-4xl font-extrabold text-white group-hover:text-amber-300 transition-colors">
                  {currentCard.front}
                </h3>
                {currentCard.mnemonicHint && (
                  <p className="text-xs text-slate-400 italic">
                    💡 Көмек: {currentCard.mnemonicHint}
                  </p>
                )}
              </div>
            ) : (
              <div className="space-y-3 animate-in fade-in duration-200">
                <span className="text-xs uppercase tracking-widest text-emerald-400 font-bold">Жауап & Мәні</span>
                <p className="text-lg sm:text-2xl text-slate-100 font-medium leading-relaxed max-w-xl mx-auto">
                  {currentCard.back}
                </p>
              </div>
            )}
          </div>

          {/* Card Bottom Indicator */}
          <div className="text-[11px] text-slate-500">
            {isFlipped ? 'Артқы беті • Қайта басып сұрақты көріңіз' : 'Басып толық жауабын оқыңыз'}
          </div>
        </div>
      ) : (
        <div className="p-8 text-center bg-slate-900 border border-slate-800 rounded-3xl text-slate-400">
          Бұл санатта әзірге карталар жоқ
        </div>
      )}

      {/* Navigation & Action Buttons */}
      {currentCard && (
        <div className="flex items-center gap-3">
          <button
            onClick={handlePrev}
            className="p-4 rounded-2xl bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-300 transition-colors"
            title="Алдыңғы"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          <button
            onClick={() => handleMarkMastered(currentCard.id)}
            className="flex-1 py-4 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-sm sm:text-base flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/20 active:scale-98 transition-all"
          >
            <Check className="w-5 h-5" />
            <span>Меңгердім (+5 XP)</span>
          </button>

          <button
            onClick={handleNext}
            className="p-4 rounded-2xl bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-300 transition-colors"
            title="Келесі"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      )}
    </div>
  );
};
