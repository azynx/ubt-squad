import React, { useState } from 'react';
import { Lightbulb, RotateCcw } from 'lucide-react';
import { MultipleSelectBlockData } from './types';
import { LETTERS, QzOption, type OptionState } from '../../design/quiz/QuizKit';

interface MultipleSelectBlockProps {
  block: MultipleSelectBlockData;
  onAnswer?: (isCorrect: boolean, selectedIds: string[], attempts: number) => void;
}

export const MultipleSelectBlock: React.FC<MultipleSelectBlockProps> = ({ block, onAnswer }) => {
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [submitted, setSubmitted] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [attempts, setAttempts] = useState(0);

  const correctIds = block.options.filter((o) => o.isCorrect).map((o) => o.id);
  const isCorrect = correctIds.length === selectedIds.length && correctIds.every((id) => selectedIds.includes(id));
  const headingId = `ms-${block.id ?? 'q'}`;

  const toggleOption = (id: string) => {
    if (submitted && isCorrect) return;
    if (submitted) setSubmitted(false);
    if (selectedIds.includes(id)) {
      setSelectedIds(selectedIds.filter((item) => item !== id));
    } else {
      if (block.maxSelections && selectedIds.length >= block.maxSelections) return;
      setSelectedIds([...selectedIds, id]);
    }
  };

  const handleSubmit = () => {
    if (selectedIds.length === 0) return;
    const nextAttempts = attempts + 1;
    setAttempts(nextAttempts);
    setSubmitted(true);
    onAnswer?.(isCorrect, selectedIds, nextAttempts);
  };

  const stateOf = (option: (typeof block.options)[number]): OptionState => {
    const isSelected = selectedIds.includes(option.id);
    if (submitted) {
      if (option.isCorrect && isSelected) return 'right';
      if (!option.isCorrect && isSelected) return 'wrong';
      if (option.isCorrect) return 'missed';
      return 'dim';
    }
    return isSelected ? 'selected' : 'idle';
  };

  return (
    <div className="qz qz-block">
      <div className="qz-block-head">
        <span className="b-kicker">Сынақ · бірнеше дұрыс жауап</span>
        <span className="qz-pill">
          {block.minSelections ? `Кемінде ${block.minSelections}` : 'Бірнешеуін таңда'}
        </span>
      </div>

      <p className="qz-question" id={headingId}>
        {block.question}
      </p>
      {block.instruction && <p style={{ margin: 0, color: 'var(--b-text-3)', fontSize: 14 }}>{block.instruction}</p>}

      <div className="qz-options" role="group" aria-labelledby={headingId}>
        {block.options.map((option, i) => (
          <QzOption
            key={option.id}
            role="checkbox"
            letter={LETTERS[i] ?? option.id.toUpperCase()}
            text={option.text}
            state={stateOf(option)}
            fresh={submitted}
            disabled={submitted && isCorrect}
            onSelect={() => toggleOption(option.id)}
          />
        ))}
      </div>

      <div className="qz-actions">
        <div className="qz-tools">
          {block.hint && !showHint && !isCorrect && (
            <button type="button" className="qz-tool" onClick={() => setShowHint(true)}>
              <Lightbulb aria-hidden="true" /> Кеңес
            </button>
          )}
        </div>
        {submitted && !isCorrect && (
          <button
            type="button"
            className="b-btn b-btn--ghost b-btn--sm"
            onClick={() => {
              setSubmitted(false);
              setSelectedIds([]);
            }}
          >
            <RotateCcw size={16} aria-hidden="true" /> Қайталау
          </button>
        )}
        {!submitted && (
          <button type="button" className="b-btn b-btn--sm" disabled={selectedIds.length === 0} onClick={handleSubmit}>
            Жауапты бекіту
          </button>
        )}
      </div>

      {showHint && (
        <p className="qz-note">
          <Lightbulb aria-hidden="true" />
          <span>{block.hint}</span>
        </p>
      )}

      {submitted && (
        <div className="qz-feedback" data-tone={isCorrect ? 'right' : 'wrong'} aria-live="polite">
          <div className="qz-feedback-head">
            <span className="qz-stamp" data-tone={isCorrect ? 'right' : 'wrong'} data-fresh>
              {isCorrect ? 'Дәл таптың!' : 'Толық емес'}
            </span>
            <p>
              {isCorrect
                ? 'Барлық дұрыс жауап табылды.'
                : 'Артық таңдау бар немесе бір жауап жетпейді. Үзік жиекті нұсқа — сен таңдамаған дұрыс жауап.'}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
