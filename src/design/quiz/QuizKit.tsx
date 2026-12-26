import React, { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { Check, ChevronDown, X } from 'lucide-react';
import './quiz.css';

/**
 * Full-screen quiz layers render at the document root: page wrappers create
 * stacking contexts that would otherwise keep the shell's tab bar on top.
 */
export function QzPortal({ children }: { children: React.ReactNode }) {
  if (typeof document === 'undefined') return <>{children}</>;
  return createPortal(children, document.body);
}

/*
 * Shared pieces of the ҰБТ АРЕНА quiz layer (see quiz.css). Presentation and
 * keyboard handling only: scoring, saving and XP stay with the callers.
 */

export const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'] as const;

export type OptionState = 'idle' | 'selected' | 'right' | 'wrong' | 'missed' | 'dim' | 'hidden';
export type DotState = 'todo' | 'current' | 'answered' | 'right' | 'wrong' | 'skipped';

interface LooseQuestion {
  question?: string;
  questionText?: string;
  correctAnswerId?: string;
  correctAnswer?: string;
}

/** Legacy questions carry `question`/`correctAnswerId`, canonical ones `questionText`/`correctAnswer`. */
export const questionText = (q: LooseQuestion) => q.question ?? q.questionText ?? '';
export const correctId = (q: LooseQuestion) => q.correctAnswerId ?? q.correctAnswer ?? '';
export const sameId = (a?: string | null, b?: string | null) =>
  !!a && !!b && a.trim().toUpperCase() === b.trim().toUpperCase();

export function formatClock(totalSeconds: number) {
  const s = Math.max(0, Math.floor(totalSeconds));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  const mm = String(m).padStart(h > 0 ? 2 : 1, '0');
  return `${h > 0 ? `${h}:` : ''}${mm}:${String(sec).padStart(2, '0')}`;
}

export const DIFFICULTY: Record<string, { label: string; tone: string }> = {
  easy: { label: 'Оңай', tone: 'easy' },
  medium: { label: 'Орташа', tone: 'medium' },
  hard: { label: 'Қиын', tone: 'hard' },
  boss: { label: 'BOSS', tone: 'boss' },
};

/** One answer plate. `letter` is the visible key; `id` is what gets recorded. */
export function QzOption({
  letter,
  text,
  state = 'idle',
  fresh,
  disabled,
  onSelect,
  role = 'radio',
  id,
}: {
  id?: string;
  letter: string;
  text: React.ReactNode;
  state?: OptionState;
  fresh?: boolean;
  disabled?: boolean;
  onSelect?: () => void;
  role?: 'radio' | 'checkbox';
}) {
  const checked = state === 'selected' || state === 'right' || state === 'wrong';
  return (
    <button
      type="button"
      id={id}
      className="qz-option"
      data-key={letter}
      data-state={state}
      data-fresh={fresh || undefined}
      role={role}
      aria-checked={checked}
      disabled={disabled}
      onClick={onSelect}
    >
      <span className="qz-key" aria-hidden="true">
        {letter}
      </span>
      <span className="qz-option-text">{text}</span>
      <span className="qz-option-mark" aria-hidden="true">
        {state === 'right' || state === 'missed' ? <Check /> : state === 'wrong' ? <X /> : null}
      </span>
      {state === 'right' && <span className="qz-visually-hidden">Дұрыс жауап</span>}
      {state === 'missed' && <span className="qz-visually-hidden">Дұрыс жауап, таңдалмаған</span>}
      {state === 'wrong' && <span className="qz-visually-hidden">Сенің жауабың, қате</span>}
    </button>
  );
}

/** Answer-sheet bubbles: one per question. */
export function QzTrack({
  states,
  onJump,
  label = 'Сұрақтар',
}: {
  states: DotState[];
  onJump?: (index: number) => void;
  label?: string;
}) {
  const listRef = useRef<HTMLOListElement>(null);
  const current = states.indexOf('current');
  useEffect(() => {
    const el = listRef.current?.children[current] as HTMLElement | undefined;
    el?.scrollIntoView?.({ block: 'nearest', inline: 'center' });
  }, [current]);
  const word: Record<DotState, string> = {
    todo: 'әлі жоқ',
    current: 'қазір',
    answered: 'жауап бар',
    right: 'дұрыс',
    wrong: 'қате',
    skipped: 'өткізілді',
  };
  return (
    <ol className="qz-track" ref={listRef} aria-label={label}>
      {states.map((state, i) => (
        <li key={i}>
          {onJump ? (
            <button
              type="button"
              className="qz-dot"
              data-state={state}
              aria-current={state === 'current' ? 'step' : undefined}
              aria-label={`${i + 1}-сұрақ: ${word[state]}`}
              onClick={() => onJump(i)}
            >
              {i + 1}
            </button>
          ) : (
            <span
              className="qz-dot"
              data-state={state}
              aria-current={state === 'current' ? 'step' : undefined}
              title={`${i + 1}: ${word[state]}`}
            >
              <span aria-hidden="true">{i + 1}</span>
              <span className="qz-visually-hidden">
                {i + 1}-сұрақ: {word[state]}
              </span>
            </span>
          )}
        </li>
      ))}
    </ol>
  );
}

/** Cream question plate with the "?" tab. */
export function QzPlate({
  tab = '?',
  meta,
  children,
  shadow,
  className = '',
}: {
  tab?: React.ReactNode;
  meta?: React.ReactNode;
  children: React.ReactNode;
  shadow?: string;
  className?: string;
}) {
  return (
    <section
      className={`qz-plate ${className}`}
      style={shadow ? ({ ['--qz-plate-shadow' as string]: shadow } as React.CSSProperties) : undefined}
    >
      <span className="qz-plate-tab" aria-hidden="true">
        {tab}
      </span>
      {meta && <div className="qz-plate-meta">{meta}</div>}
      {children}
    </section>
  );
}

export function QzRing({ value, label, color }: { value: number; label: string; color?: string }) {
  const v = Math.max(0, Math.min(100, Math.round(value)));
  return (
    <div
      className="qz-ring"
      role="img"
      aria-label={`${label}: ${v}%`}
      style={{ ['--qz-ring' as string]: v, ...(color ? { ['--qz-ring-color' as string]: color } : null) } as React.CSSProperties}
    >
      <div>
        <strong>{v}%</strong>
        <small>{label}</small>
      </div>
    </div>
  );
}

/** One expandable row in a "review your answers" list. */
export function QzReviewItem({
  index,
  tone,
  question,
  yourAnswer,
  rightAnswer,
  explanation,
  extra,
}: {
  index: number;
  tone: 'right' | 'wrong' | 'empty';
  question: string;
  yourAnswer?: string;
  rightAnswer?: string;
  explanation?: string;
  extra?: React.ReactNode;
}) {
  return (
    <li>
      <details data-tone={tone}>
        <summary>
          <span className="qz-dot" data-state={tone === 'right' ? 'right' : tone === 'wrong' ? 'wrong' : 'todo'}>
            {index}
          </span>
          <span>{question}</span>
          <ChevronDown aria-hidden="true" />
        </summary>
        <div className="qz-review-body">
          <p>{question}</p>
          <div className="qz-answers">
            {tone !== 'right' && (
              <div className="qz-answer" data-tone="wrong">
                <b>Сенің жауабың</b>
                {yourAnswer || 'Жауап берілмеді'}
              </div>
            )}
            <div className="qz-answer" data-tone="right">
              <b>Дұрыс жауап</b>
              {rightAnswer || '—'}
            </div>
          </div>
          {explanation && (
            <div className="qz-explain">
              <p>{explanation}</p>
            </div>
          )}
          {extra}
        </div>
      </details>
    </li>
  );
}

const isTyping = (target: EventTarget | null) => {
  const el = target as HTMLElement | null;
  if (!el) return false;
  const tag = el.tagName;
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || el.isContentEditable;
};

/**
 * Keyboard play: 1–6 or A–F (physical keys, so it works on the Kazakh and
 * Russian layouts too) pick an option, Enter runs the primary action.
 */
export function useQuizHotkeys(
  enabled: boolean,
  handlers: {
    onPick?: (index: number) => void;
    onEnter?: () => void;
    onPrev?: () => void;
    onNext?: () => void;
    onKey?: (code: string) => boolean | void;
  },
) {
  const ref = useRef(handlers);
  ref.current = handlers;
  useEffect(() => {
    if (!enabled) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.altKey || e.ctrlKey || e.metaKey || isTyping(e.target)) return;
      const h = ref.current;
      if (h.onKey && h.onKey(e.code)) {
        e.preventDefault();
        return;
      }
      const digit = /^(Digit|Numpad)([1-6])$/.exec(e.code);
      const letter = /^Key([A-F])$/.exec(e.code);
      if (h.onPick && (digit || letter)) {
        e.preventDefault();
        h.onPick(digit ? Number(digit[2]) - 1 : letter![1].charCodeAt(0) - 65);
        return;
      }
      if (e.code === 'Enter' || e.code === 'NumpadEnter') {
        // Let buttons and links handle their own Enter, except answer plates:
        // after picking one, Enter should check the answer, not re-pick it.
        const el = e.target as HTMLElement | null;
        const onPlate = !!el?.classList?.contains('qz-option');
        if (!onPlate && el && (el.tagName === 'BUTTON' || el.tagName === 'A' || el.tagName === 'SUMMARY')) return;
        if (h.onEnter) {
          e.preventDefault();
          h.onEnter();
        }
        return;
      }
      if (e.code === 'ArrowLeft' && h.onPrev) {
        e.preventDefault();
        h.onPrev();
      } else if (e.code === 'ArrowRight' && h.onNext) {
        e.preventDefault();
        h.onNext();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [enabled]);
}

/** Lock page scroll while a full-screen quiz is open. */
export function useScrollLock(active = true) {
  useEffect(() => {
    if (!active) return;
    const { overflow } = document.body.style;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = overflow;
    };
  }, [active]);
}

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
