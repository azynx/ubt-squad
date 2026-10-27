import React, { useState } from 'react';
import { Lightbulb, RotateCcw, Sparkles } from 'lucide-react';
import { MultipleChoiceBlockData } from './types';
import { LETTERS, QzOption, type OptionState } from '../../design/quiz/QuizKit';

interface MultipleChoiceBlockProps {
  block: MultipleChoiceBlockData;
  onAnswer?: (isCorrect: boolean, optionId: string, attempts: number) => void;
  showImmediateFeedback?: boolean;
}

export const MultipleChoiceBlock: React.FC<MultipleChoiceBlockProps> = ({
  block,
  onAnswer,
  showImmediateFeedback = true,
}) => {
  const [selectedOptionId, setSelectedOptionId] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [attempts, setAttempts] = useState(0);

  const selectedOption = block.options.find((opt) => opt.id === selectedOptionId);
  const isCorrect = selectedOption?.isCorrect ?? false;
  const reveal = submitted && showImmediateFeedback;
  const headingId = `mc-${block.id ?? 'q'}`;

  const handleSubmit = () => {
    if (!selectedOptionId) return;
    const nextAttempts = attempts + 1;
    setAttempts(nextAttempts);
    setSubmitted(true);
    onAnswer?.(isCorrect, selectedOptionId, nextAttempts);
  };

  const handleRetry = () => {
    setSubmitted(false);
    setSelectedOptionId(null);
  };

  const stateOf = (option: (typeof block.options)[number]): OptionState => {
    const isSelected = selectedOptionId === option.id;
    if (reveal) {
      if (option.isCorrect) return 'right';
      if (isSelected) return 'wrong';
      return 'dim';
    }
    return isSelected ? 'selected' : 'idle';
  };

  return (
    <div className="qz qz-block">
      <div className="qz-block-head">
        <span className="b-kicker">Сынақ · бір дұрыс жауап</span>
        {block.points && (
          <span className="qz-pill">
            <Sparkles aria-hidden="true" /> +{block.points} балл
          </span>
        )}
      </div>

      <p className="qz-question" id={headingId}>
        {block.question}
      </p>

      <div className="qz-options" role="radiogroup" aria-labelledby={headingId}>
        {block.options.map((option, i) => (
          <QzOption
            key={option.id}
            letter={LETTERS[i] ?? option.id.toUpperCase()}
            text={option.text}
            state={stateOf(option)}
            fresh={reveal}
            disabled={submitted && isCorrect}
            onSelect={() => {
              if (!submitted || !isCorrect) {
                setSelectedOptionId(option.id);
                if (submitted) setSubmitted(false);
              }
            }}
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
          <button type="button" className="b-btn b-btn--ghost b-btn--sm" onClick={handleRetry}>
            <RotateCcw size={16} aria-hidden="true" /> Қайта таңдау
          </button>
        )}
        {!submitted && (
          <button type="button" className="b-btn b-btn--sm" disabled={!selectedOptionId} onClick={handleSubmit}>
            Тексеру
          </button>
        )}
      </div>

      {showHint && (
        <p className="qz-note">
          <Lightbulb aria-hidden="true" />
          <span>{block.hint}</span>
        </p>
      )}

      {reveal && selectedOption && (
        <div className="qz-feedback" data-tone={isCorrect ? 'right' : 'wrong'} aria-live="polite">
          <div className="qz-feedback-head">
            <span className="qz-stamp" data-tone={isCorrect ? 'right' : 'wrong'} data-fresh>
              {isCorrect ? 'Дұрыс!' : 'Қате'}
            </span>
            <p>{isCorrect ? 'Дағды бекітілді.' : 'Түсіндірмені оқып, қайта таңдап көр.'}</p>
          </div>
          {selectedOption.explanation && (
            <div className="qz-explain">
              <p>{selectedOption.explanation}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
