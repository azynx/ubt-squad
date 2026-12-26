import React from 'react';
import { Crown, Sparkles, Flame, CheckCircle, AlertCircle, Trophy, Zap } from 'lucide-react';

export type AliReactionType = 'starting' | 'correct' | 'wrong' | 'difficult' | 'victory' | 'idle';

export const ALI_REACTIONS: Record<AliReactionType, string[]> = {
  starting: [
    'Окей, бүгін кім мықты екенін көреміз 😎',
    'Сквад жиналды! Қазақстан тарихынан білім сайысы басталды 🚀',
    'Барынша зейін қойыңдар, нағыз 140 балл деңгейін көрсетейік 💪'
  ],
  correct: [
    'Жарайсың 🔥',
    'Өте керемет! Осы қарқынмен жалғастыр!',
    'Мынаны нағыз білгір ғана біледі 🎯',
    'Тамаша жауап! Ұпай қосылды ✨'
  ],
  wrong: [
    'Асықпа 😂 Тағы бір қарап көрейік.',
    'Ештеңе етпейді! Қатені жаттап ал да, алға бас 💪',
    'Келесі сұрақта міндетті түрде дәл табасың!'
  ],
  difficult: [
    'Жарайды... енді boss level 🧠',
    'Мына сұрақ оңай емес, мұқият бол!',
    'Терең ойлан! Тарихи логикаңды қос 🏛️'
  ],
  victory: [
    'Мәәә, мынаны жақсы ойнадыңдар 🔥',
    'Сендер нағыз грант иегерісіңдер! 🎓',
    'Керемет нәтиже! Барлықтарың жарадыңдар 🏆'
  ],
  idle: [
    'Сұрақты мұқият оқып, ең дұрыс нұсқаны таңда!',
    'ҰБТ-да уақыт пен дәлдік шешеді, сенің қолыңнан келеді!'
  ]
};

export function getRandomAliMessage(type: AliReactionType): string {
  const pool = ALI_REACTIONS[type] || ALI_REACTIONS.idle;
  return pool[Math.floor(Math.random() * pool.length)];
}

interface AliCuratorReactionProps {
  reactionType: AliReactionType;
  customMessage?: string;
  subtext?: string;
  compact?: boolean;
  onTap?: () => void;
}

export const AliCuratorReaction: React.FC<AliCuratorReactionProps> = ({
  reactionType,
  customMessage,
  subtext,
  compact = false,
  onTap
}) => {
  const message = customMessage || getRandomAliMessage(reactionType);

  const getBorderColor = () => {
    switch (reactionType) {
      case 'correct':
        return 'border-emerald-500/40 bg-gradient-to-r from-emerald-950/40 to-slate-900';
      case 'wrong':
        return 'border-rose-500/40 bg-gradient-to-r from-rose-950/40 to-slate-900';
      case 'difficult':
        return 'border-purple-500/40 bg-gradient-to-r from-purple-950/40 to-slate-900';
      case 'victory':
        return 'border-amber-500/50 bg-gradient-to-r from-amber-950/50 via-slate-900 to-amber-950/40';
      default:
        return 'border-amber-500/30 bg-gradient-to-r from-slate-900 to-slate-850';
    }
  };

  const getBadge = () => {
    switch (reactionType) {
      case 'correct':
        return { label: 'Дұрыс!', icon: CheckCircle, color: 'text-emerald-400 bg-emerald-500/20 border-emerald-500/30' };
      case 'wrong':
        return { label: 'Қайталау', icon: AlertCircle, color: 'text-rose-400 bg-rose-500/20 border-rose-500/30' };
      case 'difficult':
        return { label: 'Boss Level', icon: Zap, color: 'text-purple-400 bg-purple-500/20 border-purple-500/30' };
      case 'victory':
        return { label: 'Жеңіс!', icon: Trophy, color: 'text-amber-400 bg-amber-500/20 border-amber-500/30' };
      default:
        return { label: 'Куратор Али', icon: Crown, color: 'text-amber-400 bg-amber-500/10 border-amber-500/20' };
    }
  };

  const badge = getBadge();
  const Icon = badge.icon;

  if (compact) {
    return (
      <div
        onClick={onTap}
        className={`flex items-center gap-2.5 p-2 rounded-2xl border ${getBorderColor()} shadow-md transition-all cursor-pointer select-none`}
      >
        <div className="relative w-8 h-8 rounded-full overflow-hidden border-2 border-amber-400 shrink-0 bg-slate-800">
          <img src="/curator_ali.jpg" alt="Куратор Али" className="w-full h-full object-cover" />
          <div className="absolute top-0 right-0 w-2 h-2 rounded-full bg-emerald-400 animate-pulse border border-slate-950" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <span className="text-[10px] font-black text-amber-400 uppercase tracking-wider flex items-center gap-0.5">
              <Crown className="w-2.5 h-2.5 fill-amber-400 text-amber-400" />
              Али:
            </span>
            <p className="text-xs font-bold text-white truncate">{message}</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      onClick={onTap}
      className={`p-3 sm:p-4 rounded-3xl border ${getBorderColor()} shadow-xl transition-all duration-200 flex items-center gap-3.5 relative overflow-hidden cursor-pointer select-none`}
    >
      {/* Real Curator Pixel Avatar Photo */}
      <div className="relative w-11 h-11 sm:w-12 sm:h-12 rounded-full overflow-hidden border-2 border-amber-400 shrink-0 bg-slate-800 shadow-md">
        <img
          src="/curator_ali.jpg"
          alt="Куратор Али"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover"
        />
        <div className="absolute top-0 right-0 w-3 h-3 rounded-full bg-emerald-400 border-2 border-slate-950 animate-pulse" />
      </div>

      <div className="flex-1 min-w-0 space-y-0.5">
        <div className="flex items-center gap-2">
          <span className={`text-[10px] font-black px-2 py-0.5 rounded-full border flex items-center gap-1 ${badge.color}`}>
            <Icon className="w-3 h-3" />
            <span>{badge.label}</span>
          </span>
          <span className="text-[11px] font-black text-amber-400 hidden sm:inline">Куратор Али</span>
        </div>
        <p className="text-xs sm:text-sm font-black text-white leading-snug tracking-tight">
          «{message}»
        </p>
        {subtext && (
          <p className="text-[11px] text-slate-400 font-medium truncate">{subtext}</p>
        )}
      </div>

      <div className="hidden sm:flex flex-col items-center justify-center opacity-70 hover:opacity-100 text-[10px] text-slate-400 shrink-0">
        <Sparkles className="w-4 h-4 text-amber-400 animate-pulse" />
      </div>
    </div>
  );
};
