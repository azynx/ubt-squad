// Small shared pieces of the IELTS course UI.
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, Check, Lock, X } from 'lucide-react';
import { isAccepted } from './data/build';
import { useIeltsLang, type Translate } from './i18n';
import type { Exercise, Text } from './types';
import { memeReaction } from '../memes/memeBus';

/** {curly} marks an English phrase. */
function inline(text: string) {
  return text.split(/\{([^}]+)\}/g).map((part, index) =>
    index % 2 ? <span className="il-en" key={index}>{part}</span> : <React.Fragment key={index}>{part}</React.Fragment>,
  );
}

/** Course text: paragraphs split by \n, lines starting with "• " become a list. */
export function Rich({ text }: { text: string }) {
  const blocks: React.ReactNode[] = [];
  let bullets: string[] = [];
  const flush = () => {
    if (!bullets.length) return;
    const items = bullets;
    blocks.push(<ul key={`list-${blocks.length}`}>{items.map((item, index) => <li key={index}>{inline(item)}</li>)}</ul>);
    bullets = [];
  };
  for (const line of text.split('\n')) {
    if (line.startsWith('• ')) bullets.push(line.slice(2));
    else {
      flush();
      blocks.push(<p key={`p-${blocks.length}`}>{inline(line)}</p>);
    }
  }
  flush();
  return <div className="il-rich">{blocks}</div>;
}

export function LangToggle() {
  const { lang, setLang } = useIeltsLang();
  return (
    <div className="il-lang" role="group" aria-label="Тіл / Язык">
      <button type="button" lang="kk" aria-pressed={lang === 'kk'} onClick={() => setLang('kk')}>ҚАЗ</button>
      <button type="button" lang="ru" aria-pressed={lang === 'ru'} onClick={() => setLang('ru')}>РУС</button>
    </div>
  );
}

export function TopBar({ onBack, label, children }: { onBack: () => void; label: string; children?: React.ReactNode }) {
  return (
    <div className="il-top">
      <button type="button" className="il-back" onClick={onBack}>
        <ArrowLeft size={18} aria-hidden="true" /> {label}
      </button>
      <div className="il-row">
        {children}
        <LangToggle />
      </div>
    </div>
  );
}

export function LockChip({ t }: { t: Translate }) {
  return (
    <span className="il-chip">
      <Lock aria-hidden="true" /> {t(['Полный курс', 'Толық курс'])}
    </span>
  );
}

export function FreeChip({ t }: { t: Translate }) {
  return <span className="il-chip il-chip--ok">{t(['Бесплатно', 'Тегін'])}</span>;
}

export const formatClock = (seconds: number) => {
  const safe = Math.max(0, Math.floor(seconds));
  return `${Math.floor(safe / 60)}:${String(safe % 60).padStart(2, '0')}`;
};

/** Seconds since `running` became true; keeps its value while paused. */
export function useElapsed(running: boolean) {
  const [seconds, setSeconds] = useState(0);
  const latest = useRef(0);
  latest.current = seconds;
  useEffect(() => {
    if (!running) return;
    const base = Date.now() - latest.current * 1000;
    const id = window.setInterval(() => setSeconds(Math.floor((Date.now() - base) / 1000)), 500);
    return () => window.clearInterval(id);
  }, [running]);
  return seconds;
}

/** A short message that disappears by itself. */
export function useToast() {
  const [message, setMessage] = useState<string | null>(null);
  useEffect(() => {
    if (!message) return;
    const id = window.setTimeout(() => setMessage(null), 3200);
    return () => window.clearTimeout(id);
  }, [message]);
  const node = message ? <div className="il-toast" role="status">{message}</div> : null;
  return [node, setMessage] as const;
}

// ---------------- Exercises ----------------

const KEYS = ['A', 'B', 'C', 'D', 'E'];

export function ChoiceOptions({
  options, picked, answer, revealed, onPick, t, hotkeys = false,
}: {
  options: Text[];
  picked: number | null;
  /** Index of the right option; shown only when `revealed`. */
  answer?: number;
  revealed: boolean;
  onPick: (index: number) => void;
  t: Translate;
  hotkeys?: boolean;
}) {
  useEffect(() => {
    if (!hotkeys || revealed) return;
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target && /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName)) return;
      const index = Number(event.key) - 1;
      if (Number.isInteger(index) && index >= 0 && index < options.length) onPick(index);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [hotkeys, revealed, options.length, onPick]);

  return (
    <div className="il-opts">
      {options.map((option, index) => {
        let state: string | undefined;
        if (revealed) {
          if (index === answer) state = 'right';
          else if (index === picked) state = 'wrong';
          else state = 'dim';
        } else if (index === picked) state = 'picked';
        return (
          <button key={index} type="button" className="il-opt" data-state={state} disabled={revealed} onClick={() => onPick(index)}>
            <span className="il-opt-key" aria-hidden="true">
              {revealed && index === answer ? <Check size={15} /> : revealed && index === picked ? <X size={15} /> : KEYS[index]}
            </span>
            <span lang={typeof option === 'string' ? 'en' : undefined}>{t(option)}</span>
          </button>
        );
      })}
    </div>
  );
}

/** Stable shuffle: the same task always starts in the same (wrong) order. */
function shuffledOrder(parts: string[]) {
  const order = parts.map((_, index) => index);
  let seed = parts.join('|').length * 7 + 13;
  for (let i = order.length - 1; i > 0; i--) {
    seed = (seed * 9301 + 49297) % 233280;
    const j = Math.floor((seed / 233280) * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  if (order.every((value, index) => value === index)) order.push(order.shift()!);
  return order;
}

/**
 * One lesson exercise. Reports the first answer through `onResult` and then
 * shows the explanation; the parent decides when to move on.
 */
export function ExerciseView({ exercise, onResult }: { exercise: Exercise; onResult: (correct: boolean) => void }) {
  const { t } = useIeltsLang();
  const [picked, setPicked] = useState<number | null>(null);
  const [typed, setTyped] = useState('');
  const [placed, setPlaced] = useState<number[]>([]);
  const [result, setResult] = useState<boolean | null>(null);
  const order = useMemo(() => (exercise.kind === 'order' ? shuffledOrder(exercise.parts) : []), [exercise]);
  const done = result !== null;

  const settle = (correct: boolean) => {
    if (done) return;
    setResult(correct);
    onResult(correct);
    memeReaction(correct ? 'right' : 'wrong');
  };

  let body: React.ReactNode;
  if (exercise.kind === 'choice') {
    body = (
      <ChoiceOptions
        options={exercise.options}
        picked={picked}
        answer={exercise.answer}
        revealed={done}
        hotkeys
        t={t}
        onPick={(index) => {
          if (done) return;
          setPicked(index);
          settle(index === exercise.answer);
        }}
      />
    );
  } else if (exercise.kind === 'gap') {
    body = (
      <form
        className="il-stack"
        onSubmit={(event) => {
          event.preventDefault();
          if (typed.trim()) settle(isAccepted(typed, exercise.accept));
        }}
      >
        <input
          className="il-input"
          lang="en"
          autoComplete="off"
          autoCapitalize="off"
          spellCheck={false}
          value={typed}
          readOnly={done}
          data-state={done ? (result ? 'right' : 'wrong') : undefined}
          placeholder={t(['Впиши ответ по-английски', 'Жауапты ағылшынша жаз'])}
          aria-label={t(['Ответ', 'Жауап'])}
          onChange={(event) => setTyped(event.target.value)}
        />
        {!done && (
          <div>
            <button type="submit" className="b-btn b-btn--sm" disabled={!typed.trim()}>
              {t(['Проверить', 'Тексеру'])}
            </button>
          </div>
        )}
      </form>
    );
  } else {
    const full = placed.length === exercise.parts.length;
    body = (
      <div className="il-order">
        <div className="il-order-line" data-state={done ? (result ? 'right' : 'wrong') : undefined} aria-label={t(['Твой порядок', 'Сенің ретің'])}>
          {placed.map((partIndex, position) => (
            <button
              key={partIndex}
              type="button"
              className="il-piece"
              lang="en"
              disabled={done}
              onClick={() => setPlaced((current) => current.filter((_, index) => index !== position))}
            >
              {exercise.parts[partIndex]}
            </button>
          ))}
        </div>
        <div className="il-row">
          {order.map((partIndex) => (
            <button
              key={partIndex}
              type="button"
              className="il-piece"
              lang="en"
              data-used={placed.includes(partIndex)}
              disabled={done || placed.includes(partIndex)}
              onClick={() => setPlaced((current) => [...current, partIndex])}
            >
              {exercise.parts[partIndex]}
            </button>
          ))}
        </div>
        {!done && (
          <div>
            <button
              type="button"
              className="b-btn b-btn--sm"
              disabled={!full}
              onClick={() => settle(placed.every((partIndex, position) => exercise.parts[partIndex] === exercise.parts[position]))}
            >
              {t(['Проверить', 'Тексеру'])}
            </button>
          </div>
        )}
      </div>
    );
  }

  const rightAnswer =
    exercise.kind === 'gap' ? exercise.accept[0] : exercise.kind === 'order' ? exercise.parts.join(' ') : null;

  return (
    <div className="il-stack--lg">
      <p className="il-h3">{t(exercise.prompt)}</p>
      {'en' in exercise && exercise.en && <div className="il-stim" lang="en">{exercise.en}</div>}
      {body}
      {done && (
        <div className="il-feedback" data-ok={result} role="status">
          <strong>{result ? t(['Верно', 'Дұрыс']) : t(['Не совсем', 'Дәл емес'])}</strong>
          {!result && rightAnswer && (
            <span>
              {t(['Правильно:', 'Дұрысы:'])} <b lang="en">{rightAnswer}</b>
            </span>
          )}
          <span>{t(exercise.why)}</span>
        </div>
      )}
    </div>
  );
}
