import React, { useState, useEffect } from 'react';
import {
  TrendingUp,
  Trophy,
  Calendar,
  Clock,
  ArrowRight,
  AlertTriangle,
  RotateCcw,
  Sparkles,
  BarChart2
} from 'lucide-react';
import { ExamAttempt } from '../../types/mockUnt';
import { getUserExamHistory } from '../../services/mockUntService';
import { useApp } from '../../context/AppContext';

interface MockExamHistoryViewProps {
  onStartNew: () => void;
}

export const MockExamHistoryView: React.FC<MockExamHistoryViewProps> = ({ onStartNew }) => {
  const { currentUser } = useApp();
  const [history, setHistory] = useState<ExamAttempt[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const loadHistory = async () => {
      setLoading(true);
      if (currentUser?.id) {
        const list = await getUserExamHistory(currentUser.id);
        setHistory(list);
      }
      setLoading(false);
    };

    loadHistory();
  }, [currentUser?.id]);

  if (loading) {
    return (
      <div className="p-16 text-center text-slate-400">
        <p>Нәтижелер тарихы жүктелуде...</p>
      </div>
    );
  }

  const sortedAttempts = [...history].reverse(); // oldest to newest for chart

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1 text-xs font-bold uppercase tracking-wider text-amber-400">
            <TrendingUp className="w-4 h-4" />
            <span>Прогресс & Статистика</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-white">
            📈 Менің нәтижелерім
          </h2>
          <p className="text-xs text-slate-400">
            Барлық тапсырған сынақтарыңыз бен өсу динамикаңыз
          </p>
        </div>

        <button
          onClick={onStartNew}
          className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs uppercase tracking-wider flex items-center gap-2"
        >
          <RotateCcw className="w-4 h-4" />
          <span>Жаңа сынақ бастау</span>
        </button>
      </div>

      {/* Progress Chart / Bar Progression */}
      {sortedAttempts.length > 0 && (
        <div className="p-6 sm:p-8 rounded-3xl bg-slate-900 border border-slate-800 space-y-4">
          <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2">
            <BarChart2 className="w-4 h-4 text-amber-400" />
            <span>Балл динамикасы (140 максималды)</span>
          </h3>

          <div className="h-52 flex items-end justify-between gap-3 pt-6 pb-2 border-b border-slate-800">
            {sortedAttempts.map((att, idx) => {
              const score = att.score?.totalScore || 0;
              const max = att.score?.maxScore || 140;
              const heightPercent = Math.min(100, Math.round((score / max) * 100));

              return (
                <div key={att.id} className="flex-1 flex flex-col items-center gap-2 h-full justify-end group">
                  <div className="text-[11px] font-bold text-amber-400 opacity-0 group-hover:opacity-100 transition-opacity">
                    {score} б.
                  </div>
                  <div
                    className="w-full max-w-[48px] rounded-t-xl bg-gradient-to-t from-amber-600 to-amber-400 group-hover:from-amber-500 group-hover:to-amber-300 transition-all"
                    style={{ height: `${Math.max(12, heightPercent)}%` }}
                  />
                  <div className="text-[10px] font-mono text-slate-400 truncate max-w-[50px]">
                    #{idx + 1}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Attempts List */}
      <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-4">
        <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider">
          Тапсырылған сынақтар ({history.length})
        </h3>

        {history.length === 0 ? (
          <div className="p-12 text-center text-slate-400 space-y-3">
            <span className="text-4xl">📝</span>
            <p className="text-sm">Әзірге тапсырылған сынақтар жоқ.</p>
            <button
              onClick={onStartNew}
              className="px-5 py-2.5 rounded-xl bg-amber-500 text-slate-950 font-black text-xs inline-flex items-center gap-2"
            >
              <span>Алғашқы сынақты бастау</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {history.map((att, i) => {
              const score = att.score?.totalScore || 0;
              const max = att.score?.maxScore || 140;
              const dateStr = att.completedAt
                ? new Date(att.completedAt).toLocaleDateString('kk-KZ', {
                    day: 'numeric',
                    month: 'short',
                    hour: '2-digit',
                    minute: '2-digit'
                  })
                : 'Аяқталды';

              return (
                <div
                  key={att.id}
                  className="p-4 rounded-2xl bg-slate-850/80 border border-slate-800 hover:border-slate-700 transition-all flex flex-wrap items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-black text-white">
                        {att.variantTitle}
                      </span>
                      <span className="text-[10px] px-2 py-0.5 rounded bg-slate-800 text-slate-400">
                        {att.profileSubjects?.slot1} + {att.profileSubjects?.slot2}
                      </span>
                    </div>
                    <div className="flex items-center gap-3 text-[11px] text-slate-400">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5" />
                        <span>{dateStr}</span>
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <div className="text-lg font-black text-amber-400">
                        {score} <span className="text-xs text-slate-400">/ {max}</span>
                      </div>
                      <span className="text-[10px] text-slate-400 font-semibold">
                        Дәлдік: {att.score?.percentage || 0}%
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
