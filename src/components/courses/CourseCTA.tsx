import React from 'react';
import { ArrowRight, Play } from 'lucide-react';
import { CourseTheme } from './types';

interface CourseCTAProps {
  text: string;
  theme?: CourseTheme;
  onClick: () => void;
  icon?: 'arrow' | 'play';
  className?: string;
}

export const CourseCTA: React.FC<CourseCTAProps> = ({
  text,
  theme = 'amber',
  onClick,
  icon = 'arrow',
  className = ''
}) => {
  const themeStyles: Record<CourseTheme, string> = {
    teal: 'bg-gradient-to-r from-teal-500 to-emerald-400 hover:from-teal-400 hover:to-emerald-300 text-slate-950 shadow-teal-500/20',
    amber: 'bg-gradient-to-r from-amber-500 to-yellow-400 hover:from-amber-400 hover:to-yellow-300 text-slate-950 shadow-amber-500/25',
    crimson: 'bg-gradient-to-r from-rose-600 to-amber-600 hover:from-rose-500 hover:to-amber-500 text-white shadow-rose-600/25',
    violet: 'bg-gradient-to-r from-violet-600 to-indigo-500 hover:from-violet-500 hover:to-indigo-400 text-white shadow-violet-600/25',
    emerald: 'bg-gradient-to-r from-emerald-500 to-teal-400 hover:from-emerald-400 hover:to-teal-300 text-slate-950 shadow-emerald-500/20',
    purple: 'bg-gradient-to-r from-purple-600 to-fuchsia-500 hover:from-purple-500 hover:to-fuchsia-400 text-white shadow-purple-600/25',
    sky: 'bg-gradient-to-r from-sky-500 to-blue-500 hover:from-sky-400 hover:to-blue-400 text-slate-950 shadow-sky-500/20'
  };

  return (
    <button
      onClick={onClick}
      className={`group/btn w-full min-h-[44px] py-2.5 px-4 rounded-xl font-black text-xs sm:text-sm flex items-center justify-center gap-2 shadow-lg transition-all cursor-pointer active:scale-[0.98] select-none touch-manipulation ${themeStyles[theme]} ${className}`}
    >
      <span className="truncate">{text}</span>
      {icon === 'play' ? (
        <Play className="w-3.5 h-3.5 fill-current shrink-0 group-hover/btn:scale-110 transition-transform" />
      ) : (
        <ArrowRight className="w-4 h-4 stroke-[2.5] shrink-0 group-hover/btn:translate-x-0.5 transition-transform" />
      )}
    </button>
  );
};
