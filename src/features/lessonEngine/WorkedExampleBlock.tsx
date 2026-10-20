import React, { useState } from 'react';
import { Check, ChevronDown, ChevronUp, AlertCircle, Award, Sparkles } from 'lucide-react';
import { WorkedExampleBlockData } from './types';
import { MathFormula } from './MathFormula';

export const WorkedExampleBlock: React.FC<{ block: WorkedExampleBlockData }> = ({ block }) => {
  const [showAllSteps, setShowAllSteps] = useState(true);

  return (
    <div className="kw-surface-panel p-6 sm:p-7 space-y-6 relative overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-white/[0.08] pb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400 shadow-inner">
            <Award className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] font-mono font-bold tracking-widest text-amber-400 uppercase">
              Үлгі есеп · Қадамдық шешу үлгісі
            </span>
            <h3 className="text-lg sm:text-xl font-extrabold text-white tracking-tight">
              {block.title}
            </h3>
          </div>
        </div>

        <button
          onClick={() => setShowAllSteps(!showAllSteps)}
          className="px-3 py-1.5 rounded-xl bg-[#090D1A] border border-white/10 text-xs text-slate-300 hover:text-white flex items-center gap-1.5 transition-colors cursor-pointer"
        >
          {showAllSteps ? (
            <>
              <span>Қысқарту</span>
              <ChevronUp className="w-3.5 h-3.5" />
            </>
          ) : (
            <>
              <span>Толық ашу</span>
              <ChevronDown className="w-3.5 h-3.5" />
            </>
          )}
        </button>
      </div>

      {/* Problem Statement Card */}
      <div className="p-5 rounded-2xl bg-[#090D1A] border border-white/10 shadow-inner space-y-1.5">
        <span className="text-[11px] font-bold text-indigo-300 uppercase tracking-wider block">
          Есептің берілген шарты:
        </span>
        <p className="text-sm sm:text-base font-semibold text-white leading-relaxed">
          {block.problemStatement}
        </p>
      </div>

      {/* Step by step problem solution */}
      {showAllSteps && (
        <div className="space-y-3.5 pt-1">
          {block.steps.map((step, idx) => (
            <div
              key={idx}
              className="p-4 rounded-2xl bg-[#0D142A]/80 border border-white/[0.08] transition-all hover:border-indigo-500/30 shadow-sm space-y-2"
            >
              <div className="flex items-center gap-2.5">
                <span className="w-6 h-6 rounded-lg bg-indigo-600/30 border border-indigo-400/40 text-indigo-300 text-xs font-mono font-black flex items-center justify-center shrink-0">
                  {idx + 1}
                </span>
                <span className="text-xs sm:text-sm font-extrabold text-white">
                  {step.title}
                </span>
              </div>

              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed pl-8">
                {step.explanation}
              </p>

              {step.formulaOrCode && (
                <div className="ml-8 p-3 rounded-xl bg-[#070A14] border border-white/10 font-mono text-xs text-amber-300 shadow-inner">
                  <MathFormula formula={step.formulaOrCode} block />
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Common Pitfall Callout */}
      {block.commonPitfall && (
        <div className="p-4 rounded-2xl bg-gradient-to-r from-rose-950/30 via-[#180E14] to-[#0A070A] border border-rose-500/30 text-xs sm:text-sm text-rose-200 flex items-start gap-3 shadow-inner">
          <AlertCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <strong className="text-rose-300 font-extrabold block uppercase tracking-wider text-[11px]">
              Жиі жіберілетін қателік (Trap Alert):
            </strong>
            <p className="text-slate-200 leading-relaxed">{block.commonPitfall}</p>
          </div>
        </div>
      )}
    </div>
  );
};
