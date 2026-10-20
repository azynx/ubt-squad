import React, { useState } from 'react';
import { HelpCircle, Check, MessageSquare } from 'lucide-react';
import { ReflectionBlockData } from './types';

export const ReflectionBlock: React.FC<{ block: ReflectionBlockData }> = ({ block }) => {
  const [checkedQuestions, setCheckedQuestions] = useState<number[]>([]);
  const [userReflection, setUserReflection] = useState('');
  const [isSaved, setIsSaved] = useState(false);

  const toggleCheck = (idx: number) => {
    if (checkedQuestions.includes(idx)) {
      setCheckedQuestions(checkedQuestions.filter((i) => i !== idx));
    } else {
      setCheckedQuestions([...checkedQuestions, idx]);
    }
  };

  return (
    <div className="kw-glass-card p-6 space-y-4">
      <div className="flex items-center gap-2.5 border-b border-slate-700/60 pb-3">
        <div className="w-8 h-8 rounded-lg bg-sky-500/10 border border-sky-500/30 flex items-center justify-center text-sky-400">
          <MessageSquare className="w-4 h-4" />
        </div>
        <h3 className="text-lg font-bold text-slate-100">{block.title}</h3>
      </div>

      <p className="text-sm text-slate-200 leading-relaxed">{block.prompt}</p>

      {/* Self-check checklist */}
      {block.selfCheckQuestions && block.selfCheckQuestions.length > 0 && (
        <div className="space-y-2 pt-2">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">
            Өзін-өзі тексеру сұрақтары:
          </span>
          <div className="space-y-1.5">
            {block.selfCheckQuestions.map((q, idx) => {
              const checked = checkedQuestions.includes(idx);
              return (
                <button
                  key={idx}
                  onClick={() => toggleCheck(idx)}
                  className={`w-full text-left p-3 rounded-xl border text-xs sm:text-sm transition-all flex items-center gap-3 cursor-pointer ${
                    checked
                      ? 'bg-sky-950/30 border-sky-500/40 text-sky-200'
                      : 'bg-slate-900/60 border-slate-800 text-slate-300 hover:border-slate-700'
                  }`}
                >
                  <div
                    className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 ${
                      checked
                        ? 'bg-sky-500 border-sky-400 text-slate-950'
                        : 'border-slate-600'
                    }`}
                  >
                    {checked && <Check className="w-3 h-3 stroke-[3]" />}
                  </div>
                  <span>{q}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Optional short free reflection note */}
      <div className="space-y-1.5 pt-2">
        <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">
          Өзіндік түсінік немесе сұрақ жазып қалдыру:
        </label>
        <textarea
          rows={3}
          value={userReflection}
          onChange={(e) => {
            setUserReflection(e.target.value);
            setIsSaved(false);
          }}
          placeholder="Мен бүгінгі сабақтан нені жаңадан ұқтым..."
          className="w-full p-3 rounded-xl bg-slate-900 border border-slate-800 text-sm text-slate-200 focus:outline-none focus:border-sky-500 resize-none"
        />
        <div className="flex items-center justify-between text-xs">
          <span className="text-slate-400 italic">{block.encouragement}</span>
          <button
            onClick={() => setIsSaved(true)}
            disabled={!userReflection.trim() || isSaved}
            className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-slate-200 font-semibold cursor-pointer"
          >
            {isSaved ? '✓ Сақталды' : 'Сақтау'}
          </button>
        </div>
      </div>
    </div>
  );
};
