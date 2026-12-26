import React, { useMemo, useState } from 'react';
import {
  Check, ChevronLeft, ChevronRight, Eye, EyeOff, RotateCcw,
  Search, Sparkles, X,
} from 'lucide-react';
import type { FactRow, LessonBlock, LessonStep } from '../../data/subjects/types';

function renderInlineBold(text: string): React.ReactNode {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return parts.map((p, idx) => {
    if (p.startsWith('**') && p.endsWith('**')) return <strong key={idx}>{p.slice(2, -2)}</strong>;
    if (p.startsWith('`') && p.endsWith('`')) return <code key={idx}>{p.slice(1, -1)}</code>;
    return <React.Fragment key={idx}>{p}</React.Fragment>;
  });
}

/**
 * Numbered 01..N ҰБТ Fact-Table (JUZ40 pedagogy in calm ҰБТ SQUAD notebook style).
 * Supports Active Recall Blitz mode (answers blurred until tapped) and self-check mastery counters.
 */
export function FactBankSection({
  facts,
  paragraphLabel,
  defaultHidden = false,
}: {
  facts: readonly FactRow[];
  paragraphLabel?: string;
  defaultHidden?: boolean;
}) {
  const [query, setQuery] = useState('');
  const [hideAnswers, setHideAnswers] = useState(defaultHidden);
  const [revealed, setRevealed] = useState<Set<number>>(() => new Set());
  const [known, setKnown] = useState<Set<number>>(() => new Set());

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return facts
      .map((row, idx) => ({ row, idx }))
      .filter(({ row }) => !q || row[0].toLowerCase().includes(q) || row[1].toLowerCase().includes(q));
  }, [facts, query]);

  const toggleReveal = (idx: number) => {
    setRevealed((prev) => {
      const next = new Set(prev);
      if (next.has(idx)) next.delete(idx);
      else next.add(idx);
      return next;
    });
  };

  const toggleKnown = (idx: number) => {
    setKnown((prev) => {
      const next = new Set(prev);
      if (next.has(idx)) next.delete(idx);
      else next.add(idx);
      return next;
    });
  };

  const pct = facts.length ? Math.round((known.size / facts.length) * 100) : 0;

  return (
    <section id="kp-sec-facts" className="dp-fact-section" aria-label="ҰБТ Факт-кестесі">
      <div className="dp-fact-head">
        <div>
          <span className="ln-kicker">{paragraphLabel ? `${paragraphLabel} · ` : ''}ҰБТ Факт-кестесі</span>
          <h3>Бекіту сұрақ-жауаптары (01–{String(facts.length).padStart(2, '0')})</h3>
        </div>
        <div className="dp-fact-actions">
          <span className="dp-fact-progress">
            <b>{known.size}/{facts.length}</b> ({pct}%)
          </span>
          <button
            type="button"
            className="dp-chip-btn"
            data-on={hideAnswers || undefined}
            onClick={() => {
              setHideAnswers((v) => !v);
              setRevealed(new Set());
            }}
          >
            {hideAnswers ? <Eye size={15} /> : <EyeOff size={15} />}
            <span>{hideAnswers ? 'Блиц: жауап жасырылған' : 'Жауапты жасыру'}</span>
          </button>
          {(revealed.size > 0 || known.size > 0) && (
            <button
              type="button"
              className="dp-chip-btn"
              onClick={() => {
                setRevealed(new Set());
                setKnown(new Set());
              }}
              title="Қайта бастау"
            >
              <RotateCcw size={14} />
            </button>
          )}
        </div>
      </div>

      <label className="dp-fact-search">
        <Search size={15} aria-hidden="true" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Факт, дата, формула немесе термин іздеу..."
          aria-label="Фактілерден іздеу"
        />
        {query && (
          <button type="button" onClick={() => setQuery('')} aria-label="Тазалау">
            <X size={14} />
          </button>
        )}
      </label>

      <div className="dp-fact-table">
        {filtered.map(({ row: [prompt, answer], idx }) => {
          const isBlur = hideAnswers && !revealed.has(idx);
          const isKnown = known.has(idx);
          return (
            <div key={idx} className="dp-fact-row" data-known={isKnown || undefined}>
              <span className="dp-fact-no">{String(idx + 1).padStart(2, '0')}</span>
              <div className="dp-fact-prompt">{renderInlineBold(prompt)}</div>
              <button
                type="button"
                className="dp-fact-answer"
                data-blur={isBlur || undefined}
                onClick={() => hideAnswers && toggleReveal(idx)}
                title={isBlur ? 'Жауабын көру үшін бас' : undefined}
              >
                <span>{renderInlineBold(answer)}</span>
                {isBlur && <em className="dp-fact-peek">Ашу</em>}
              </button>
              <button
                type="button"
                className="dp-fact-mark"
                data-on={isKnown || undefined}
                onClick={() => toggleKnown(idx)}
                aria-label={isKnown ? 'Білемін белгісін алу' : 'Білемін деп белгілеу'}
                title={isKnown ? 'Меңгерілді ✓' : 'Білемін ✓'}
              >
                <Check size={14} strokeWidth={3} />
              </button>
            </div>
          );
        })}
        {filtered.length === 0 && (
          <div className="dp-fact-empty">Іздеу бойынша сәйкес факт табылмады.</div>
        )}
      </div>
    </section>
  );
}

/**
 * Interactive simulator embedded directly inside the textbook page (no modal redirect required).
 * Walks through interactive steps (choice, multi, truefalse, fill, match, order) from the lesson's blocks.
 */
export function InlineLessonTrainer({
  blocks,
  onOpenFullLesson,
}: {
  blocks: LessonBlock[];
  onOpenFullLesson?: (block: LessonBlock) => void;
}) {
  const [blockIdx, setBlockIdx] = useState(0);
  const currentBlock = blocks[blockIdx] ?? blocks[0];
  const interactiveSteps = useMemo(
    () => (currentBlock?.steps ?? []).filter((s): s is Exclude<LessonStep, { kind: 'card' }> => s.kind !== 'card'),
    [currentBlock],
  );

  const [stepIdx, setStepIdx] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [multiPicked, setMultiPicked] = useState<number[]>([]);
  const [tfPicked, setTfPicked] = useState<boolean | null>(null);
  const [fillPicked, setFillPicked] = useState<string | null>(null);
  const [matchLeft, setMatchLeft] = useState<number | null>(null);
  const [matched, setMatched] = useState<number[]>([]);
  const [matchWrong, setMatchWrong] = useState<[number, number] | null>(null);
  const [orderList, setOrderList] = useState<string[]>([]);
  const [checked, setChecked] = useState(false);
  const [ok, setOk] = useState(false);

  const step = interactiveSteps[stepIdx];

  const resetStepState = (nextStep?: Exclude<LessonStep, { kind: 'card' }>) => {
    setPicked(null);
    setMultiPicked([]);
    setTfPicked(null);
    setFillPicked(null);
    setMatchLeft(null);
    setMatched([]);
    setMatchWrong(null);
    setChecked(false);
    setOk(false);
    if (nextStep?.kind === 'order') {
      const items = [...nextStep.items];
      for (let i = items.length - 1; i > 0; i--) {
        const j = (i * 7 + 3) % (i + 1);
        [items[i], items[j]] = [items[j], items[i]];
      }
      setOrderList(items);
    } else {
      setOrderList([]);
    }
  };

  const selectBlock = (idx: number) => {
    setBlockIdx(idx);
    setStepIdx(0);
    const nextInteractive = (blocks[idx]?.steps ?? []).filter(
      (s): s is Exclude<LessonStep, { kind: 'card' }> => s.kind !== 'card',
    );
    resetStepState(nextInteractive[0]);
  };

  const goStep = (idx: number) => {
    const clamped = Math.max(0, Math.min(interactiveSteps.length - 1, idx));
    setStepIdx(clamped);
    resetStepState(interactiveSteps[clamped]);
  };

  const matchRightOrder = useMemo(() => {
    if (!step || step.kind !== 'match') return [];
    const indices = step.pairs.map((_, i) => i);
    for (let i = indices.length - 1; i > 0; i--) {
      const j = (i * 5 + 1) % (i + 1);
      [indices[i], indices[j]] = [indices[j], indices[i]];
    }
    return indices;
  }, [step]);

  if (!currentBlock || interactiveSteps.length === 0 || !step) return null;

  const submitChoice = (idx: number) => {
    if (checked || step.kind !== 'choice') return;
    setPicked(idx);
    setChecked(true);
    setOk(idx === step.answer);
  };

  const submitTf = (val: boolean) => {
    if (checked || step.kind !== 'truefalse') return;
    setTfPicked(val);
    setChecked(true);
    setOk(val === step.answer);
  };

  const submitFill = (opt: string) => {
    if (checked || step.kind !== 'fill') return;
    setFillPicked(opt);
    setChecked(true);
    setOk(opt === step.answer);
  };

  const submitMulti = () => {
    if (checked || step.kind !== 'multi' || !multiPicked.length) return;
    const expected = [...step.answers].sort((a, b) => a - b);
    const actual = [...multiPicked].sort((a, b) => a - b);
    setChecked(true);
    setOk(expected.length === actual.length && expected.every((v, i) => v === actual[i]));
  };

  const pickRightMatch = (rightOriginalIdx: number) => {
    if (matchLeft === null || matched.includes(rightOriginalIdx)) return;
    if (matchLeft === rightOriginalIdx) {
      const next = [...matched, rightOriginalIdx];
      setMatched(next);
      setMatchLeft(null);
      setMatchWrong(null);
      if (step.kind === 'match' && next.length === step.pairs.length) {
        setChecked(true);
        setOk(true);
      }
    } else {
      setMatchWrong([matchLeft, rightOriginalIdx]);
      setTimeout(() => setMatchWrong(null), 500);
    }
  };

  const activeOrder = orderList.length ? orderList : step.kind === 'order' ? step.items : [];

  const moveOrder = (idx: number, dir: -1 | 1) => {
    if (checked) return;
    const target = idx + dir;
    if (target < 0 || target >= activeOrder.length) return;
    const next = [...activeOrder];
    [next[idx], next[target]] = [next[target], next[idx]];
    setOrderList(next);
  };

  const submitOrder = () => {
    if (checked || step.kind !== 'order') return;
    setChecked(true);
    setOk(activeOrder.every((v, i) => v === step.items[i]));
  };

  return (
    <section id="kp-sec-trainer" className="dp-trainer-card" aria-label="Интерактивті тренажер">
      <div className="dp-trainer-top">
        <div>
          <span className="ln-kicker"><Sparkles size={12} aria-hidden="true" /> Интерактивті жаттықтырғыш</span>
          <h3>{currentBlock.title}</h3>
        </div>
        <div className="dp-trainer-right">
          {blocks.length > 1 && (
            <div className="dp-trainer-pills">
              {blocks.map((b, i) => (
                <button
                  key={b.id}
                  type="button"
                  className="dp-mini-pill"
                  aria-pressed={i === blockIdx}
                  onClick={() => selectBlock(i)}
                >
                  {i + 1}-блок
                </button>
              ))}
            </div>
          )}
          {onOpenFullLesson && (
            <button type="button" className="dp-chip-btn" onClick={() => onOpenFullLesson(currentBlock)}>
              Толық экран
            </button>
          )}
        </div>
      </div>

      <div className="dp-trainer-nav">
        <span>Тапсырма {stepIdx + 1} / {interactiveSteps.length}</span>
        <div className="dp-trainer-arrows">
          <button type="button" onClick={() => goStep(stepIdx - 1)} disabled={stepIdx === 0} aria-label="Алдыңғы">
            <ChevronLeft size={16} />
          </button>
          <button type="button" onClick={() => goStep(stepIdx + 1)} disabled={stepIdx === interactiveSteps.length - 1} aria-label="Келесі">
            <ChevronRight size={16} />
          </button>
        </div>
      </div>

      <div className="dp-trainer-body">
        {step.kind === 'choice' && (
          <>
            <p className="dp-trainer-q">{step.prompt}</p>
            <div className="dp-trainer-opts">
              {step.options.map((opt, idx) => {
                const state = checked
                  ? idx === step.answer
                    ? 'right'
                    : idx === picked
                      ? 'wrong'
                      : 'dim'
                  : undefined;
                return (
                  <button
                    key={idx}
                    type="button"
                    className="dp-trainer-opt"
                    data-state={state}
                    disabled={checked}
                    onClick={() => submitChoice(idx)}
                  >
                    <kbd>{String.fromCharCode(65 + idx)}</kbd>
                    <span>{opt}</span>
                  </button>
                );
              })}
            </div>
          </>
        )}

        {step.kind === 'multi' && (
          <>
            <p className="dp-trainer-q">{step.prompt} <small>(Бірнеше дұрыс жауап)</small></p>
            <div className="dp-trainer-opts">
              {step.options.map((opt, idx) => {
                const isSelected = multiPicked.includes(idx);
                const state = checked
                  ? step.answers.includes(idx)
                    ? 'right'
                    : isSelected
                      ? 'wrong'
                      : 'dim'
                  : isSelected
                    ? 'picked'
                    : undefined;
                return (
                  <button
                    key={idx}
                    type="button"
                    className="dp-trainer-opt"
                    data-state={state}
                    disabled={checked}
                    onClick={() =>
                      setMultiPicked((prev) =>
                        prev.includes(idx) ? prev.filter((x) => x !== idx) : [...prev, idx],
                      )
                    }
                  >
                    <kbd>{String.fromCharCode(65 + idx)}</kbd>
                    <span>{opt}</span>
                  </button>
                );
              })}
            </div>
            {!checked && (
              <button type="button" className="dp-check-btn" disabled={!multiPicked.length} onClick={submitMulti}>
                Тексеру
              </button>
            )}
          </>
        )}

        {step.kind === 'truefalse' && (
          <>
            <p className="dp-trainer-q">{step.statement}</p>
            <div className="dp-trainer-tf">
              {[
                [true, 'Дұрыс'],
                [false, 'Бұрыс'],
              ].map(([val, label]) => {
                const boolVal = val as boolean;
                const state = checked
                  ? boolVal === step.answer
                    ? 'right'
                    : boolVal === tfPicked
                      ? 'wrong'
                      : 'dim'
                  : undefined;
                return (
                  <button
                    key={String(val)}
                    type="button"
                    className="dp-trainer-opt dp-trainer-opt--center"
                    data-state={state}
                    disabled={checked}
                    onClick={() => submitTf(boolVal)}
                  >
                    <span>{label}</span>
                  </button>
                );
              })}
            </div>
          </>
        )}

        {step.kind === 'fill' && (
          <>
            <p className="dp-trainer-q">
              {step.sentence.split('___')[0]}
              <span className="dp-trainer-gap" data-state={checked ? (ok ? 'right' : 'wrong') : undefined}>
                {fillPicked ?? '___'}
              </span>
              {step.sentence.split('___')[1] ?? ''}
            </p>
            <div className="dp-trainer-chips">
              {step.options.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  className="dp-trainer-chip"
                  data-state={checked ? (opt === step.answer ? 'right' : opt === fillPicked ? 'wrong' : 'dim') : undefined}
                  disabled={checked}
                  onClick={() => submitFill(opt)}
                >
                  {opt}
                </button>
              ))}
            </div>
          </>
        )}

        {step.kind === 'match' && (
          <>
            <p className="dp-trainer-q">{step.prompt}</p>
            <div className="dp-trainer-match">
              <div>
                {step.pairs.map(([left], idx) => (
                  <button
                    key={idx}
                    type="button"
                    className="dp-trainer-opt"
                    disabled={matched.includes(idx)}
                    data-state={
                      matched.includes(idx)
                        ? 'right'
                        : matchWrong?.[0] === idx
                          ? 'wrong'
                          : matchLeft === idx
                            ? 'picked'
                            : undefined
                    }
                    onClick={() => setMatchLeft(idx)}
                  >
                    <span>{left}</span>
                  </button>
                ))}
              </div>
              <div>
                {matchRightOrder.map((origIdx) => (
                  <button
                    key={origIdx}
                    type="button"
                    className="dp-trainer-opt"
                    disabled={matched.includes(origIdx)}
                    data-state={
                      matched.includes(origIdx)
                        ? 'right'
                        : matchWrong?.[1] === origIdx
                          ? 'wrong'
                          : undefined
                    }
                    onClick={() => pickRightMatch(origIdx)}
                  >
                    <span>{step.pairs[origIdx][1]}</span>
                  </button>
                ))}
              </div>
            </div>
          </>
        )}

        {step.kind === 'order' && (
          <>
            <p className="dp-trainer-q">{step.prompt}</p>
            <ol className="dp-trainer-order">
              {activeOrder.map((item, idx) => (
                <li
                  key={item}
                  data-state={checked ? (item === step.items[idx] ? 'right' : 'wrong') : undefined}
                >
                  <span>{idx + 1}. {item}</span>
                  {!checked && (
                    <span className="dp-order-btns">
                      <button type="button" onClick={() => moveOrder(idx, -1)} disabled={idx === 0}>↑</button>
                      <button type="button" onClick={() => moveOrder(idx, 1)} disabled={idx === activeOrder.length - 1}>↓</button>
                    </span>
                  )}
                </li>
              ))}
            </ol>
            {!checked && (
              <button type="button" className="dp-check-btn" onClick={submitOrder}>
                Ретін тексеру
              </button>
            )}
          </>
        )}

        {checked && (
          <div className="dp-trainer-feedback" data-ok={ok || undefined}>
            <div>
              <strong>{ok ? 'Тамаша! Дұрыс жауап ✓' : 'Қате болды — түсіндірмені қара'}</strong>
              {'explain' in step && step.explain && <p>{step.explain}</p>}
            </div>
            <div className="dp-trainer-fb-actions">
              <button type="button" className="dp-chip-btn" onClick={() => resetStepState(step)}>
                Қайта
              </button>
              {stepIdx < interactiveSteps.length - 1 && (
                <button type="button" className="dp-check-btn" onClick={() => goStep(stepIdx + 1)}>
                  Келесі →
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
