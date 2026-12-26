import React, { useEffect, useState } from 'react';
import { boxSize } from '../bank';
import { useSatText } from '../i18n';
import type { Choice, Question } from '../types';
import { FigureView } from './FigureView';
import { Rich } from './RichText';

/** The passage, pair of texts, notes or figure: the left page on a wide screen. */
export function Stimulus({ question }: { question: Question }) {
  const { t } = useSatText();
  if (!question.passage && !question.figure && !question.notes) return null;
  return (
    <div className="st-stimulus" lang="en">
      {question.figure && <FigureView figure={question.figure} />}
      {question.notes && (
        <>
          <p className="st-text-label">{t('notes')}</p>
          <ul className="st-notes">{question.notes.map((note) => <li key={note}>{note}</li>)}</ul>
        </>
      )}
      {question.passage && (
        <>
          {question.passage2 && <p className="st-text-label">{t('text1')}</p>}
          <p className="st-passage"><Rich text={question.passage} /></p>
        </>
      )}
      {question.passage2 && (
        <>
          <p className="st-text-label">{t('text2')}</p>
          <p className="st-passage"><Rich text={question.passage2} /></p>
        </>
      )}
    </div>
  );
}

export const hasStimulus = (question: Question) => !!(question.passage || question.figure || question.notes);

interface AnswerProps {
  question: Question;
  value: string;
  onChange: (value: string) => void;
  /** Set once the answer is revealed. */
  verdict?: { ok: boolean };
  crossed: string[];
  onCross: (id: Choice) => void;
}

export function AnswerArea({ question, value, onChange, verdict, crossed, onCross }: AnswerProps) {
  const { t } = useSatText();

  if (!question.options) {
    const type = (raw: string) => {
      const clean = raw.replace('−', '-').replace(',', '.').replace(/[^\d./-]/g, '');
      if (clean.length <= boxSize(clean)) onChange(clean);
    };
    return (
      <div className="st-typed">
        <label>
          <span>{t('typeAnswer')}</span>
          <input
            value={value}
            onChange={(event) => type(event.target.value)}
            disabled={!!verdict}
            autoComplete="off"
            spellCheck={false}
            data-state={verdict ? (verdict.ok ? 'right' : 'wrong') : undefined}
          />
        </label>
        <small>{t('typeHint')}</small>
      </div>
    );
  }

  return (
    <div className="st-options" role="radiogroup" aria-label={question.id}>
      {question.options.map((option) => {
        const picked = value === option.id;
        const out = !verdict && crossed.includes(option.id);
        const state = verdict ? (option.id === question.answer ? 'right' : picked ? 'wrong' : 'dim') : picked ? 'picked' : out ? 'out' : 'idle';
        return (
          <div className="st-option" data-state={state} key={option.id}>
            <button
              type="button"
              role="radio"
              aria-checked={picked}
              className="st-option-pick"
              disabled={!!verdict}
              onClick={() => {
                if (out) onCross(option.id);
                onChange(option.id);
              }}
            >
              <span className="st-bubble" aria-hidden="true">{option.id}</span>
              <span className="st-option-text" lang="en"><Rich text={option.text} /></span>
            </button>
            {!verdict && (
              <button
                type="button"
                className="st-option-cross"
                aria-pressed={out}
                aria-label={`${t('crossOut')} ${option.id}`}
                onClick={() => onCross(option.id)}
              >
                <s>{option.id}</s>
              </button>
            )}
          </div>
        );
      })}
    </div>
  );
}

/** Crossed-out choices for one question; they reset when the question changes. */
export function useCrossOut(questionId: string) {
  const [crossed, setCrossed] = useState<string[]>([]);
  useEffect(() => setCrossed([]), [questionId]);
  const toggle = (id: Choice) => setCrossed((list) => (list.includes(id) ? list.filter((item) => item !== id) : [...list, id]));
  return [crossed, toggle] as const;
}
