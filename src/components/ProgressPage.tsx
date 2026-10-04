import React, { useState } from 'react';
import {
  TrendingUp,
  Award,
  CheckCircle2,
  Clock,
  Flame,
  Target,
  BarChart2,
  Sparkles
} from 'lucide-react';
import { useApp } from '../context/AppContext';

export const ProgressPage: React.FC = () => {
  const { currentUser, questions, mistakes } = useApp();
  const [selectedSubjectTab, setSelectedSubjectTab] = useState<'all' | 'history' | 'math'>('all');

  // Topic masteries
  const historyTopics = [
    { name: 'Ежелгі Қазақстан', status: 'green', accuracy: 88, solved: 18 },
    { name: 'Сақтар', status: 'green', accuracy: 85, solved: 22 },
    { name: 'Ғұндар', status: 'green', accuracy: 82, solved: 15 },
    { name: 'Түрік қағанаты', status: 'yellow', accuracy: 74, solved: 14 },
    { name: 'Қазақ хандығы', status: 'red', accuracy: 68, solved: 26 },
    { name: 'Қасым хан', status: 'green', accuracy: 80, solved: 10 },
    { name: 'Хақназар хан', status: 'yellow', accuracy: 78, solved: 9 },
    { name: 'Тәуке хан', status: 'yellow', accuracy: 75, solved: 12 },
    { name: 'Абылай хан', status: 'green', accuracy: 86, solved: 16 },
    { name: 'Ресей империясы кезеңі', status: 'red', accuracy: 65, solved: 20 },
    { name: 'Алаш қозғалысы', status: 'green', accuracy: 84, solved: 19 },
    { name: 'Кеңес дәуірі', status: 'yellow', accuracy: 70, solved: 17 },
    { name: 'Ұлы Отан соғысы', status: 'green', accuracy: 90, solved: 21 },
    { name: 'Қазақстанның тәуелсіздігі', status: 'green', accuracy: 92, solved: 18 }
  ];

  const mathTopics = [
    { name: 'Пайыз', status: 'red', accuracy: 68, solved: 24 },
    { name: 'Пропорция', status: 'green', accuracy: 82, solved: 16 },
    { name: 'Бөлшек', status: 'green', accuracy: 85, solved: 19 },
    { name: 'Қатынас', status: 'green', accuracy: 80, solved: 14 },
    { name: 'Орташа мән', status: 'green', accuracy: 88, solved: 15 },
    { name: 'Кестелер', status: 'yellow', accuracy: 78, solved: 12 },
    { name: 'Диаграммалар', status: 'yellow', accuracy: 72, solved: 16 },
    { name: 'Графиктер', status: 'yellow', accuracy: 74, solved: 13 },
    { name: 'Ықтималдық', status: 'red', accuracy: 65, solved: 22 },
    { name: 'Логика', status: 'green', accuracy: 83, solved: 25 },
    { name: 'Уақыт', status: 'green', accuracy: 90, solved: 17 },
    { name: 'Жылдамдық', status: 'red', accuracy: 62, solved: 20 },
    { name: 'Жұмыс есептері', status: 'yellow', accuracy: 70, solved: 15 },
    { name: 'Ақша есептері', status: 'green', accuracy: 92, solved: 14 }
  ];

  return (
    <div className="space-y-6 pb-12 animate-in fade-in duration-300">
      {/* Header */}
      <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-slate-900 via-slate-900 to-amber-950/30 border border-slate-800 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="text-3xl">📊</span>
            <span className="px-2.5 py-0.5 rounded-lg bg-amber-500/10 text-amber-400 font-bold text-xs uppercase tracking-wider border border-amber-500/20">
              Талдау & Статистика
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white">Менің прогресім</h1>
          <p className="text-sm text-slate-300 mt-1 max-w-xl">
            Дайындық динамикасы, апталық өсім көрсеткіші және тақырыптар бойынша Оқу картасы (Topic Map).
          </p>
        </div>

        {/* Weekly Growth Badge: "Апта басы → Апта соңы" */}
        <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 shrink-0">
          <div className="flex items-center gap-2 text-xs font-bold text-emerald-400 mb-1">
            <TrendingUp className="w-4 h-4" />
            <span>Апталық өсім динамикасы:</span>
          </div>
          <div className="flex items-center gap-2 text-lg font-black font-mono">
            <span className="text-slate-400">54%</span>
            <span>→</span>
            <span className="text-emerald-400 text-xl">68% (+14%)</span>
          </div>
        </div>
      </div>

      {/* KPI Stats Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="p-5 rounded-3xl bg-slate-900 border border-slate-800 shadow-lg">
          <div className="flex items-center gap-2 text-xs text-slate-400 mb-1">
            <Target className="w-4 h-4 text-amber-400" />
            <span>Шешілген сұрақтар</span>
          </div>
          <p className="text-2xl font-black text-white font-mono">{currentUser.totalQuestions}</p>
          <span className="text-[11px] text-emerald-400 font-semibold">+35 осы аптада</span>
        </div>

        <div className="p-5 rounded-3xl bg-slate-900 border border-slate-800 shadow-lg">
          <div className="flex items-center gap-2 text-xs text-slate-400 mb-1">
            <Award className="w-4 h-4 text-emerald-400" />
            <span>Орташа дәлдік</span>
          </div>
          <p className="text-2xl font-black text-emerald-400 font-mono">{currentUser.accuracy}%</p>
          <span className="text-[11px] text-slate-400">ҰБТ нормасына сәйкес</span>
        </div>

        <div className="p-5 rounded-3xl bg-slate-900 border border-slate-800 shadow-lg">
          <div className="flex items-center gap-2 text-xs text-slate-400 mb-1">
            <Flame className="w-4 h-4 text-amber-500 fill-amber-500" />
            <span>Күндер сериясы</span>
          </div>
          <p className="text-2xl font-black text-amber-400 font-mono">{currentUser.streak} күн 🔥</p>
          <span className="text-[11px] text-amber-300 font-semibold">Үздіксіз тәртіп</span>
        </div>

        <div className="p-5 rounded-3xl bg-slate-900 border border-slate-800 shadow-lg">
          <div className="flex items-center gap-2 text-xs text-slate-400 mb-1">
            <Clock className="w-4 h-4 text-sky-400" />
            <span>Оқу уақыты</span>
          </div>
          <p className="text-2xl font-black text-sky-400 font-mono">18.5 сағат</p>
          <span className="text-[11px] text-slate-400">Бұл айда сквадпен</span>
        </div>
      </div>

      {/* VISUAL TOPIC MAP (ОҚУ КАРТАСЫ) */}
      <div className="p-6 sm:p-8 rounded-3xl bg-slate-900 border border-slate-800 shadow-xl space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <BarChart2 className="w-5 h-5 text-amber-400" />
              <span>Оқу картасы (Topic Map)</span>
            </h2>
            <p className="text-xs text-slate-400">
              Тақырыптарды меңгеру деңгейіңізді көрсететін түсті индикаторлық матрица
            </p>
          </div>

          {/* Color legend */}
          <div className="flex items-center gap-3 text-xs">
            <span className="flex items-center gap-1.5 text-emerald-400">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
              <span>Жақсы (80%+)</span>
            </span>
            <span className="flex items-center gap-1.5 text-amber-400">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
              <span>Орташа (70-79%)</span>
            </span>
            <span className="flex items-center gap-1.5 text-rose-400">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
              <span>Әлсіз (&lt;70%)</span>
            </span>
          </div>
        </div>

        {/* Subject Filter Tabs */}
        <div className="flex items-center gap-2">
          {[
            { id: 'all', label: 'Барлық тақырыптар' },
            { id: 'history', label: '🇰🇿 Қазақстан тарихы' },
            { id: 'math', label: '🧮 Матсауат' }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setSelectedSubjectTab(tab.id as any)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
                selectedSubjectTab === tab.id
                  ? 'bg-amber-500 text-slate-950 font-bold'
                  : 'bg-slate-800 text-slate-400 hover:text-slate-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* History topics matrix */}
        {(selectedSubjectTab === 'all' || selectedSubjectTab === 'history') && (
          <div className="space-y-3 pt-2">
            <h3 className="text-xs font-bold text-amber-400 uppercase tracking-wider flex items-center gap-1.5">
              <span>🇰🇿 Қазақстан тарихы</span>
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7 gap-2.5">
              {historyTopics.map((topic) => {
                const borderBg = {
                  green: 'bg-emerald-500/10 border-emerald-500/40 text-emerald-300',
                  yellow: 'bg-amber-500/10 border-amber-500/40 text-amber-300',
                  red: 'bg-rose-500/10 border-rose-500/40 text-rose-300'
                }[topic.status as 'green' | 'yellow' | 'red'];

                return (
                  <div
                    key={topic.name}
                    className={`p-3 rounded-2xl border text-center transition-transform hover:scale-105 ${borderBg}`}
                  >
                    <p className="text-xs font-bold truncate">{topic.name}</p>
                    <p className="text-xs font-mono font-black mt-1">{topic.accuracy}%</p>
                    <p className="text-[10px] opacity-75">{topic.solved} есеп</p>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Math topics matrix */}
        {(selectedSubjectTab === 'all' || selectedSubjectTab === 'math') && (
          <div className="space-y-3 pt-2">
            <h3 className="text-xs font-bold text-sky-400 uppercase tracking-wider flex items-center gap-1.5">
              <span>🧮 Математикалық сауаттылық</span>
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7 gap-2.5">
              {mathTopics.map((topic) => {
                const borderBg = {
                  green: 'bg-emerald-500/10 border-emerald-500/40 text-emerald-300',
                  yellow: 'bg-amber-500/10 border-amber-500/40 text-amber-300',
                  red: 'bg-rose-500/10 border-rose-500/40 text-rose-300'
                }[topic.status as 'green' | 'yellow' | 'red'];

                return (
                  <div
                    key={topic.name}
                    className={`p-3 rounded-2xl border text-center transition-transform hover:scale-105 ${borderBg}`}
                  >
                    <p className="text-xs font-bold truncate">{topic.name}</p>
                    <p className="text-xs font-mono font-black mt-1">{topic.accuracy}%</p>
                    <p className="text-[10px] opacity-75">{topic.solved} есеп</p>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
