import React from 'react';
import { BookOpen, CheckCircle2, Clock, Sparkles } from 'lucide-react';
import { TheoryBlockData } from './types';
import { MathFormula } from './MathFormula';

export const TheoryBlock: React.FC<{ block: TheoryBlockData }> = ({ block }) => {
  // Parse content for inline math markers `math:...`
  const renderFormattedContent = (text: string) => {
    const parts = text.split(/(`[^`]+`)/g);
    return parts.map((part, idx) => {
      if (part.startsWith('`') && part.endsWith('`')) {
        const inner = part.slice(1, -1);
        if (inner.startsWith('math:')) {
          return <MathFormula key={idx} formula={inner.replace('math:', '')} />;
        }
        return (
          <code
            key={idx}
            className="px-2 py-0.5 rounded-lg bg-indigo-950/60 border border-indigo-500/30 text-indigo-300 font-mono text-xs shadow-inner"
          >
            {inner}
          </code>
        );
      }
      return <span key={idx}>{part}</span>;
    });
  };

  return (
    <div className="kw-surface-panel p-6 sm:p-7 space-y-6 relative overflow-hidden">
      {/* Top Header */}
      <div className="flex items-center justify-between border-b border-white/[0.08] pb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-indigo-500/15 border border-indigo-500/30 flex items-center justify-center text-indigo-400 shadow-inner">
            <BookOpen className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] font-mono font-bold tracking-widest text-indigo-400 uppercase">
              Теориялық негіз · Спецификация 2026
            </span>
            <h3 className="text-lg sm:text-xl font-extrabold text-white tracking-tight">
              {block.title}
            </h3>
          </div>
        </div>

        {block.readTimeMinutes && (
          <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#090D1A] border border-white/10 text-xs font-mono text-slate-400">
            <Clock className="w-3.5 h-3.5 text-sky-400" />
            <span>{block.readTimeMinutes} мин оқу</span>
          </div>
        )}
      </div>

      {/* Main Content Body */}
      <div className="text-slate-200 text-sm sm:text-base leading-relaxed whitespace-pre-line space-y-3 font-normal">
        {renderFormattedContent(block.content)}
      </div>

      {/* Historical Context Callout */}
      {block.historicalContext && (
        <div className="p-4 rounded-2xl bg-[#090D1A] border border-amber-500/25 text-xs text-slate-300 space-y-1 relative overflow-hidden shadow-inner">
          <div className="flex items-center gap-1.5 text-amber-400 font-bold uppercase tracking-wider text-[11px]">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Тарихи мәнмәтін & факт</span>
          </div>
          <p className="leading-relaxed text-slate-300">{block.historicalContext}</p>
        </div>
      )}

      {/* Key Takeaways Section */}
      {block.keyTakeaways && block.keyTakeaways.length > 0 && (
        <div className="p-5 rounded-2xl bg-[#0A1024]/80 border border-emerald-500/25 space-y-3 shadow-inner">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400" />
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-300">
              Басты түйіндер мен есте сақтау қағидалары:
            </span>
          </div>
          <ul className="space-y-2.5">
            {block.keyTakeaways.map((takeaway, idx) => (
              <li key={idx} className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-200 leading-snug">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>{renderFormattedContent(takeaway)}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};
