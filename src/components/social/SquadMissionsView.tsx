import React, { useState } from 'react';
import { AvatarFace } from '../common/AvatarFace';
import {
  Shield,
  Trophy,
  Target,
  Flame,
  Award,
  Bell,
  Sparkles,
  Users,
  CheckCircle2,
  Clock,
  Zap,
  Star
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { useApp } from '../../context/AppContext';
import { safePlaySound } from '../../utils/mediaUtils';

export const SquadMissionsView: React.FC = () => {
  const { currentUser, friends, allMembers, currentGroup, addXpNotification } = useApp();

  // Squad Level tiers
  const squadLevels = [
    { title: 'Бастаушы сквад', min: 0, max: 200, badge: '🥉', color: 'text-amber-600' },
    { title: 'Ұйымшыл сквад', min: 200, max: 500, badge: '🥈', color: 'text-slate-300' },
    { title: 'Жоғары лига', min: 500, max: 1000, badge: '🥇', color: 'text-amber-400' },
    { title: 'Грант иегерлері', min: 1000, max: 5000, badge: '💎', color: 'text-cyan-400' }
  ];

  // Calculate real total squad points from all members
  const currentSquadPoints = allMembers.reduce((acc, m) => acc + (m.xp || 0), 0);
  const totalQuestionsSolved = allMembers.reduce((acc, m) => acc + (m.totalQuestions || m.questionsToday || 0), 0);

  // Weekly Mission State
  const [weeklyGoal] = useState({
    title: 'Осы аптада сквадпен 500 тест сұрағын шешу',
    target: 500,
    current: Math.min(500, Math.max(totalQuestionsSolved, 25)),
    xpReward: 100,
    daysLeft: 3
  });

  const currentLevel =
    squadLevels.slice().reverse().find((lvl) => currentSquadPoints >= lvl.min) || squadLevels[0];

  // Real member list from allMembers
  const squadMembers = (allMembers.length > 0 ? allMembers : [currentUser]).map((m) => {
    const isMe = m.id === currentUser.id;
    return {
      id: m.id,
      name: isMe ? `${m.name} (Сіз)` : m.name,
      avatar: m.avatar || '🐺',
      streak: m.streak || 1,
      hasStudiedToday: (m.questionsToday || 0) > 0 || (m.xp || 0) > 10,
      contribution: m.xp || 0
    };
  });

  // Alert friend / save streak state
  const [alertSentTo, setAlertSentTo] = useState<string[]>([]);

  const handleAlertFriend = (memberId: string, memberName: string) => {
    setAlertSentTo((prev) => [...prev, memberId]);
    safePlaySound('playBuzzerPress');
    addXpNotification(10, `${memberName} досыңызға оятқыш дабыл жіберілді! ⏰`);
  };

  const achievementsList = [
    {
      id: 'ach-1',
      icon: '👨‍🏫',
      title: '«Мұғалім»',
      desc: '50 сапалы тест сұрағын құрастырған',
      progress: '18 / 50',
      unlocked: false
    },
    {
      id: 'ach-2',
      icon: '⚡',
      title: '«Найзағай»',
      desc: 'Блиц турнирде 10 рет бірінші болып жауап берген',
      progress: '7 / 10',
      unlocked: false
    },
    {
      id: 'ach-3',
      icon: '🛡️',
      title: '«Сенімді тірек»',
      desc: 'Топтық миссияға 100-ден астам сұрақ қосқан',
      progress: '120 / 100',
      unlocked: true
    },
    {
      id: 'ach-4',
      icon: '🔥',
      title: '«Отты сквад»',
      desc: 'Барлық достар бірге 7 күн қатарынан тест шешкен',
      progress: '7 / 7 күн',
      unlocked: true
    }
  ];

  const percent = Math.min(100, Math.round((weeklyGoal.current / weeklyGoal.target) * 100));

  return (
    <div id="squad-missions-view" className="space-y-6">
      {/* Banner */}
      <div className="bg-gradient-to-r from-blue-950/60 via-slate-900 to-cyan-950/40 border border-blue-500/30 rounded-2xl p-4 sm:p-6 shadow-xl relative overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-blue-600 to-cyan-500 flex items-center justify-center text-3xl shadow-lg shadow-blue-500/20">
              🛡️
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full text-xs font-black uppercase bg-blue-500/20 text-blue-400 border border-blue-500/30">
                  Топтық бірлік
                </span>
                <span className="text-xs text-slate-400">Сквад мақсаттары мен дәрежесі</span>
              </div>
              <h2 className="text-2xl font-black text-white mt-1">Сквад Миссиялары & Дәрежесі</h2>
              <p className="text-xs sm:text-sm text-slate-300">
                Жеке емес, бірге жеңіске жетіңіздер! Апталық ортақ мақсаттар, сквад дәрежесі және стрикті сақтау.
              </p>
            </div>
          </div>

          <div className="bg-slate-950/80 border border-blue-500/30 p-3.5 rounded-xl flex items-center gap-3">
            <span className="text-3xl">{currentLevel.badge}</span>
            <div>
              <div className="text-[10px] uppercase font-bold text-slate-400">Сквад дәрежесі:</div>
              <div className="text-sm font-black text-white">{currentLevel.title}</div>
              <div className="text-[11px] text-cyan-400 font-semibold">{currentSquadPoints} / 500 балл</div>
            </div>
          </div>
        </div>
      </div>

      {/* Weekly Goal Card */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-6 space-y-4 shadow-lg">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <Target className="w-5 h-5 text-cyan-400" />
            <h3 className="text-base sm:text-lg font-bold text-white">{weeklyGoal.title}</h3>
          </div>
          <div className="flex items-center gap-3 text-xs font-bold">
            <span className="text-slate-400 flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-amber-400" />
              {weeklyGoal.daysLeft} күн қалды
            </span>
            <span className="px-2.5 py-1 rounded-lg bg-amber-500/20 text-amber-300 border border-amber-500/30">
              +{weeklyGoal.xpReward} XP әр мүшеге
            </span>
          </div>
        </div>

        {/* Progress bar */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs font-bold">
            <span className="text-cyan-400">
              {weeklyGoal.current} / {weeklyGoal.target} сұрақ шешілді
            </span>
            <span className="text-white">{percent}%</span>
          </div>
          <div className="h-3.5 bg-slate-950 rounded-full overflow-hidden border border-slate-800 p-0.5">
            <div
              className="h-full bg-gradient-to-r from-blue-500 via-cyan-400 to-emerald-400 rounded-full transition-all duration-500 shadow-md shadow-cyan-500/30"
              style={{ width: `${percent}%` }}
            />
          </div>
        </div>
      </div>

      {/* Grid: Squad Members & Streak Alert Left, Clan Achievements Right */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Members & Streak Saver */}
        <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-6 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <div className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2">
              <Users className="w-4 h-4 text-cyan-400" />
              Сквад мүшелері және стрикті құтқару
            </div>
            <span className="text-[11px] text-slate-400">Үздіксіздік: 🔥</span>
          </div>

          <p className="text-xs text-slate-300">
            Егер досыңыз бүгін әлі кірмесе, оның жанып кете жаздаған стригін құтқару үшін оған дабыл жіберіңіз!
          </p>

          <div className="space-y-3">
            {squadMembers.map((member) => (
              <div
                key={member.id}
                className="p-3.5 rounded-xl bg-slate-950 border border-slate-800/80 flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center text-xl">
                    <AvatarFace avatar={member.avatar} fill />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-white flex items-center gap-2">
                      {member.name}
                      <span className="text-[10px] font-bold text-orange-400 bg-orange-500/10 px-2 py-0.5 rounded-full flex items-center gap-1">
                        <Flame className="w-3 h-3" /> {member.streak} күн
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-400 mt-0.5">
                      Миссияға қосқаны:{' '}
                      <span className="text-cyan-400 font-bold">{member.contribution} сұрақ</span>
                    </div>
                  </div>
                </div>

                <div>
                  {member.hasStudiedToday ? (
                    <span className="text-xs font-bold text-emerald-400 flex items-center gap-1 bg-emerald-500/10 px-3 py-1.5 rounded-xl">
                      <CheckCircle2 className="w-4 h-4" /> Бүгін оқыды
                    </span>
                  ) : alertSentTo.includes(member.id) ? (
                    <span className="text-xs font-bold text-amber-400 bg-amber-500/10 px-3 py-1.5 rounded-xl">
                      Дабыл жіберілді ⏰
                    </span>
                  ) : (
                    <button
                      onClick={() => handleAlertFriend(member.id, member.name)}
                      className="px-3 py-1.5 rounded-xl text-xs font-black bg-rose-500 hover:bg-rose-600 text-white transition-colors flex items-center gap-1.5 shadow-md shadow-rose-500/20 animate-pulse"
                    >
                      <Bell className="w-3.5 h-3.5" /> Стрикті сақта!
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Clan Achievements & Badges */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-6 space-y-4">
          <div className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2 pb-3 border-b border-slate-800">
            <Trophy className="w-4 h-4 text-amber-400" />
            Сквад Жетістіктері
          </div>

          <div className="space-y-3">
            {achievementsList.map((ach) => (
              <div
                key={ach.id}
                className={`p-3 rounded-xl border space-y-1 ${
                  ach.unlocked
                    ? 'bg-amber-500/10 border-amber-500/30 text-white'
                    : 'bg-slate-950/60 border-slate-800 text-slate-300'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-lg">{ach.icon}</span>
                    <span className="text-xs font-bold">{ach.title}</span>
                  </div>
                  {ach.unlocked ? (
                    <span className="text-[10px] font-bold text-emerald-400 bg-emerald-500/20 px-2 py-0.5 rounded">
                      Ашылды
                    </span>
                  ) : (
                    <span className="text-[10px] font-bold text-slate-500">{ach.progress}</span>
                  )}
                </div>
                <p className="text-[11px] text-slate-400 leading-snug">{ach.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
