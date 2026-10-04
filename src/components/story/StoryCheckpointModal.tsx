import React from 'react';
import { StoryChapter } from '../../types/story';
import { ShieldCheck, Sparkles, ArrowRight, MapPin, Award, CheckCircle2 } from 'lucide-react';
import { playSuccessChime } from '../../utils/storyAudio';

interface StoryCheckpointModalProps {
  chapter: StoryChapter;
  onNextChapter?: () => void;
  onReturnToMap: () => void;
}

export const StoryCheckpointModal: React.FC<StoryCheckpointModalProps> = ({
  chapter,
  onNextChapter,
  onReturnToMap
}) => {
  React.useEffect(() => {
    playSuccessChime();
  }, []);

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div className="relative rounded-3xl bg-slate-900 border border-amber-500/40 p-6 sm:p-8 max-w-md w-full text-center space-y-5 shadow-2xl overflow-hidden">
        {/* Glow ambient */}
        <div className="absolute -top-16 -right-16 w-48 h-48 bg-amber-500/20 rounded-full blur-3xl pointer-events-none" />

        {/* Badge Icon */}
        <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-3xl bg-gradient-to-tr from-amber-500 to-yellow-400 text-slate-950 flex items-center justify-center text-3xl sm:text-4xl mx-auto shadow-xl shadow-amber-500/25 border-2 border-amber-300">
          ⚡
        </div>

        <div>
          <span className="text-[11px] font-black uppercase tracking-wider text-amber-400">
            {chapter.code} ТАРАУЫ ОЙДАҒЫДАЙ АЯҚТАЛДЫ!
          </span>
          <h2 className="text-xl sm:text-2xl font-black text-white mt-1">
            {chapter.title}
          </h2>
          <p className="text-xs text-slate-300 mt-1.5 leading-relaxed">
            Сіз осы сектордағы физикалық заңдарды дәлелдеп, қаланың қозғалыс жүйесін қалпына келтірдіңіз.
          </p>
        </div>

        {/* Reward & Telemetry Cards */}
        <div className="grid grid-cols-2 gap-3 py-1">
          <div className="p-3.5 rounded-2xl bg-slate-800/80 border border-slate-700/80 text-center">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
              Марапат
            </span>
            <span className="text-lg font-black text-amber-400">
              +{chapter.xpReward} XP
            </span>
          </div>

          <div className="p-3.5 rounded-2xl bg-slate-800/80 border border-slate-700/80 text-center">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
              Қала жүйесі
            </span>
            <span className="text-lg font-black text-emerald-400">
              ТҰРАҚТАНДЫ ✓
            </span>
          </div>
        </div>

        {/* Buttons */}
        <div className="space-y-2.5 pt-2">
          {onNextChapter && (
            <button
              onClick={onNextChapter}
              className="w-full py-4 rounded-2xl bg-gradient-to-r from-amber-500 to-amber-400 hover:from-amber-400 hover:to-amber-300 text-slate-950 font-black text-xs sm:text-sm flex items-center justify-center gap-2 shadow-xl shadow-amber-500/25 transition-all cursor-pointer active:scale-95 touch-manipulation"
            >
              <span>Келесі тарауға өту</span>
              <ArrowRight className="w-4 h-4 stroke-[3]" />
            </button>
          )}

          <button
            onClick={onReturnToMap}
            className="w-full py-3.5 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs sm:text-sm transition-colors cursor-pointer"
          >
            NEXUS картасына оралу
          </button>
        </div>
      </div>
    </div>
  );
};
