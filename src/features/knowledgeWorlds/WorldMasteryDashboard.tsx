import React from 'react';
import { BarChart3, Eye, CheckCircle2, Award, Calendar, RotateCcw, AlertTriangle } from 'lucide-react';
import { KnowledgeWorld, WorldSkillNode } from './worldDefinitions';

interface WorldMasteryDashboardProps {
  world: KnowledgeWorld;
  onOpenRevisionNode: (node: WorldSkillNode) => void;
}

export const WorldMasteryDashboard: React.FC<WorldMasteryDashboardProps> = ({
  world,
  onOpenRevisionNode
}) => {
  // Aggregate real learning evidence
  const allNodes: WorldSkillNode[] = world.units.flatMap((u) => u.nodes);
  const total = allNodes.length;

  const viewedCount = allNodes.filter((n) => n.status !== 'not_started').length;
  const practicedCount = allNodes.filter(
    (n) => n.status === 'practiced' || n.status === 'mastered' || n.status === 'needs_revision'
  ).length;
  const demonstratedCount = allNodes.filter((n) => n.status === 'mastered').length;
  const revisionDueNodes = allNodes.filter((n) => n.status === 'needs_revision');

  // Transparent calculation:
  // Viewed: 10%
  // Practiced: 30%
  // Demonstrated: 60%
  const transparentMasteryScore =
    total > 0
      ? Math.round(
          ((viewedCount * 0.1 + practicedCount * 0.3 + demonstratedCount * 0.6) / total) * 100
        )
      : 0;

  return (
    <div className="kw-glass-card p-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-700/60 pb-4">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-teal-500/10 border border-teal-500/30 flex items-center justify-center text-teal-400">
            <BarChart3 className="w-4 h-4" />
          </div>
          <div>
            <span className="text-[10px] font-bold text-teal-400 uppercase tracking-wider">
              Түсінік пен дәлелденген білім
            </span>
            <h3 className="text-base font-bold text-white">Шынайы меңгеру метрикасы</h3>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-400">Жалпы меңгеру:</span>
          <span className="font-mono text-xl font-black text-emerald-400">
            {transparentMasteryScore}%
          </span>
        </div>
      </div>

      {/* 4 Pillars of Legitimate Mastery */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {/* 1. Content Viewed */}
        <div className="p-3.5 rounded-xl bg-slate-900/60 border border-slate-800 space-y-1">
          <div className="flex items-center gap-1.5 text-xs text-slate-400">
            <Eye className="w-3.5 h-3.5 text-sky-400" />
            <span>Материал қаралды</span>
          </div>
          <div className="text-base font-bold text-white font-mono">
            {viewedCount} <span className="text-xs text-slate-500">/ {total}</span>
          </div>
          <span className="text-[10px] text-slate-400 block">Теория мен мысалдар</span>
        </div>

        {/* 2. Practice Completed */}
        <div className="p-3.5 rounded-xl bg-slate-900/60 border border-slate-800 space-y-1">
          <div className="flex items-center gap-1.5 text-xs text-slate-400">
            <CheckCircle2 className="w-3.5 h-3.5 text-indigo-400" />
            <span>Жаттығу жасалды</span>
          </div>
          <div className="text-base font-bold text-white font-mono">
            {practicedCount} <span className="text-xs text-slate-500">/ {total}</span>
          </div>
          <span className="text-[10px] text-slate-400 block">Интерактивті сынақтар</span>
        </div>

        {/* 3. Skill Demonstrated */}
        <div className="p-3.5 rounded-xl bg-slate-900/60 border border-slate-800 space-y-1">
          <div className="flex items-center gap-1.5 text-xs text-slate-400">
            <Award className="w-3.5 h-3.5 text-emerald-400" />
            <span>Тәуелсіз дәлелденді</span>
          </div>
          <div className="text-base font-bold text-white font-mono">
            {demonstratedCount} <span className="text-xs text-slate-500">/ {total}</span>
          </div>
          <span className="text-[10px] text-slate-400 block">Тестті дербес орындау</span>
        </div>

        {/* 4. Retained Over Time */}
        <div className="p-3.5 rounded-xl bg-slate-900/60 border border-slate-800 space-y-1">
          <div className="flex items-center gap-1.5 text-xs text-slate-400">
            <Calendar className="w-3.5 h-3.5 text-amber-400" />
            <span>Қайталау уақыты</span>
          </div>
          <div className="text-base font-bold text-white font-mono">
            {revisionDueNodes.length}{' '}
            <span className="text-xs text-amber-400 font-normal">кезекте</span>
          </div>
          <span className="text-[10px] text-slate-400 block">Ұмыту қисығы бақылауы</span>
        </div>
      </div>

      {/* Revision Queue Notice */}
      {revisionDueNodes.length > 0 && (
        <div className="p-4 rounded-xl bg-amber-950/30 border border-amber-500/30 space-y-2">
          <div className="flex items-center gap-2 text-xs font-bold text-amber-300">
            <RotateCcw className="w-4 h-4 text-amber-400" />
            <span>Бүгінгі қайталау кезегі ({revisionDueNodes.length} тақырып)</span>
          </div>
          <p className="text-xs text-slate-300">
            Эббингауздың интервалды қайталау заңы бойынша төмендегі тақырыптарды жаңғырту уақыты келді:
          </p>
          <div className="flex flex-wrap gap-2 pt-1">
            {revisionDueNodes.map((node) => (
              <button
                key={node.id}
                onClick={() => onOpenRevisionNode(node)}
                className="px-2.5 py-1 rounded-lg bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 text-amber-200 text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <span>№{node.code} {node.title}</span>
                <RotateCcw className="w-3 h-3 text-amber-400" />
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Transparent Explanation Disclaimer */}
      <div className="text-[11px] text-slate-400 leading-relaxed border-t border-slate-800/80 pt-3">
        * ҰБТ SQUAD бағалау жүйесі жалған немесе ойдан шығарылған пайыз қолданбайды. Жоғары көрсеткіш тек теорияны оқып қоймай, бақылау сұрақтарын дербес дұрыс шығарып, уақыт өткен соң қайталағанда ғана есептеледі.
      </div>
    </div>
  );
};
