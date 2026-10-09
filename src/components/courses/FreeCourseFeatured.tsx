import { HistoricalVisual } from '../../features/historySources/HistorySources';
import React, { useState } from 'react';
import { Sparkles, BookOpen, Clock, BarChart3, ImageOff } from 'lucide-react';
import { FreeCourse } from './types';
import { CourseBadge } from './CourseBadge';
import { CourseProgress } from './CourseProgress';
import { CourseCTA } from './CourseCTA';

interface FreeCourseFeaturedProps {
  course: FreeCourse;
}

export const FreeCourseFeatured: React.FC<FreeCourseFeaturedProps> = ({ course }) => {
  const [imageError, setImageError] = useState(false);

  const hasProgress = (course.progress?.percent ?? 0) > 0 || (course.progress?.completed ?? 0) > 0;
  const ctaLabel = hasProgress
    ? course.ctaContinueText || 'Жалғастыру'
    : course.ctaText;

  const glowStyles: Record<string, string> = {
    teal: 'border-teal-500/40 shadow-teal-500/10 from-slate-900 via-slate-900 to-teal-950/40',
    amber: 'border-amber-500/40 shadow-amber-500/10 from-slate-900 via-slate-900 to-amber-950/40',
    crimson: 'border-rose-500/40 shadow-rose-500/10 from-slate-900 via-slate-900 to-rose-950/40',
    violet: 'border-violet-500/40 shadow-violet-500/10 from-slate-900 via-slate-900 to-indigo-950/40',
    emerald: 'border-emerald-500/40 shadow-emerald-500/10 from-slate-900 via-slate-900 to-emerald-950/40',
    purple: 'border-purple-500/40 shadow-purple-500/10 from-slate-900 via-slate-900 to-purple-950/40',
    sky: 'border-sky-500/40 shadow-sky-500/10 from-slate-900 via-slate-900 to-sky-950/40'
  };

  return (
    <section
      aria-label="Басты таңдаулы курс"
      className={`relative rounded-3xl bg-gradient-to-br ${
        glowStyles[course.theme] || 'from-slate-900 to-slate-850 border-slate-800'
      } border p-5 sm:p-6 lg:p-7 shadow-2xl overflow-hidden transition-all`}
    >
      {/* Ambient background glow */}
      <div className="absolute -top-24 -right-24 w-80 h-80 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        {/* Cover Preview (5 cols on large desktop) */}
        <div className="lg:col-span-5 relative rounded-2xl overflow-hidden aspect-[16/9] bg-slate-950 border border-slate-800/80 shadow-lg">
          {course.historyAssetId ? <HistoricalVisual assetId={course.historyAssetId} className="hs-course-cover"/> : !imageError ? (
            <img
              src={course.coverImage}
              alt={course.coverAlt}
              referrerPolicy="no-referrer"
              loading="lazy"
              onError={() => setImageError(true)}
              className="w-full h-full object-cover object-center"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center bg-slate-950 text-slate-500 gap-2 p-4 text-center">
              <ImageOff className="w-8 h-8 opacity-40" />
              <span className="text-xs font-medium text-slate-400">{course.title}</span>
            </div>
          )}

          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/30 to-transparent pointer-events-none" />

          {/* Featured pill badge */}
          <div className="absolute top-3 left-3 flex items-center gap-1.5 z-10">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-amber-500/20 backdrop-blur-md border border-amber-500/40 text-amber-300 text-[10px] font-black uppercase tracking-wider shadow-sm">
              <Sparkles className="w-3 h-3 text-amber-400" />
              <span>Таңдаулы курс</span>
            </span>
          </div>
        </div>

        {/* Content Deck (7 cols on large desktop) */}
        <div className="lg:col-span-7 flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            {/* Badges row */}
            <div className="flex items-center gap-2 flex-wrap">
              {course.badges.map((badge, idx) => (
                <CourseBadge key={idx} badge={badge} theme={course.theme} />
              ))}
            </div>

            {/* Course Title & Subtitle */}
            <div>
              <h2 className="text-xl sm:text-2xl lg:text-3xl font-black text-white tracking-tight">
                {course.title}
              </h2>
              {course.subtitle && (
                <p className="text-xs sm:text-sm font-bold text-amber-300/90 mt-1">
                  {course.subtitle}
                </p>
              )}
            </div>

            {/* Description */}
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed font-normal line-clamp-3">
              {course.description}
            </p>

            {/* Stats chips */}
            <div className="flex items-center gap-3 sm:gap-4 text-xs text-slate-300 flex-wrap pt-1">
              <div className="flex items-center gap-1.5">
                <BookOpen className="w-4 h-4 text-slate-400 shrink-0" />
                <span className="font-semibold">{course.lessonCount}</span>
              </div>
              <span className="text-slate-600" aria-hidden="true">·</span>
              <div className="flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-slate-400 shrink-0" />
                <span className="font-semibold">{course.estimatedTime}</span>
              </div>
              <span className="text-slate-600" aria-hidden="true">·</span>
              <div className="flex items-center gap-1.5">
                <BarChart3 className="w-4 h-4 text-slate-400 shrink-0" />
                <span className="font-semibold">{course.difficulty}</span>
              </div>
            </div>
          </div>

          {/* Progress & CTA row */}
          <div className="pt-2 space-y-3">
            <div className="max-w-md">
              <CourseProgress progress={course.progress} theme={course.theme} />
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
              <div className="sm:w-auto w-full">
                <CourseCTA
                  text={ctaLabel}
                  theme={course.theme}
                  onClick={course.onAction}
                  className="sm:px-8 py-3.5"
                />
              </div>

              {course.secondaryInfo && (
                <span className="text-xs text-slate-400 font-medium sm:ml-2">
                  {course.secondaryInfo}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
