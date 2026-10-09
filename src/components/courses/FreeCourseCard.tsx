import { HistoricalVisual } from '../../features/historySources/HistorySources';
import React, { useState } from 'react';
import { BookOpen, Clock, BarChart3, ImageOff } from 'lucide-react';
import { FreeCourse } from './types';
import { CourseBadge } from './CourseBadge';
import { CourseProgress } from './CourseProgress';
import { CourseCTA } from './CourseCTA';

interface FreeCourseCardProps {
  course: FreeCourse;
}

export const FreeCourseCard: React.FC<FreeCourseCardProps> = ({ course }) => {
  const [imageError, setImageError] = useState(false);

  const hasProgress = (course.progress?.percent ?? 0) > 0 || (course.progress?.completed ?? 0) > 0;
  const ctaLabel = hasProgress
    ? course.ctaContinueText || 'Жалғастыру'
    : course.ctaText;

  const hoverBorders: Record<string, string> = {
    teal: 'hover:border-teal-500/40 hover:shadow-teal-500/5',
    amber: 'hover:border-amber-500/40 hover:shadow-amber-500/5',
    crimson: 'hover:border-rose-500/40 hover:shadow-rose-500/5',
    violet: 'hover:border-violet-500/40 hover:shadow-violet-500/5',
    emerald: 'hover:border-emerald-500/40 hover:shadow-emerald-500/5',
    purple: 'hover:border-purple-500/40 hover:shadow-purple-500/5',
    sky: 'hover:border-sky-500/40 hover:shadow-sky-500/5'
  };

  const titleHoverColors: Record<string, string> = {
    teal: 'group-hover:text-teal-300',
    amber: 'group-hover:text-amber-300',
    crimson: 'group-hover:text-rose-300',
    violet: 'group-hover:text-violet-300',
    emerald: 'group-hover:text-emerald-300',
    purple: 'group-hover:text-purple-300',
    sky: 'group-hover:text-sky-300'
  };

  return (
    <article
      className={`group relative flex flex-col h-full rounded-2xl sm:rounded-3xl bg-slate-900 border border-slate-800 ${
        hoverBorders[course.theme] || 'hover:border-slate-700'
      } shadow-xl hover:shadow-2xl transition-all duration-300 overflow-hidden`}
    >
      {/* 1. COVER / HERO IMAGE */}
      <div className="relative w-full aspect-[16/9] overflow-hidden bg-slate-950">
        {course.historyAssetId ? <HistoricalVisual assetId={course.historyAssetId} className="hs-course-cover"/> : !imageError ? (
          <img
            src={course.coverImage}
            alt={course.coverAlt}
            referrerPolicy="no-referrer"
            loading="lazy"
            onError={() => setImageError(true)}
            className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500 ease-out"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-slate-900 to-slate-950 text-slate-500 gap-2 p-4 text-center">
            <ImageOff className="w-8 h-8 opacity-40" />
            <span className="text-xs font-medium text-slate-400">{course.title}</span>
          </div>
        )}

        {/* Ambient Scrim Gradient */}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/40 to-transparent pointer-events-none" />

        {/* Top Floating Badges */}
        <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2 pointer-events-none z-10">
          <div className="flex items-center gap-1.5 flex-wrap">
            {course.badges
              .filter(b => b.variant === 'free' || b.variant === 'type')
              .map((badge, idx) => (
                <CourseBadge key={idx} badge={badge} theme={course.theme} />
              ))}
          </div>

          {course.badges.find(b => b.variant === 'level') && (
            <CourseBadge
              badge={course.badges.find(b => b.variant === 'level')!}
              theme={course.theme}
            />
          )}
        </div>
      </div>

      {/* CARD CONTENT BODY */}
      <div className="flex flex-col flex-1 p-5 sm:p-6 justify-between gap-4">
        {/* UPPER BLOCK */}
        <div className="space-y-3">
          {/* 2. COURSE NAME & SUBTITLE */}
          <div>
            <h2
              className={`text-lg sm:text-xl font-black text-white tracking-tight transition-colors line-clamp-1 ${
                titleHoverColors[course.theme] || 'group-hover:text-amber-300'
              }`}
            >
              {course.title}
            </h2>
            {course.subtitle && (
              <p className="text-xs text-slate-400 font-medium line-clamp-1 mt-0.5">
                {course.subtitle}
              </p>
            )}
          </div>

          {/* 3. CATEGORY / METADATA BADGES (Unboxed inline tags) */}
          <div className="flex items-center gap-2 text-[11px] text-slate-400 font-medium flex-wrap">
            {course.badges
              .filter(b => b.variant !== 'free' && b.variant !== 'type' && b.variant !== 'level')
              .map((badge, idx, arr) => (
                <React.Fragment key={idx}>
                  <CourseBadge badge={badge} theme={course.theme} />
                  {idx < arr.length - 1 && <span className="text-slate-600" aria-hidden="true">·</span>}
                </React.Fragment>
              ))}
          </div>

          {/* 4. SHORT DESCRIPTION (2-line clamp with consistent height) */}
          <p className="text-xs text-slate-300 leading-relaxed font-normal line-clamp-2 min-h-[2.5rem]">
            {course.description}
          </p>

          {/* 6, 7, 8. METADATA STATS: Lessons count, Time, Difficulty */}
          <div className="grid grid-cols-3 gap-2 py-2.5 px-3 rounded-xl bg-slate-850/80 border border-slate-800/80 text-[11px]">
            <div className="flex items-center gap-1.5 min-w-0" title={`Тараулар: ${course.lessonCount}`}>
              <BookOpen className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span className="font-semibold text-slate-200 truncate">{course.lessonCount}</span>
            </div>
            <div className="flex items-center gap-1.5 min-w-0" title={`Уақыты: ${course.estimatedTime}`}>
              <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span className="font-semibold text-slate-200 truncate">{course.estimatedTime}</span>
            </div>
            <div className="flex items-center gap-1.5 min-w-0" title={`Деңгейі: ${course.difficulty}`}>
              <BarChart3 className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span className="font-semibold text-slate-200 truncate">{course.difficulty}</span>
            </div>
          </div>
        </div>

        {/* LOWER BLOCK: Progress, CTA, Secondary Info */}
        <div className="space-y-3 pt-1 border-t border-slate-800/60 mt-auto">
          {/* 5. PROGRESS */}
          <CourseProgress progress={course.progress} theme={course.theme} />

          {/* 9. PRIMARY CTA */}
          <CourseCTA
            text={ctaLabel}
            theme={course.theme}
            onClick={course.onAction}
          />

          {/* 10. OPTIONAL SECONDARY INFO */}
          {course.secondaryInfo ? (
            <p className="text-[11px] text-slate-400 text-center truncate px-1">
              {course.secondaryInfo}
            </p>
          ) : (
            <div className="h-[14px]" />
          )}
        </div>
      </div>
    </article>
  );
};
