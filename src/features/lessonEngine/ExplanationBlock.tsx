import React from 'react';
import { Lightbulb, Sparkles, Compass, ArrowRight } from 'lucide-react';
import { ExplanationBlockData } from './types';

export const ExplanationBlock: React.FC<{ block: ExplanationBlockData }> = ({ block }) => {
  return (
    <div className="kw-surface-panel p-6 sm:p-7 space-y-6 relative overflow-hidden">
      {/* Header */}
      <div className="flex items-center gap-3 border-b border-white/[0.08] pb-4">
        <div className="w-10 h-10 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shadow-inner">
          <Lightbulb className="w-5 h-5" />
        </div>
        <div>
          <span className="text-[10px] font-mono font-bold tracking-widest text-emerald-400 uppercase">
            Түсіндіру & концептуалды модел
          </span>
          <h3 className="text-lg sm:text-xl font-extrabold text-white tracking-tight">
            {block.title}
          </h3>
        </div>
      </div>

      {/* Core Idea Spotlight Card */}
      <div className="p-5 rounded-2xl bg-gradient-to-r from-indigo-950/50 via-[#101735] to-[#0A0E22] border border-indigo-500/30 relative overflow-hidden shadow-inner">
        <div className="flex items-center gap-2 text-xs font-bold text-indigo-300 uppercase tracking-wider mb-1.5">
          <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
          <span>Басты қағида / Негізгі идея</span>
        </div>
        <p className="text-sm sm:text-base font-semibold text-white leading-relaxed">
          {block.coreIdea}
        </p>
      </div>

      {/* Real-World Analogy */}
      {block.analogy && (
        <div className="p-5 rounded-2xl bg-gradient-to-r from-amber-950/30 via-[#161726] to-[#0A0D1A] border border-amber-500/25 relative overflow-hidden shadow-inner">
          <div className="flex items-center gap-2 text-xs font-bold text-amber-300 uppercase tracking-wider mb-1.5">
            <Compass className="w-4 h-4 text-amber-400" />
            <span>Өмірлік мысал & визуалды ұқсастық (Аналогия)</span>
          </div>
          <p className="text-xs sm:text-sm text-slate-200 italic leading-relaxed">
            «{block.analogy}»
          </p>
        </div>
      )}

      {/* Formal Scientific Definition */}
      <div className="space-y-2">
        <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">
          Ғылыми / Мемлекеттік стандарт анықтамасы:
        </span>
        <div className="p-4 rounded-2xl bg-[#090D1A] border border-white/10 text-xs sm:text-sm text-slate-200 leading-relaxed font-mono">
          {block.formalDefinition}
        </div>
      </div>

      {/* Visual Diagram Canvas if specified */}
      {block.svgDiagramType && (
        <div className="p-6 rounded-2xl bg-[#070A14] border border-white/10 flex flex-col items-center justify-center space-y-3 shadow-inner">
          <div className="text-xs font-mono font-bold text-indigo-300 tracking-wide">
            {block.svgDiagramType === 'flow' && '→ Процестік өту және логикалық тізбек сызбасы'}
            {block.svgDiagramType === 'cycle' && '↻ Тұйықталған цикл сызбасы'}
            {block.svgDiagramType === 'comparison' && '⇌ Салыстырмалы модель'}
          </div>

          <svg className="w-full max-w-lg h-36" viewBox="0 0 460 120" fill="none">
            <defs>
              <linearGradient id="diag_grad" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#8577FF" />
                <stop offset="100%" stopColor="#10B981" />
              </linearGradient>
            </defs>

            {/* Left Node */}
            <circle cx="80" cy="60" r="34" stroke="#8577FF" strokeWidth="2" fill="rgba(133, 119, 255, 0.15)" />
            <text x="80" y="65" textAnchor="middle" fill="#FFFFFF" fontSize="11" fontWeight="bold">
              Кіріс
            </text>

            {/* Connecting Stream */}
            <path d="M 120 60 L 220 60" stroke="url(#diag_grad)" strokeWidth="3" strokeDasharray="4 4" />
            <polygon points="225,60 215,55 215,65" fill="#10B981" />

            {/* Center Transformation Node */}
            <rect x="230" y="32" width="76" height="56" rx="14" fill="rgba(16, 185, 129, 0.15)" stroke="#10B981" strokeWidth="2" />
            <text x="268" y="64" textAnchor="middle" fill="#FFFFFF" fontSize="11" fontWeight="bold">
              Алгоритм
            </text>

            {/* Right Connecting Stream */}
            <path d="M 310 60 L 370 60" stroke="url(#diag_grad)" strokeWidth="3" />
            <polygon points="375,60 365,55 365,65" fill="#F59E0B" />

            {/* Final Target Node */}
            <circle cx="400" cy="60" r="28" stroke="#F59E0B" strokeWidth="2" fill="rgba(245, 158, 11, 0.15)" />
            <text x="400" y="64" textAnchor="middle" fill="#FFFFFF" fontSize="10" fontWeight="bold">
              Шешім
            </text>
          </svg>
        </div>
      )}
    </div>
  );
};
