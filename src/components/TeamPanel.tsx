import React, { useState } from 'react';
import { AvatarFace } from './common/AvatarFace';
import { ProfileLegendShowcase } from '../features/legends/ProfileLegendShowcase';
import {
  Users,
  Copy,
  Check,
  Send,
  Swords,
  Flame,
  Award,
  Sparkles
} from 'lucide-react';
import { useApp } from '../context/AppContext';

export const TeamPanel: React.FC = () => {
  const { group, friends, currentUser, setActiveTab } = useApp();
  const [copied, setCopied] = useState(false);

  const handleCopyCode = () => {
    navigator.clipboard.writeText(group.inviteCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const allMembers = [
    {
      id: currentUser.id,
      name: `${currentUser.name} (Сіз)`,
      avatar: currentUser.avatar,
      status: currentUser.status,
      xp: currentUser.xp,
      weeklyXp: currentUser.weeklyXp,
      streak: currentUser.streak,
      accuracy: currentUser.accuracy,
      todayQuestions: currentUser.questionsToday,
      strongestSubject: currentUser.strongestSubject,
      weakestSubject: currentUser.weakestSubject
    },
    ...friends.map((f) => ({
      id: f.id,
      name: f.name,
      avatar: f.avatar,
      status: f.status,
      xp: f.xp,
      weeklyXp: f.weeklyXp,
      streak: f.streak,
      accuracy: f.accuracy,
      todayQuestions: Math.floor(Math.random() * 15) + 12,
      strongestSubject: f.strongestSubject,
      weakestSubject: f.weakestSubject
    }))
  ];

  return (
    <div className="space-y-6 pb-12 animate-in fade-in duration-300">
      {/* Clans & leagues entry */}
      <button
        type="button"
        onClick={() => setActiveTab('clans')}
        className="w-full flex items-center gap-4 p-4 sm:p-5 rounded-3xl text-left text-white transition-transform hover:-translate-y-0.5 active:translate-y-0.5"
        style={{ background: 'linear-gradient(120deg, #2a1f73, #5b3df5 55%, #1c6f6a)', border: '1px solid rgba(150,160,255,.35)', boxShadow: '0 18px 40px -20px #7b5cff' }}
      >
        <span className="shrink-0 grid place-items-center w-12 h-12 rounded-2xl" style={{ background: 'rgba(255,255,255,.12)' }} aria-hidden><Swords className="w-6 h-6" /></span>
        <span className="min-w-0">
          <b className="block text-lg sm:text-xl font-black tracking-tight">Кландар мен лига</b>
          <small className="block text-sm font-semibold opacity-80">Кланға кір, апта сайын лигада жарыс, алтын жина</small>
        </span>
      </button>

      {/* Header */}
      <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-slate-900 via-slate-900 to-amber-950/30 border border-slate-800 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="text-3xl">👥</span>
            <span className="px-2.5 py-0.5 rounded-lg bg-amber-500/10 text-amber-400 font-bold text-xs uppercase tracking-wider border border-amber-500/20">
              Сквад құрамы
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white">Біздің команда</h1>
          <p className="text-sm text-slate-300 mt-1 max-w-xl">
            {group.name} — шағын, сенімді достар ортасы. Әр мүшенің жетістігі мен белсенділігі.
          </p>
        </div>

        {/* Squad Invite Card */}
        <div className="p-4 rounded-2xl bg-slate-800/80 border border-slate-700/80 shrink-0 space-y-2">
          <p className="text-xs text-slate-400 font-semibold">Сквадтың жеке шақыру коды:</p>
          <div className="flex items-center gap-2">
            <span className="font-mono font-black text-amber-400 text-sm bg-slate-900 px-3 py-1.5 rounded-xl border border-slate-700">
              {group.inviteCode}
            </span>
            <button
              onClick={handleCopyCode}
              className="p-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 transition-colors"
              title="Көшіріп алу"
            >
              {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </div>

      {/* Top-3 Holographic Legends Showcase */}
      <ProfileLegendShowcase />

      {/* Member Profile Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {allMembers.map((member) => (
          <div
            key={member.id}
            className="p-5 sm:p-6 rounded-3xl bg-slate-900 border border-slate-800 shadow-xl space-y-4 flex flex-col justify-between min-w-0"
          >
            <div>
              {/* Top Row: Avatar, Name & XP */}
              <div className="flex items-start gap-3.5 mb-3 min-w-0">
                <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-slate-800 border border-slate-700 flex items-center justify-center text-2xl sm:text-3xl shrink-0">
                  <AvatarFace avatar={member.avatar} fill />
                </div>
                <div className="flex-1 min-w-0 space-y-1">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1.5 min-w-0">
                    <h3 className="text-sm sm:text-base font-bold text-white truncate" title={member.name}>
                      {member.name}
                    </h3>
                    <span className="self-start sm:self-auto text-xs font-mono font-black text-amber-400 bg-amber-500/10 px-2.5 py-0.5 rounded-xl border border-amber-500/20 shrink-0 whitespace-nowrap">
                      {member.xp.toLocaleString()} XP
                    </span>
                  </div>

                  <p className="text-xs text-slate-400 flex items-center gap-1.5">
                    <span
                      className={`w-2 h-2 rounded-full shrink-0 ${
                        member.status === 'studying'
                          ? 'bg-emerald-500'
                          : member.status === 'resting'
                          ? 'bg-amber-400'
                          : 'bg-slate-500'
                      }`}
                    />
                    <span className="truncate">
                      {member.status === 'studying'
                        ? 'Оқып жатыр'
                        : member.status === 'resting'
                        ? 'Демалыста'
                        : 'Offline'}
                    </span>
                  </p>
                </div>
              </div>

              {/* Stats badges */}
              <div className="grid grid-cols-3 gap-2 py-3 border-y border-slate-800 text-center text-xs">
                <div>
                  <span className="text-[10px] text-slate-400 block">Серия:</span>
                  <strong className="text-amber-400 font-mono">🔥 {member.streak} күн</strong>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 block">Дәлдік:</span>
                  <strong className="text-emerald-400 font-mono">{member.accuracy}%</strong>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 block">Бүгін:</span>
                  <strong className="text-sky-400 font-mono">+{member.todayQuestions}</strong>
                </div>
              </div>

              {/* Strongest & Weakest info */}
              <div className="mt-3 space-y-1.5 text-xs">
                <div className="flex items-center justify-between gap-2 text-slate-300 min-w-0">
                  <span className="text-slate-400 text-[11px] shrink-0">Күшті жағы:</span>
                  <span className="font-semibold text-emerald-300 truncate text-right" title={member.strongestSubject}>
                    {member.strongestSubject}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2 text-slate-300 min-w-0">
                  <span className="text-slate-400 text-[11px] shrink-0">Әлсіз тақырыбы:</span>
                  <span className="font-semibold text-rose-300 truncate text-right" title={member.weakestSubject}>
                    {member.weakestSubject}
                  </span>
                </div>
              </div>
            </div>

            {/* Quick Actions */}
            {member.id !== currentUser.id && (
              <div className="grid grid-cols-2 gap-2 pt-2">
                <button
                  onClick={() => setActiveTab('challenges')}
                  className="py-2 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-sky-400 font-bold text-xs flex items-center justify-center gap-1.5 transition-colors"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Тапсырма</span>
                </button>
                <button
                  onClick={() => setActiveTab('battle')}
                  className="py-2 px-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center justify-center gap-1.5 transition-colors"
                >
                  <Swords className="w-3.5 h-3.5" />
                  <span>Шайқасқа шақыру</span>
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
