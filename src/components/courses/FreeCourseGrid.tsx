import React from 'react';
import { FreeCourse } from './types';
import { FreeCourseCard } from './FreeCourseCard';
import { BookOpen } from 'lucide-react';

interface FreeCourseGridProps {
  courses: FreeCourse[];
  emptyMessage?: string;
}

export const FreeCourseGrid: React.FC<FreeCourseGridProps> = ({
  courses,
  emptyMessage = 'Бұл санатта әзірге тегін курстар табылмады'
}) => {
  if (courses.length === 0) {
    return (
      <div className="rounded-3xl border border-slate-800 bg-slate-900/60 p-12 text-center space-y-3">
        <div className="w-12 h-12 mx-auto rounded-2xl bg-slate-800 text-slate-400 flex items-center justify-center">
          <BookOpen className="w-6 h-6" />
        </div>
        <p className="text-sm text-slate-400 font-medium">{emptyMessage}</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6 items-stretch">
      {courses.map((course) => (
        <FreeCourseCard key={course.id} course={course} />
      ))}
    </div>
  );
};
