import React, { useState } from 'react';
import { X, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { reportFlowPost } from '../../services/flowService';
import { useApp } from '../../context/AppContext';

interface FlowReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  postId: string;
  authorId: string;
  questionSnippet: string;
}

export const FlowReportModal: React.FC<FlowReportModalProps> = ({
  isOpen,
  onClose,
  postId,
  authorId,
  questionSnippet
}) => {
  const { currentUser } = useApp();
  const [reason, setReason] = useState<'Қате ақпарат' | 'Спам' | 'Орынсыз контент' | 'Басқа'>('Қате ақпарат');
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      await reportFlowPost({
        postId,
        postQuestionSnippet: questionSnippet.slice(0, 150),
        authorId,
        reportedByUserId: currentUser.id,
        reportedByUserName: currentUser.name,
        reason,
        description: description.trim() || undefined
      });
      setSubmitted(true);
      setTimeout(() => {
        onClose();
        setSubmitted(false);
      }, 1500);
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-2xl space-y-4 animate-in zoom-in-95 duration-200"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-rose-400 font-bold text-sm">
            <AlertTriangle className="w-4 h-4" />
            <span>Шағымдану</span>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg bg-slate-800 text-slate-400 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {submitted ? (
          <div className="py-8 text-center space-y-2">
            <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto" />
            <h4 className="font-bold text-white text-base">Шағымыңыз қабылданды!</h4>
            <p className="text-xs text-slate-400">
              Модераторлар бұл жарияланымды жақын арада тексереді.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <p className="text-xs text-slate-300">
              «{questionSnippet.slice(0, 80)}...» жарияланымы бойынша себепті таңдаңыз:
            </p>

            <div className="space-y-2">
              {(['Қате ақпарат', 'Спам', 'Орынсыз контент', 'Басқа'] as const).map((r) => (
                <label
                  key={r}
                  className={`flex items-center justify-between p-3 rounded-xl border text-xs font-semibold cursor-pointer transition-colors ${
                    reason === r
                      ? 'bg-amber-500/10 border-amber-500/40 text-amber-400'
                      : 'bg-slate-800/60 border-slate-750 text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  <span>{r}</span>
                  <input
                    type="radio"
                    name="reportReason"
                    value={r}
                    checked={reason === r}
                    onChange={() => setReason(r)}
                    className="accent-amber-500"
                  />
                </label>
              ))}
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-400 mb-1">
                Қосымша мәлімет (міндетті емес)
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Мәселені толығырақ түсіндіріңіз..."
                rows={2}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-500 resize-none"
              />
            </div>

            <div className="flex gap-2 pt-1">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-750 text-slate-300 font-bold text-xs transition-colors"
              >
                Бас тарту
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="flex-1 py-2.5 rounded-xl bg-rose-500 hover:bg-rose-400 text-slate-950 font-bold text-xs transition-colors shadow-lg shadow-rose-500/20"
              >
                {submitting ? 'Жіберілуде...' : 'Шағым түсіру'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
