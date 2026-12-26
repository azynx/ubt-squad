import React, { useState, useEffect } from 'react';
import { BookX, CheckCircle2, RotateCcw, Sparkles, Calendar, Clock, AlertCircle, ArrowRight } from 'lucide-react';
import { AliMistakeItem } from '../../data/aliCourse/types';
import { useApp } from '../../context/AppContext';
import { doc, getDocs, collection, setDoc, updateDoc } from 'firebase/firestore';
import { db } from '../../lib/firebase';

interface AliMistakesBankViewProps {
  onStartReview?: (mistakes: AliMistakeItem[]) => void;
}

export const AliMistakesBankView: React.FC<AliMistakesBankViewProps> = () => {
  const { currentUser, addXpNotification } = useApp();
  const [mistakes, setMistakes] = useState<AliMistakeItem[]>([]);
  const [activeTab, setActiveTab] = useState<'due' | 'all' | 'mastered'>('due');
  const [reviewingIndex, setReviewingIndex] = useState<number | null>(null);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [showExplanation, setShowExplanation] = useState(false);

  const storageKey = `ali_mistakes_${currentUser?.id || 'local'}`;

  // Load mistakes from localStorage and Firestore
  const loadMistakes = async () => {
    // 1. Local
    const local = localStorage.getItem(storageKey);
    let items: AliMistakeItem[] = local ? JSON.parse(local) : [];

    // 2. Cloud Firestore if user signed in
    if (currentUser?.id) {
      try {
        const snap = await getDocs(collection(db, 'users', currentUser.id, 'ali_mistakes'));
        if (!snap.empty) {
          const cloudItems: AliMistakeItem[] = [];
          snap.forEach((d) => cloudItems.push(d.data() as AliMistakeItem));
          // Merge
          const map = new Map<string, AliMistakeItem>();
          items.forEach((m) => map.set(m.id || m.questionId, m));
          cloudItems.forEach((m) => map.set(m.id || m.questionId, m));
          items = Array.from(map.values());
        }
      } catch (e) {
        console.warn('Could not sync mistakes from firestore:', e);
      }
    }

    setMistakes(items);
  };

  useEffect(() => {
    loadMistakes();
  }, [currentUser?.id]);

  const saveMistakes = async (newItems: AliMistakeItem[]) => {
    setMistakes(newItems);
    localStorage.setItem(storageKey, JSON.stringify(newItems));

    if (currentUser?.id) {
      try {
        for (const item of newItems) {
          await setDoc(doc(db, 'users', currentUser.id, 'ali_mistakes', item.id || item.questionId), item);
        }
      } catch (_) {}
    }
  };

  const now = new Date();

  const dueMistakes = mistakes.filter((m) => {
    if (m.resolved || m.stage >= 5) return false;
    const reviewDate = new Date(m.nextReviewDate);
    return reviewDate <= now;
  });

  const masteredMistakes = mistakes.filter((m) => m.resolved || m.stage >= 5);

  const getStageTitle = (stage: number) => {
    switch (stage) {
      case 0: return '1-күн (Жаңа қате)';
      case 1: return '3-күн (Бекіту)';
      case 2: return '7-күн (Апталық)';
      case 3: return '14-күн (2 апта)';
      case 4: return '30-күн (Айлық)';
      default: return 'Толық меңгерілді 🎯';
    }
  };

  const handleSelectOption = (idx: number) => {
    if (showExplanation) return;
    setSelectedOption(idx);
    setShowExplanation(true);

    if (reviewingIndex !== null && dueMistakes[reviewingIndex]) {
      const current = dueMistakes[reviewingIndex];
      const isCorrect = idx === current.correctAnswerIndex;

      const updated = mistakes.map((m) => {
        if (m.id === current.id) {
          const nextStage = isCorrect ? m.stage + 1 : 0;
          const intervals = [1, 3, 7, 14, 30, 999];
          const nextDays = intervals[Math.min(nextStage, intervals.length - 1)];
          const nextDate = new Date();
          nextDate.setDate(nextDate.getDate() + nextDays);

          return {
            ...m,
            stage: nextStage,
            resolved: nextStage >= 5,
            nextReviewDate: nextDate.toISOString()
          };
        }
        return m;
      });

      if (isCorrect) {
        addXpNotification(15, 'Қате сұрақ қайталанды! +15 XP');
      }

      saveMistakes(updated);
    }
  };

  const handleNextReviewItem = () => {
    setSelectedOption(null);
    setShowExplanation(false);
    if (reviewingIndex !== null && reviewingIndex + 1 < dueMistakes.length) {
      setReviewingIndex(reviewingIndex + 1);
    } else {
      setReviewingIndex(null);
    }
  };

  return (
    <div className="max-w-5xl mx-auto py-4 sm:py-6 px-3 sm:px-4">
      {/* Header */}
      <div className="bg-gradient-to-r from-slate-900 via-rose-950/30 to-slate-900 border border-slate-800 rounded-3xl p-5 sm:p-8 mb-6 sm:mb-8">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-500/20 text-rose-300 text-xs font-bold uppercase mb-2">
              <BookX className="w-3.5 h-3.5" />
              <span>Эббингауз алгоритмі</span>
            </div>
            <h1 className="text-xl sm:text-3xl font-extrabold text-white mb-1">
              Интервалды Қателер банкі
            </h1>
            <p className="text-slate-300 text-xs sm:text-sm leading-relaxed">
              Тест кезінде қателескен сұрақтарыңыз автоматты түрде осында жинақталып, 1, 3, 7, 14, 30 күн сайын қайталауға жіберіледі.
            </p>
          </div>

          {dueMistakes.length > 0 && reviewingIndex === null && (
            <button
              onClick={() => setReviewingIndex(0)}
              className="w-full sm:w-auto min-h-[46px] px-6 py-3 rounded-2xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm flex items-center justify-center gap-2 shadow-lg shadow-amber-500/20 active:scale-95 transition-all shrink-0 touch-manipulation"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Қайталауды бастау ({dueMistakes.length})</span>
            </button>
          )}
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-3 gap-2 sm:gap-3 mt-5 sm:mt-6">
          <div className="bg-slate-950/60 border border-slate-800 rounded-2xl p-2.5 sm:p-4 text-center">
            <div className="text-xl sm:text-3xl font-black text-rose-400">{dueMistakes.length}</div>
            <div className="text-[10px] sm:text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Бүгінге</div>
          </div>
          <div className="bg-slate-950/60 border border-slate-800 rounded-2xl p-2.5 sm:p-4 text-center">
            <div className="text-xl sm:text-3xl font-black text-amber-400">{mistakes.length}</div>
            <div className="text-[10px] sm:text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Жалпы қате</div>
          </div>
          <div className="bg-slate-950/60 border border-slate-800 rounded-2xl p-2.5 sm:p-4 text-center">
            <div className="text-xl sm:text-3xl font-black text-emerald-400">{masteredMistakes.length}</div>
            <div className="text-[10px] sm:text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Меңгерілді</div>
          </div>
        </div>
      </div>

      {/* Active Review Mode */}
      {reviewingIndex !== null && dueMistakes[reviewingIndex] ? (
        <div className="bg-slate-900 border border-amber-500/40 rounded-3xl p-5 sm:p-8 shadow-2xl mb-8">
          <div className="flex items-center justify-between mb-4">
            <div className="text-xs font-bold text-amber-400 truncate pr-2">
              Сұрақ {reviewingIndex + 1} / {dueMistakes.length} • {dueMistakes[reviewingIndex].lessonTitle}
            </div>
            <button
              onClick={() => setReviewingIndex(null)}
              className="text-xs text-slate-400 hover:text-white px-2 py-1 rounded-lg bg-slate-800 shrink-0"
            >
              Шығу
            </button>
          </div>

          <h2 className="text-base sm:text-xl font-bold text-white mb-5 leading-relaxed">
            {dueMistakes[reviewingIndex].q}
          </h2>

          <div className="space-y-2.5 mb-5">
            {dueMistakes[reviewingIndex].options.map((opt, i) => {
              const isSelected = selectedOption === i;
              const isCorrect = i === dueMistakes[reviewingIndex].correctAnswerIndex;

              let btnStyle = 'bg-slate-800/80 border-slate-700 text-slate-200 hover:bg-slate-750';
              if (showExplanation) {
                if (isCorrect) {
                  btnStyle = 'bg-emerald-500/20 border-emerald-500/50 text-emerald-200 font-bold';
                } else if (isSelected) {
                  btnStyle = 'bg-rose-500/20 border-rose-500/50 text-rose-300';
                }
              }

              return (
                <button
                  key={i}
                  disabled={showExplanation}
                  onClick={() => handleSelectOption(i)}
                  className={`w-full text-left min-h-[46px] p-3.5 sm:p-4 rounded-xl border text-xs sm:text-sm transition-all flex items-center justify-between gap-2 touch-manipulation ${btnStyle}`}
                >
                  <span className="leading-snug">{opt}</span>
                  {showExplanation && isCorrect && <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />}
                </button>
              );
            })}
          </div>

          {showExplanation && (
            <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-4 mb-5">
              <div className="text-xs font-bold text-amber-400 mb-1">💡 Түсіндірме:</div>
              <div className="text-xs text-slate-300 leading-relaxed">
                {dueMistakes[reviewingIndex].why}
              </div>
            </div>
          )}

          {showExplanation && (
            <div className="flex flex-col sm:flex-row justify-end">
              <button
                onClick={handleNextReviewItem}
                className="w-full sm:w-auto min-h-[48px] px-6 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm flex items-center justify-center gap-2 touch-manipulation shadow-md"
              >
                <span>{reviewingIndex + 1 < dueMistakes.length ? 'Келесі сұрақ' : 'Қайталауды аяқтау'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      ) : (
        /* Mistake List Tabs */
        <div>
          <div className="flex gap-2 border-b border-slate-800 pb-3 mb-6 overflow-x-auto scrollbar-none">
            <button
              onClick={() => setActiveTab('due')}
              className={`min-h-[40px] px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                activeTab === 'due' ? 'bg-amber-500 text-slate-950' : 'bg-slate-800 text-slate-300'
              }`}
            >
              Қайталау қажет ({dueMistakes.length})
            </button>
            <button
              onClick={() => setActiveTab('all')}
              className={`min-h-[40px] px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                activeTab === 'all' ? 'bg-amber-500 text-slate-950' : 'bg-slate-800 text-slate-300'
              }`}
            >
              Барлық қателер ({mistakes.length})
            </button>
            <button
              onClick={() => setActiveTab('mastered')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                activeTab === 'mastered' ? 'bg-amber-500 text-slate-950' : 'bg-slate-800 text-slate-300'
              }`}
            >
              Меңгерілгендер ({masteredMistakes.length})
            </button>
          </div>

          {mistakes.length === 0 ? (
            <div className="text-center py-12 bg-slate-900/40 border border-slate-800 rounded-3xl p-8">
              <div className="text-4xl mb-3">🎉</div>
              <h3 className="text-lg font-bold text-white mb-1">Қателер банкі таза!</h3>
              <p className="text-xs text-slate-400 max-w-sm mx-auto">
                Сізде әлі қателіктер тіркелмеген немесе барлық сұрақтар сәтті меңгерілген. Курстың деңгейлерін өтіп көріңіз!
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {(activeTab === 'due' ? dueMistakes : activeTab === 'mastered' ? masteredMistakes : mistakes).map((m) => (
                <div
                  key={m.id || m.questionId}
                  className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-amber-400">{m.lessonTitle}</span>
                      <span className="px-2 py-0.5 rounded-full bg-slate-800 text-slate-400 text-[10px] font-semibold">
                        {getStageTitle(m.stage)}
                      </span>
                    </div>
                    <div className="text-white font-medium">{m.q}</div>
                    <div className="text-slate-400 text-[11px]">{m.why}</div>
                  </div>

                  <div className="text-right shrink-0">
                    <div className="text-[10px] text-slate-500">Келесі қайталау:</div>
                    <div className="text-amber-300 font-mono font-bold">
                      {new Date(m.nextReviewDate).toLocaleDateString('kk-KZ', { month: 'short', day: 'numeric' })}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
