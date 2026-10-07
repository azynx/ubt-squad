import React from 'react';
import { CourseProgressData, CourseTheme } from './types';

interface CourseProgressProps {
  progress?: CourseProgressData;
  theme?: CourseTheme;
}

export const CourseProgress: React.FC<CourseProgressProps> = ({ progress, theme = 'amber' }) => {
  const percent = progress?.percent ?? 0;
  const clampedPercent = Math.min(100, Math.max(0, percent));
  const hasStarted = (progress?.hasStarted ?? false) || clampedPercent > 0;

  const barGradients: Record<CourseTheme, string> = {
    teal: 'from-teal-500 to-emerald-400 shadow-teal-500/20',
    amber: 'from-amber-500 to-yellow-400 shadow-amber-500/20',
    crimson: 'from-rose-500 to-amber-500 shadow-rose-500/20',
    violet: 'from-violet-500 to-indigo-400 shadow-violet-500/20',
    emerald: 'from-emerald-500 to-teal-400 shadow-emerald-500/20',
    purple: 'from-purple-500 to-fuchsia-400 shadow-purple-500/20',
    sky: 'from-sky-500 to-blue-400 shadow-sky-500/20'
  };

  const textAccents: Record<CourseTheme, string> = {
    teal: 'text-teal-400',
    amber: 'text-amber-400',
    crimson: 'text-rose-400',
    violet: 'text-violet-400',
    emerald: 'text-emerald-400',
    purple: 'text-purple-400',
    sky: 'text-sky-400'
  };

  return (
    <div className="w-full space-y-1.5 min-h-[34px] flex flex-col justify-center">
      <div className="flex items-center justify-between text-xs leading-none">
        <span className="text-slate-400 font-medium text-[11px]">
          {hasStarted ? 'Прогресс' : 'Басталу күйі'}
        </span>
        <span className={`font-mono text-[11px] font-bold tabular-nums ${hasStarted ? textAccents[theme] : 'text-slate-400'}`}>
          {progress?.label ? (
            progress.label
          ) : hasStarted ? (
            `${clampedPercent}% аяқталды`
          ) : (
            '0% · Жаңа'
          )}
        </span>
      </div>

      <div className="w-full h-1.5 bg-slate-800/90 rounded-full overflow-hidden border border-slate-700/30">
        <div
          className={`h-full rounded-full bg-gradient-to-r transition-all duration-500 ease-out ${
            clampedPercent > 0 ? barGradients[theme] : 'bg-transparent'
          }`}
          style={{ width: `${clampedPercent}%` }}
        />
      </div>
    </div>
  );
};
