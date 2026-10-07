import React from 'react';
import { CourseBadgeData, CourseTheme } from './types';

interface CourseBadgeProps {
  badge: CourseBadgeData;
  theme?: CourseTheme;
}

export const CourseBadge: React.FC<CourseBadgeProps> = ({ badge, theme = 'amber' }) => {
  const { label, variant = 'neutral' } = badge;

  if (variant === 'free') {
    return (
      <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-emerald-500/15 border border-emerald-500/35 text-emerald-300 text-[10px] font-black uppercase tracking-wider shadow-sm">
        {label}
      </span>
    );
  }

  if (variant === 'type') {
    return (
      <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-slate-900/80 backdrop-blur-sm border border-slate-700/60 text-slate-200 text-[10px] font-bold uppercase tracking-wider">
        {label}
      </span>
    );
  }

  if (variant === 'level') {
    return (
      <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-slate-800/70 border border-slate-700/40 text-slate-300 text-[10px] font-semibold tracking-wide">
        {label}
      </span>
    );
  }

  if (variant === 'highlight') {
    const themeStyles: Record<CourseTheme, string> = {
      teal: 'bg-teal-500/15 border-teal-500/30 text-teal-300',
      amber: 'bg-amber-500/15 border-amber-500/30 text-amber-300',
      crimson: 'bg-rose-500/15 border-rose-500/30 text-rose-300',
      violet: 'bg-violet-500/15 border-violet-500/30 text-violet-300',
      emerald: 'bg-emerald-500/15 border-emerald-500/30 text-emerald-300',
      purple: 'bg-purple-500/15 border-purple-500/30 text-purple-300',
      sky: 'bg-sky-500/15 border-sky-500/30 text-sky-300'
    };

    return (
      <span className={`inline-flex items-center px-2 py-0.5 rounded-md border text-[10px] font-bold uppercase tracking-wider ${themeStyles[theme]}`}>
        {label}
      </span>
    );
  }

  return (
    <span className="inline-flex items-center text-[11px] text-slate-400 font-medium">
      {label}
    </span>
  );
};
