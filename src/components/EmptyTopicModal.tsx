import React from 'react';
import { X, Plus } from 'lucide-react';
import { useApp } from '../context/AppContext';

interface EmptyTopicModalProps {
  isOpen: boolean;
  onClose: () => void;
  topicName: string;
  topicId?: string;
  subjectId?: 'history' | 'math_literacy';
  onAddQuestions?: () => void;
}

export const EmptyTopicModal: React.FC<EmptyTopicModalProps> = ({
  isOpen,
  onClose,
  topicName,
  onAddQuestions
}) => {
  const { currentUser } = useApp();
  const isAdmin = currentUser?.email === 'dalelhanali517@gmail.com';

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 max-w-md w-full text-center space-y-4 shadow-2xl relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-xl bg-slate-800 text-slate-400 hover:text-white transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="w-16 h-16 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-400 mx-auto flex items-center justify-center text-3xl">
          📭
        </div>

        <div>
          <h2 className="text-xl font-bold text-white">
            Бұл тақырып бойынша сұрақтар әлі дайын емес.
          </h2>
          <p className="text-xs text-amber-400/90 font-semibold mt-1">
            «{topicName}»
          </p>
        </div>

        <p className="text-xs sm:text-sm text-slate-300">
          Жаңа сұрақтар қосылғаннан кейін жаттығуды бастай аласыз.
        </p>

        <div className="pt-2 flex flex-col gap-2">
          {isAdmin && (
            <button
              onClick={() => {
                onClose();
                if (onAddQuestions) {
                  onAddQuestions();
                } else if ((window as any).__openAdminQuestionManager) {
                  (window as any).__openAdminQuestionManager();
                }
              }}
              className="w-full py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs sm:text-sm shadow-lg shadow-amber-500/20 transition-all cursor-pointer flex items-center justify-center gap-2"
            >
              <Plus className="w-4 h-4" />
              <span>[ Сұрақтар қосу ]</span>
            </button>
          )}
          <button
            onClick={onClose}
            className="w-full py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs sm:text-sm transition-all cursor-pointer"
          >
            Артқа қайту
          </button>
        </div>
      </div>
    </div>
  );
};
