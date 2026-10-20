import React from 'react';
import { Play, CheckCircle, Clock, RotateCcw, Sparkles, BookOpen } from 'lucide-react';
import { WorldSkillNode } from './worldDefinitions';
import { MasteryState } from '../lessonEngine/types';

interface WorldNodeCardProps {
  node: WorldSkillNode;
  subjectColor: string;
  onOpenLesson: (node: WorldSkillNode) => void;
}

export const WorldNodeCard: React.FC<WorldNodeCardProps> = ({
  node,
  subjectColor,
  onOpenLesson
}) => {
  const statusMeta: Record<
    MasteryState,
    { label: string; bg: string; border: string; text: string; icon: any }
  > = {
    not_started: {
      label: 'Басталмаған',
      bg: 'bg-slate-900/60',
      border: 'border-slate-800',
      text: 'text-slate-400',
      icon: BookOpen
    },
    in_progress: {
      label: 'Оқылуда',
      bg: 'bg-indigo-950/40',
      border: 'border-indigo-500/40',
      text: 'text-indigo-300',
      icon: Play
    },
    practiced: {
      label: 'Жаттықтырылды',
      bg: 'bg-sky-950/40',
      border: 'border-sky-500/40',
      text: 'text-sky-300',
      icon: Clock
    },
    mastered: {
      label: 'Меңгерілді',
      bg: 'bg-emerald-950/40',
      border: 'border-emerald-500/40',
      text: 'text-emerald-300',
      icon: CheckCircle
    },
    needs_revision: {
      label: 'Қайталау қажет',
      bg: 'bg-amber-950/40',
      border: 'border-amber-500/40',
      text: 'text-amber-300',
      icon: RotateCcw
    }
  };

  const current = statusMeta[node.status] || statusMeta.not_started;
  const StatusIcon = current.icon;

  return (
    <div
      onClick={() => onOpenLesson(node)}
      className={`p-4 rounded-xl border transition-all cursor-pointer relative group flex flex-col justify-between ${current.bg} ${current.border} hover:border-slate-600 hover:scale-[1.01]`}
    >
      <div>
        <div className="flex items-center justify-between gap-2 mb-2">
          <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-slate-800 text-slate-300">
            №{node.code}
          </span>
          <div className="flex items-center gap-1.5">
            {node.isRecommendedNext && (
              <span className="text-[10px] font-bold text-amber-300 flex items-center gap-1 bg-amber-500/10 px-1.5 py-0.5 rounded border border-amber-500/20">
                <Sparkles className="w-2.5 h-2.5 text-amber-400" />
                Ұсынылады
              </span>
            )}
            <div className={`flex items-center gap-1 text-[11px] font-semibold ${current.text}`}>
              <StatusIcon className="w-3 h-3" />
              <span>{current.label}</span>
            </div>
          </div>
        </div>

        <h4 className="text-sm font-bold text-slate-100 group-hover:text-white line-clamp-2 leading-snug">
          {node.title}
        </h4>
      </div>

      <div className="flex items-center justify-between text-xs text-slate-400 pt-3 border-t border-slate-800/80 mt-3">
        <span>~{node.estimatedMinutes} минут</span>
        <button className="px-3 py-1 rounded-lg bg-slate-800 group-hover:bg-indigo-600 text-white font-bold text-xs transition-colors flex items-center gap-1">
          <span>Сабаққа өту</span>
          <Play className="w-2.5 h-2.5 fill-current" />
        </button>
      </div>
    </div>
  );
};
