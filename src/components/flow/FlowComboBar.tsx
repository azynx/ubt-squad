import React, { useEffect, useState } from 'react';
import { Flame, Trophy } from 'lucide-react';
import { ComboMilestone } from '../../types/flow';

interface FlowComboBarProps {
  currentCombo: number;
  bestCombo: number;
  questionsAnswered: number;
  brokenMessage: boolean;
  activeMilestone: ComboMilestone | null;
  onDismissMilestone?: () => void;
}

export const FlowComboBar: React.FC<FlowComboBarProps> = ({
  currentCombo,
  bestCombo,
  questionsAnswered,
  brokenMessage,
  activeMilestone
}) => {
  const [pulse, setPulse] = useState(false);

  useEffect(() => {
    if (currentCombo > 0) {
      setPulse(true);
      const timer = setTimeout(() => setPulse(false), 600);
      return () => clearTimeout(timer);
    }
  }, [currentCombo]);

  return (
    <div className="w-full relative z-20">
      {/* Sleek, Unobtrusive Top HUD Bar */}
      <div className="flex items-center justify-between gap-2 px-3 py-2 bg-slate-900/90 border border-slate-800 rounded-2xl backdrop-blur-md shadow-lg transition-all">
        {/* Current Combo Badge */}
        <div className="flex items-center gap-2">
          <div
            className={`flex items-center gap-1.5 px-3 py-1 rounded-xl font-black text-xs transition-all duration-300 ${
              currentCombo > 0
                ? currentCombo >= 10
                  ? 'bg-gradient-to-r from-amber-500 to-rose-500 text-slate-950 shadow-md shadow-amber-500/25 ring-1 ring-amber-400'
                  : 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                : 'bg-slate-800 text-slate-400 border border-slate-700/60'
            } ${pulse ? 'scale-110' : 'scale-100'}`}
          >
            <Flame
              className={`w-3.5 h-3.5 ${
                currentCombo > 0 ? 'fill-current animate-pulse' : 'text-slate-500'
              }`}
            />
            <span className="tracking-wide">
              {currentCombo > 0 ? `x${currentCombo} COMBO` : 'COMBO: 0'}
            </span>
          </div>

          {/* Record Display */}
          <div className="flex items-center gap-1 px-2.5 py-1 rounded-xl bg-slate-800/80 border border-slate-700/60 text-[11px] font-bold text-slate-300">
            <Trophy className="w-3 h-3 text-amber-400" />
            <span className="text-slate-400">Рекорд:</span>
            <span className="font-mono text-amber-300 font-extrabold">x{bestCombo}</span>
          </div>
        </div>

        {/* Session Progress Counter */}
        <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-400">
          <span className="hidden sm:inline">Сессия:</span>
          <span className="px-2 py-0.5 rounded-lg bg-slate-800 text-slate-300 font-mono font-bold border border-slate-700">
            {questionsAnswered} сұрақ
          </span>
        </div>
      </div>

      {/* Broken Combo Alert (non-blocking, auto-fading) */}
      {brokenMessage && (
        <div className="absolute top-12 left-1/2 -translate-x-1/2 z-30 animate-in fade-in slide-in-from-top-2 duration-200 pointer-events-none">
          <div className="px-3.5 py-1.5 rounded-xl bg-rose-950/95 border border-rose-500/50 text-rose-300 text-xs font-black shadow-xl flex items-center gap-2 backdrop-blur-md">
            <span>💥</span>
            <span>COMBO үзілді</span>
          </div>
        </div>
      )}

      {/* Milestone Moment Banner */}
      {activeMilestone && (
        <div className="absolute top-12 left-1/2 -translate-x-1/2 z-30 animate-in zoom-in-95 duration-300 w-full max-w-sm px-2 pointer-events-none">
          <div className="p-3 rounded-2xl bg-gradient-to-r from-amber-500 via-amber-400 to-amber-500 text-slate-950 font-black shadow-2xl flex items-center justify-between gap-3 border border-amber-300">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-slate-950/20 flex items-center justify-center text-lg">
                ⚡
              </div>
              <div>
                <div className="text-xs uppercase tracking-wider text-slate-900 font-extrabold">
                  {activeMilestone.label}
                </div>
                <div className="text-sm font-black">{activeMilestone.message}</div>
              </div>
            </div>
            <div className="px-2.5 py-1 rounded-xl bg-slate-950 text-amber-300 text-xs font-mono font-black shrink-0">
              +{activeMilestone.bonusXp} XP
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
