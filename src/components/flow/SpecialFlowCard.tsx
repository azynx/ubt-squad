import React from 'react';
import { Flame, CheckCircle2, XCircle, ArrowDown, Sparkles } from 'lucide-react';
import { FlowSessionStats } from '../../types/flow';

interface SpecialFlowCardProps {
  type: 'progress' | 'fun_joke';
  sessionStats: FlowSessionStats;
  onContinue: () => void;
}

export const SpecialFlowCard: React.FC<SpecialFlowCardProps> = ({
  type,
  sessionStats,
  onContinue
}) => {
  if (type === 'fun_joke') {
    return (
      <div className="w-full h-full snap-start snap-always flex items-center justify-center p-2 sm:p-4 select-none animate-in fade-in duration-300">
        <div className="w-full max-w-lg bg-slate-900/95 border border-amber-500/40 rounded-3xl p-6 sm:p-8 shadow-2xl backdrop-blur-md flex flex-col justify-between text-center relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/10 rounded-full blur-2xl pointer-events-none" />

          <div className="my-auto space-y-4">
            <div className="w-16 h-16 rounded-3xl bg-slate-800 border border-slate-700 mx-auto flex items-center justify-center text-4xl shadow-lg shadow-black/40">
              🗿
            </div>

            <div className="space-y-2">
              <span className="px-3 py-1 rounded-full bg-amber-500/20 text-amber-300 text-xs font-black uppercase tracking-wider border border-amber-500/30">
                50 сұрақ межесі
              </span>
              <h2 className="text-xl sm:text-2xl font-black text-white">
                Табандылық деңгейі: Максимум!
              </h2>
            </div>

            <div className="p-4 rounded-2xl bg-slate-800/80 border border-slate-700/80 text-sm sm:text-base text-slate-200 leading-relaxed font-medium">
              «Егер қазір TikTok-та болсаң,
              <br />
              <span className="text-slate-400">50 видео көретін едің.</span>
              <br />
              <span className="font-extrabold text-amber-400">Ал сен 50 сұрақ шештің. 🗿</span>»
            </div>

            <p className="text-xs text-slate-400">
              ҰБТ-ға дайындық нәтижені осылай қалыптастырады. Жалғастыр!
            </p>
          </div>

          <div className="pt-4 border-t border-slate-800 shrink-0">
            <button
              onClick={onContinue}
              className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-amber-500 to-amber-400 hover:from-amber-400 hover:to-amber-300 text-slate-950 font-black text-sm shadow-xl shadow-amber-500/20 flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <span>Жалғастыру</span>
              <ArrowDown className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Type: Progress Card (e.g. after every 20 questions)
  return (
    <div className="w-full h-full snap-start snap-always flex items-center justify-center p-2 sm:p-4 select-none animate-in fade-in duration-300">
      <div className="w-full max-w-lg bg-slate-900/95 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl backdrop-blur-md flex flex-col justify-between text-center relative overflow-hidden">
        <div className="my-auto space-y-6">
          <div className="w-16 h-16 rounded-3xl bg-amber-500/15 border border-amber-500/30 mx-auto flex items-center justify-center text-3xl shadow-lg">
            📊
          </div>

          <div>
            <h2 className="text-xl sm:text-2xl font-black text-white">
              {sessionStats.questionsAnswered} сұрақ аяқталды
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              Осы сессиядағы нақты нәтижелеріңіз:
            </p>
          </div>

          {/* 3 Metric Cards */}
          <div className="grid grid-cols-3 gap-2.5">
            {/* Combo Record */}
            <div className="p-3.5 rounded-2xl bg-slate-800/80 border border-slate-700/80 flex flex-col items-center">
              <Flame className="w-5 h-5 text-amber-400 mb-1" />
              <div className="text-lg font-mono font-black text-amber-300">
                x{sessionStats.highestComboInSession}
              </div>
              <div className="text-[10px] text-slate-400 font-semibold mt-0.5">COMBO рекорды</div>
            </div>

            {/* Correct */}
            <div className="p-3.5 rounded-2xl bg-slate-800/80 border border-slate-700/80 flex flex-col items-center">
              <CheckCircle2 className="w-5 h-5 text-emerald-400 mb-1" />
              <div className="text-lg font-mono font-black text-emerald-400">
                {sessionStats.correctAnswers}
              </div>
              <div className="text-[10px] text-slate-400 font-semibold mt-0.5">Дұрыс</div>
            </div>

            {/* Wrong */}
            <div className="p-3.5 rounded-2xl bg-slate-800/80 border border-slate-700/80 flex flex-col items-center">
              <XCircle className="w-5 h-5 text-rose-400 mb-1" />
              <div className="text-lg font-mono font-black text-rose-400">
                {sessionStats.wrongAnswers}
              </div>
              <div className="text-[10px] text-slate-400 font-semibold mt-0.5">Қате</div>
            </div>
          </div>
        </div>

        <div className="pt-4 border-t border-slate-800 shrink-0">
          <button
            onClick={onContinue}
            className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-amber-500 to-amber-400 hover:from-amber-400 hover:to-amber-300 text-slate-950 font-black text-sm shadow-xl shadow-amber-500/20 flex items-center justify-center gap-2 transition-all cursor-pointer"
          >
            <span>Жалғастыру</span>
            <ArrowDown className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
