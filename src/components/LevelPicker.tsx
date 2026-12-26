import React from 'react';
import type { QuestionLevel } from '../services/questionRepository';

const LEVELS: { id: QuestionLevel; label: string }[] = [
  { id: 'mixed', label: 'Аралас' },
  { id: 'easy', label: 'A · Жеңіл' },
  { id: 'medium', label: 'B · Орта' },
  { id: 'hard', label: 'C · Қиын' },
];

/** Picks which questions a test takes: one level, or all of them mixed. */
export function LevelPicker({ level, onChange }: { level: QuestionLevel; onChange: (level: QuestionLevel) => void }) {
  return (
    <div className="flex flex-wrap gap-2 w-full" role="radiogroup" aria-label="Сұрақ деңгейі">
      {LEVELS.map((l) => (
        <button
          key={l.id}
          type="button"
          role="radio"
          aria-checked={level === l.id}
          onClick={() => onChange(l.id)}
          className={`min-h-11 px-3 rounded-xl border text-sm font-bold transition-colors ${
            level === l.id ? 'bg-amber-500 border-amber-500 text-slate-950' : 'bg-slate-800 border-slate-700 text-slate-200'
          }`}
        >
          {l.label}
        </button>
      ))}
    </div>
  );
}
