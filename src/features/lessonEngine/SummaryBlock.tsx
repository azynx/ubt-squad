import React from 'react';
import { Bookmark, Award, CheckCircle2, Sparkles } from 'lucide-react';
import { SummaryBlockData } from './types';
import { MathFormula } from './MathFormula';

export const SummaryBlock: React.FC<{ block: SummaryBlockData }> = ({ block }) => {
  return (
    <div className="kw-surface-panel p-6 sm:p-7 space-y-6 relative overflow-hidden">
      {/* Header */}
      <div className="flex items-center gap-3 border-b border-white/[0.08] pb-4">
        <div className="w-10 h-10 rounded-2xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400 shadow-inner">
          <Bookmark className="w-5 h-5" />
        </div>
        <div>
          <span className="text-[10px] font-mono font-bold tracking-widest text-amber-400 uppercase">
            Қорытынды & Есте сақтау
          </span>
          <h3 className="text-lg sm:text-xl font-extrabold text-white tracking-tight">
            {block.title}
          </h3>
        </div>
      </div>

      {/* Recap points */}
      <div className="space-y-3 pt-1">
        <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">
          Негізгі ережелер мен қағидалар жиынтығы:
        </span>
        <ul className="space-y-2.5">
          {block.recapPoints.map((point, idx) => (
            <li
              key={idx}
              className="p-3.5 rounded-2xl bg-[#0C1226]/80 border border-white/[0.08] flex items-start gap-3 text-xs sm:text-sm text-slate-200 leading-relaxed shadow-sm"
            >
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <span>{point}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Formulas highlight if present */}
      {block.formulas && block.formulas.length > 0 && (
        <div className="space-y-3 pt-2">
          <span className="text-xs font-bold text-indigo-300 uppercase tracking-wider block">
            Есте сақтайтын негізгі формулалар:
          </span>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {block.formulas.map((formula, idx) => (
              <div
                key={idx}
                className="p-4 rounded-2xl bg-[#070A14] border border-indigo-500/30 shadow-inner flex items-center justify-center"
              >
                <MathFormula formula={formula} block />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* UNT Exam Tip */}
      {block.untExamTip && (
        <div className="p-5 rounded-2xl bg-gradient-to-r from-amber-950/40 via-[#18150D] to-[#0A0906] border border-amber-500/30 text-xs sm:text-sm text-amber-200 flex items-start gap-3.5 shadow-inner">
          <div className="w-9 h-9 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-300 shrink-0 mt-0.5">
            <Award className="w-5 h-5" />
          </div>
          <div className="space-y-1">
            <strong className="text-amber-300 block font-extrabold uppercase tracking-wider text-xs flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              ҰБТ сынағына арналған алтын кеңес:
            </strong>
            <p className="text-slate-200 leading-relaxed">{block.untExamTip}</p>
          </div>
        </div>
      )}
    </div>
  );
};
