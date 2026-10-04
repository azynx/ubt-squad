import React from 'react';
import { MicroLessonCard } from '../../types/story';
import { BookOpen, Sparkles, Lightbulb, Compass, ArrowRight } from 'lucide-react';
import { playChoiceClick } from '../../utils/storyAudio';

interface StoryMicroLessonViewProps {
  microLesson: MicroLessonCard;
  onContinue: () => void;
}

export const StoryMicroLessonView: React.FC<StoryMicroLessonViewProps> = ({
  microLesson,
  onContinue
}) => {
  return (
    <div className="rounded-3xl bg-slate-900/95 border border-sky-500/30 p-5 sm:p-7 shadow-2xl backdrop-blur-xl space-y-5 animate-in fade-in zoom-in-95 duration-200">
      {/* Header */}
      <div className="flex items-center justify-between gap-3 border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-xl bg-sky-500/15 border border-sky-500/30 text-sky-400 flex items-center justify-center shrink-0">
            <Compass className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] font-black uppercase tracking-wider text-sky-400">
              SQUAD Ғылыми Деректер Базасы
            </span>
            <h3 className="text-base sm:text-lg font-black text-white leading-tight">
              {microLesson.title}
            </h3>
          </div>
        </div>

        <span className="px-2.5 py-1 rounded-lg bg-sky-500/10 border border-sky-500/20 text-sky-300 text-xs font-bold">
          ⚡ 1 Минуттық Конспект
        </span>
      </div>

      {/* Main Concept Highlight */}
      <div className="p-4 rounded-2xl bg-gradient-to-r from-sky-950/40 via-slate-850 to-slate-850 border border-sky-500/20 space-y-1.5">
        <span className="text-[11px] font-bold text-sky-400 uppercase tracking-wider flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Негізгі заңдылық</span>
        </span>
        <p className="text-sm sm:text-base font-semibold text-slate-100 leading-relaxed">
          {microLesson.concept}
        </p>
      </div>

      {/* Visual Formula Card if provided */}
      {microLesson.formula && (
        <div className="p-4 rounded-2xl bg-slate-950 border border-amber-500/30 text-center space-y-1">
          <span className="text-[10px] font-bold uppercase tracking-wider text-amber-400">
            Математикалық модель
          </span>
          <div className="text-lg sm:text-2xl font-mono font-black text-amber-300 tracking-wide">
            {microLesson.formula}
          </div>
        </div>
      )}

      {/* Explanation & Diagram note */}
      <div className="text-xs sm:text-sm text-slate-300 leading-relaxed space-y-2">
        <p>{microLesson.explanation}</p>
        {microLesson.diagramNote && (
          <div className="p-3 rounded-xl bg-slate-800/80 border border-slate-700 text-slate-200 text-xs italic flex items-start gap-2">
            <span className="text-base">💡</span>
            <span>{microLesson.diagramNote}</span>
          </div>
        )}
      </div>

      {/* Real Situation Example */}
      <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-xs text-emerald-200 flex items-start gap-2.5">
        <Lightbulb className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
        <div>
          <strong className="text-emerald-300 font-bold block mb-0.5">Өмірдегі нақты мысал:</strong>
          <span>{microLesson.example}</span>
        </div>
      </div>

      {/* Action Button */}
      <div className="pt-2 flex justify-end">
        <button
          onClick={() => {
            playChoiceClick();
            onContinue();
          }}
          className="w-full sm:w-auto px-6 py-3.5 rounded-2xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-black text-xs sm:text-sm flex items-center justify-center gap-2 shadow-lg shadow-sky-500/25 transition-all cursor-pointer active:scale-95 touch-manipulation"
        >
          <span>Тәжірибеде тексеру</span>
          <ArrowRight className="w-4 h-4 stroke-[3]" />
        </button>
      </div>
    </div>
  );
};
