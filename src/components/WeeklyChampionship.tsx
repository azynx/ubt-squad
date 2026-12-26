import React from 'react';
import { AvatarFace } from './common/AvatarFace';
import {
  Trophy,
  Flame,
  Target,
  Sparkles,
  Award,
  Crown,
  BookOpen,
  Calculator,
  Zap,
  BookX
} from 'lucide-react';
import { useApp } from '../context/AppContext';

export const WeeklyChampionship: React.FC = () => {
  const { friends, currentUser } = useApp();

  // Combine user with friends
  const allMembers = [
    {
      id: currentUser.id,
      name: `${currentUser.name} (Сіз)`,
      avatar: currentUser.avatar,
      weeklyXp: currentUser.weeklyXp,
      xp: currentUser.xp,
      accuracy: currentUser.accuracy,
      streak: currentUser.streak,
      strongestSubject: currentUser.strongestSubject,
      weakestSubject: currentUser.weakestSubject,
      award: '⚡ Белсенді ойыншы'
    },
    ...friends
  ].sort((a, b) => b.weeklyXp - a.weeklyXp);

  const awardCategories = [
    { title: '🎯 Дәлдік шебері', winner: 'Аружан (91%)', desc: 'Тесттерде ең аз қате жіберген мүше' },
    { title: '🔥 Серия шебері', winner: 'Данияр (14 күн)', desc: 'Бірде-бір күн дайындықты үзбеген' },
    { title: '📚 Тарих білгірі', winner: 'Али (88%)', desc: 'Қазақстан тарихынан ең көп сұрақ шешкен' },
    { title: '🧮 Математика шебері', winner: 'Аружан (89%)', desc: 'Логикалық есептердің хас шебері' },
    { title: '⚡ Белсенді ойыншы', winner: `${currentUser.name} (Бүгін +27)`, desc: 'Күнделікті ең көп белсенділік танытқан' },
    { title: '🧠 Қателер аңшысы', winner: 'Димаш (19 қате түзеді)', desc: 'Қателерін ең көп талдап, жойған' }
  ];

  return (
    <div className="space-y-6 pb-12 animate-in fade-in duration-300">
      {/* Header */}
      <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-amber-950/50 via-slate-900 to-slate-900 border border-amber-500/20 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="text-3xl">🏆</span>
            <span className="px-2.5 py-0.5 rounded-lg bg-amber-500/10 text-amber-400 font-bold text-xs uppercase tracking-wider border border-amber-500/20">
              Сквад Лигасы
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white">Апталық чемпионат</h1>
          <p className="text-sm text-slate-300 mt-1 max-w-xl">
            Сквад ішіндегі апталық бәсеке. Әр жексенбіде ұпайлар жаңартылып, номинация иегерлері анықталады.
          </p>
        </div>

        <div className="p-3.5 rounded-2xl bg-slate-800/80 border border-slate-700 text-xs text-slate-300 flex items-center gap-2 shrink-0">
          <Sparkles className="w-4 h-4 text-amber-400" />
          <span>Апталық қорытындыға: <strong>2 күн 14 сағат</strong></span>
        </div>
      </div>

      {/* Podium for Top 3 */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4">
        {/* 2nd Place */}
        {allMembers[1] && (
          <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 flex flex-col items-center justify-center text-center relative order-2 md:order-1 shadow-lg">
            <div className="w-12 h-12 rounded-full bg-slate-700 text-slate-300 flex items-center justify-center font-black text-sm absolute -top-4 shadow-md border-2 border-slate-600">
              🥈 2
            </div>
            <div className="text-4xl mt-3 mb-2 w-12 h-12 mx-auto"><AvatarFace avatar={allMembers[1].avatar} fill /></div>
            <h3 className="text-base font-bold text-white">{allMembers[1].name}</h3>
            <p className="text-xs font-mono font-black text-slate-300 mt-1">
              {allMembers[1].weeklyXp} XP (осы аптада)
            </p>
            <div className="mt-3 flex items-center gap-2 text-xs text-slate-400">
              <span>Дәлдік: {allMembers[1].accuracy}%</span>
              <span>•</span>
              <span>🔥 {allMembers[1].streak} күн</span>
            </div>
          </div>
        )}

        {/* 1st Place */}
        {allMembers[0] && (
          <div className="p-7 rounded-3xl bg-gradient-to-b from-amber-500/20 via-slate-900 to-slate-900 border-2 border-amber-500/50 flex flex-col items-center justify-center text-center relative order-1 md:order-2 shadow-2xl scale-105">
            <div className="w-14 h-14 rounded-full bg-gradient-to-tr from-amber-500 to-yellow-300 text-slate-950 flex items-center justify-center font-black text-base absolute -top-5 shadow-lg shadow-amber-500/30">
              👑 1
            </div>
            <div className="text-5xl mt-3 mb-2 w-14 h-14 mx-auto"><AvatarFace avatar={allMembers[0].avatar} fill /></div>
            <h3 className="text-lg font-extrabold text-white">{allMembers[0].name}</h3>
            <p className="text-sm font-mono font-black text-amber-400 mt-1">
              {allMembers[0].weeklyXp} XP (Апталық көшбасшы)
            </p>
            <div className="mt-3 flex items-center gap-2.5 text-xs text-amber-200">
              <span className="font-bold">Дәлдік: {allMembers[0].accuracy}%</span>
              <span>•</span>
              <span className="font-bold">🔥 {allMembers[0].streak} күндік серия</span>
            </div>
          </div>
        )}

        {/* 3rd Place */}
        {allMembers[2] && (
          <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 flex flex-col items-center justify-center text-center relative order-3 md:order-3 shadow-lg">
            <div className="w-12 h-12 rounded-full bg-amber-800 text-amber-200 flex items-center justify-center font-black text-sm absolute -top-4 shadow-md border-2 border-amber-700">
              🥉 3
            </div>
            <div className="text-4xl mt-3 mb-2 w-12 h-12 mx-auto"><AvatarFace avatar={allMembers[2].avatar} fill /></div>
            <h3 className="text-base font-bold text-white">{allMembers[2].name}</h3>
            <p className="text-xs font-mono font-black text-amber-600 mt-1">
              {allMembers[2].weeklyXp} XP (осы аптада)
            </p>
            <div className="mt-3 flex items-center gap-2 text-xs text-slate-400">
              <span>Дәлдік: {allMembers[2].accuracy}%</span>
              <span>•</span>
              <span>🔥 {allMembers[2].streak} күн</span>
            </div>
          </div>
        )}
      </div>

      {/* Full Leaderboard Table */}
      <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 shadow-xl space-y-4">
        <h3 className="text-base font-bold text-white flex items-center gap-2">
          <Trophy className="w-4 h-4 text-amber-400" />
          <span>Сквадтың толық тізімі</span>
        </h3>

        <div className="space-y-2">
          {allMembers.map((member, index) => (
            <div
              key={member.id}
              className={`p-4 rounded-2xl border flex items-center justify-between gap-3 transition-all ${
                member.id === currentUser.id
                  ? 'bg-amber-500/10 border-amber-500/40 shadow-md'
                  : 'bg-slate-800/60 border-slate-800'
              }`}
            >
              <div className="flex items-center gap-3">
                <span className="w-6 text-center font-black text-sm text-slate-400">
                  {index + 1}
                </span>
                <span className="text-2xl"><AvatarFace avatar={member.avatar} /></span>
                <div>
                  <p className="text-xs sm:text-sm font-bold text-white">{member.name}</p>
                  <p className="text-[11px] text-slate-400">
                    Дәлдігі: {member.accuracy}% • 🔥 {member.streak} күн серия
                  </p>
                </div>
              </div>

              <div className="text-right">
                <p className="text-xs sm:text-sm font-mono font-black text-amber-400">
                  {member.weeklyXp} XP
                </p>
                <p className="text-[10px] text-slate-500">
                  Жалпы: {member.xp.toLocaleString()} XP
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Special Award Categories Grid (🎯 Дәлдік, 🔥 Серия, 📚 Тарих, 🧮 Матсауат...) */}
      <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 shadow-xl space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <Award className="w-4 h-4 text-amber-400" />
            <span>Апталық арнайы номинациялар</span>
          </h3>
          <span className="text-xs text-slate-400">Әрқашан жігерлендіретін марапаттар</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {awardCategories.map((cat) => (
            <div
              key={cat.title}
              className="p-4 rounded-2xl bg-slate-800/50 border border-slate-700/60 space-y-1.5"
            >
              <h4 className="text-xs font-bold text-amber-400">{cat.title}</h4>
              <p className="text-sm font-black text-white">{cat.winner}</p>
              <p className="text-[11px] text-slate-400">{cat.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
