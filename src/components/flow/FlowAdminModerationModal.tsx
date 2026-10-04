import React, { useState, useEffect } from 'react';
import { X, ShieldAlert, CheckCircle, Trash2, EyeOff, AlertTriangle, Crown } from 'lucide-react';
import { FlowReport } from '../../types/flow';
import {
  fetchFlowReports,
  resolveFlowReport,
  updateFlowPostStatus
} from '../../services/flowService';
import { AdminVerificationModal } from '../admin/AdminVerificationModal';

interface FlowAdminModerationModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const FlowAdminModerationModal: React.FC<FlowAdminModerationModalProps> = ({
  isOpen,
  onClose
}) => {
  const [reports, setReports] = useState<FlowReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [isVerificationModalOpen, setIsVerificationModalOpen] = useState(false);

  const loadData = async () => {
    setLoading(true);
    const data = await fetchFlowReports();
    setReports(data);
    setLoading(false);
  };

  useEffect(() => {
    if (isOpen) {
      loadData();
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleHide = async (report: FlowReport) => {
    await updateFlowPostStatus(report.postId, 'hidden');
    await resolveFlowReport(report.id, 'resolved');
    setReports((prev) => prev.filter((r) => r.id !== report.id));
  };

  const handleDelete = async (report: FlowReport) => {
    if (!window.confirm('Бұл жазбаны біржола жоюға сенімдісіз бе?')) return;
    await updateFlowPostStatus(report.postId, 'deleted');
    await resolveFlowReport(report.id, 'resolved');
    setReports((prev) => prev.filter((r) => r.id !== report.id));
  };

  const handleDismiss = async (reportId: string) => {
    await resolveFlowReport(reportId, 'dismissed');
    setReports((prev) => prev.filter((r) => r.id !== reportId));
  };

  return (
    <>
      <div
        onClick={onClose}
        className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-200"
      >
        <div
          onClick={(e) => e.stopPropagation()}
          className="w-full max-w-2xl bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-2xl space-y-4 max-h-[85vh] flex flex-col"
        >
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-2xl bg-rose-500/15 border border-rose-500/30 flex items-center justify-center text-rose-400">
                <ShieldAlert className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base font-extrabold text-white">SQUAD FLOW модерациясы</h2>
                <p className="text-xs text-slate-400">Студенттерден түскен шағымдар мен сұрақтар</p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setIsVerificationModalOpen(true)}
                className="px-3 py-1.5 rounded-xl bg-amber-500/15 hover:bg-amber-500 text-amber-300 hover:text-slate-950 border border-amber-500/30 text-xs font-black flex items-center gap-1.5 transition-all cursor-pointer"
              >
                <Crown className="w-3.5 h-3.5" />
                <span>Верификация</span>
              </button>
              <button
                onClick={onClose}
                className="p-1.5 rounded-xl bg-slate-800 text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto space-y-3 custom-scrollbar pr-1">
            {loading ? (
              <div className="py-12 text-center text-xs text-slate-500">
                Шағымдар жүктелуде...
              </div>
            ) : reports.length === 0 ? (
              <div className="py-12 text-center space-y-2">
                <CheckCircle className="w-12 h-12 text-emerald-400 mx-auto" />
                <h3 className="font-bold text-white text-sm">Шағымдар жоқ!</h3>
                <p className="text-xs text-slate-400">
                  Барлық жарияланымдар таза және тексерілген.
                </p>
              </div>
            ) : (
              reports.map((rep) => (
                <div
                  key={rep.id}
                  className="p-4 rounded-2xl bg-slate-800/60 border border-slate-700/80 space-y-2.5 text-xs"
                >
                  <div className="flex items-center justify-between">
                    <span className="px-2 py-0.5 rounded-md bg-rose-500/20 text-rose-300 font-bold border border-rose-500/30">
                      {rep.reason}
                    </span>
                    <span className="text-slate-500 font-mono text-[10px]">
                      {new Date(rep.createdAt).toLocaleDateString()}
                    </span>
                  </div>

                  <p className="text-slate-200 font-semibold line-clamp-2">
                    «{rep.postQuestionSnippet}»
                  </p>

                  {rep.description && (
                    <p className="text-slate-400 text-[11px] italic bg-slate-900/60 p-2 rounded-xl border border-slate-800">
                      Шағымданушы пікірі: "{rep.description}"
                    </p>
                  )}

                  <div className="flex items-center justify-between pt-2 border-t border-slate-750">
                    <span className="text-[11px] text-slate-400">
                      Жіберген: <strong className="text-white">{rep.reportedByUserName}</strong>
                    </span>

                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => handleDismiss(rep.id)}
                        className="px-2.5 py-1 rounded-lg bg-slate-750 text-slate-300 hover:text-white text-[11px] font-semibold transition-colors"
                      >
                        Елемеу
                      </button>
                      <button
                        onClick={() => handleHide(rep)}
                        className="px-2.5 py-1 rounded-lg bg-amber-500/20 text-amber-300 hover:bg-amber-500 hover:text-slate-950 text-[11px] font-bold transition-colors flex items-center gap-1"
                      >
                        <EyeOff className="w-3 h-3" />
                        <span>Жасыру</span>
                      </button>
                      <button
                        onClick={() => handleDelete(rep)}
                        className="px-2.5 py-1 rounded-lg bg-rose-500/20 text-rose-300 hover:bg-rose-500 hover:text-white text-[11px] font-bold transition-colors flex items-center gap-1"
                      >
                        <Trash2 className="w-3 h-3" />
                        <span>Жою</span>
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {isVerificationModalOpen && (
        <AdminVerificationModal
          isOpen={isVerificationModalOpen}
          onClose={() => setIsVerificationModalOpen(false)}
        />
      )}
    </>
  );
};
