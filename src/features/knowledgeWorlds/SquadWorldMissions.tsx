import React, { useState } from 'react';
import { Users, Trophy, Sparkles, CheckCircle2, ArrowRight } from 'lucide-react';
import { useApp } from '../../context/AppContext';

interface SquadWorldMissionsProps {
  worldSubjectName: string;
  onOpenStudyRoom?: () => void;
}

export const SquadWorldMissions: React.FC<SquadWorldMissionsProps> = ({
  worldSubjectName,
  onOpenStudyRoom
}) => {
  const { currentGroup, friends, setActiveTab } = useApp();
  const [missionProgress, setMissionProgress] = useState({
    completedQuestions: 14,
    targetQuestions: 30,
    solvedTogether: 2,
    targetTogether: 5,
    rewardXp: 250
  });

  const percent = Math.min(
    100,
    Math.round((missionProgress.completedQuestions / missionProgress.targetQuestions) * 100)
  );

  return (
    <div className="kw-glass-card p-5 space-y-4">
      <div className="flex items-center justify-between border-b border-slate-700/60 pb-3">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
            <Users className="w-4 h-4" />
          </div>
          <div>
            <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-wider">
              {currentGroup.name || 'Сквад миссиясы'}
            </span>
            <h3 className="text-sm font-bold text-white">
              {worldSubjectName}: Командалық сынақ
            </h3>
          </div>
        </div>
        <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-500/10 border border-amber-500/20 text-xs font-bold text-amber-300">
          <Sparkles className="w-3.5 h-3.5 text-amber-400" />
          <span>+{missionProgress.rewardXp} XP топқа</span>
        </div>
      </div>

      <p className="text-xs text-slate-300 leading-relaxed">
        Сквад мүшелерімен бірге осы ғаламдағы тесттерді бірге шешіп, мақсатқа жетіңіз.
      </p>

      {/* Progress Track */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-xs text-slate-300">
          <span>Сұрақтар қоры: {missionProgress.completedQuestions} / {missionProgress.targetQuestions}</span>
          <span className="font-mono font-bold text-indigo-300">{percent}%</span>
        </div>
        <div className="w-full h-2 rounded-full bg-slate-900 overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-indigo-500 to-teal-400 rounded-full transition-all duration-500"
            style={{ width: `${percent}%` }}
          />
        </div>
      </div>

      {/* Squad Members participating */}
      <div className="flex items-center justify-between pt-1">
        <div className="flex items-center -space-x-2">
          {friends.slice(0, 4).map((friend, idx) => (
            <img
              key={idx}
              src={friend.avatar || 'https://api.dicebear.com/7.x/bottts/svg?seed=Ali'}
              alt={friend.name || 'Сквад мүшесі'}
              className="w-7 h-7 rounded-full border-2 border-slate-900 object-cover"
            />
          ))}
          {friends.length === 0 && (
            <span className="text-xs text-slate-400 italic">Сквад белсенді</span>
          )}
        </div>

        <button
          onClick={() => {
            if (onOpenStudyRoom) onOpenStudyRoom();
            else setActiveTab('study');
          }}
          className="px-3.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
        >
          <span>Study Room-ға шақыру</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
