import { useId, useState } from "react";
import { ArrowRight, RotateCcw } from "lucide-react";
import type { LandingCopy } from "./landingCopy";

const LETTERS = ["A", "B", "C", "D", "E"];

type Outcome = "correct" | "wrong";

/**
 * A three-question demo answer sheet. Pure local state: it never writes
 * progress, XP or auth data, and says so on the sheet itself.
 */
export function AnswerSheetDemo({ t }: { t: LandingCopy }) {
  const copy = t.sheet;
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [checked, setChecked] = useState(false);
  const [results, setResults] = useState<Outcome[]>([]);
  const groupId = useId();
  const question = copy.questions[index];
  const finished = results.length === copy.questions.length && checked && index === copy.questions.length - 1;

  const check = () => {
    if (picked === null || checked) return;
    setChecked(true);
    setResults((prev) => [...prev, picked === question.correct ? "correct" : "wrong"]);
  };

  const next = () => {
    if (finished) {
      setIndex(0);
      setResults([]);
    } else {
      setIndex((i) => i + 1);
    }
    setPicked(null);
    setChecked(false);
  };

  return (
    <div className="lp-sheet b-reg" id="landing-sheet" tabIndex={-1}>
      <span className="lp-sheet-reg" aria-hidden="true" />
      <header className="lp-sheet-head">
        <span>ҰБТ SQUAD</span>
        <span>{copy.label} · 0{index + 1}/0{copy.questions.length}</span>
      </header>

      <div className="lp-sheet-body">
        <p className="lp-sheet-subject">
          <span className="b-num">{String(index + 1).padStart(2, "0")}</span> {question.subject}
        </p>
        <fieldset className="lp-sheet-question" key={index}>
          <legend id={`${groupId}-q`}>{question.prompt}</legend>
          <div className="lp-sheet-options">
            {question.options.map((option, i) => {
              const state = checked
                ? i === question.correct
                  ? "filled"
                  : i === picked
                    ? "wrong"
                    : "empty"
                : i === picked
                  ? "filled"
                  : "empty";
              return (
                <label key={option} className="lp-sheet-option" data-state={state}>
                  <input
                    type="radio"
                    name={`${groupId}-answer`}
                    value={i}
                    checked={picked === i}
                    disabled={checked}
                    onChange={() => setPicked(i)}
                  />
                  <span className="b-bubble lp-sheet-bubble" data-state={state} aria-hidden="true">
                    <span>{LETTERS[i]}</span>
                  </span>
                  <span className="lp-sheet-option-text">{option}</span>
                </label>
              );
            })}
          </div>
        </fieldset>

        <div className="lp-sheet-feedback" role="status" aria-live="polite">
          {checked && (
            <p data-outcome={picked === question.correct ? "correct" : "wrong"}>
              <strong>
                {picked === question.correct
                  ? copy.correct
                  : `${copy.wrong} ${LETTERS[question.correct]} (${question.options[question.correct]}).`}
              </strong>{" "}
              {question.explanation}
            </p>
          )}
          {finished && <p className="lp-sheet-done">{copy.done}</p>}
        </div>
      </div>

      <footer className="lp-sheet-foot">
        <div className="lp-sheet-progress" aria-label={copy.progress}>
          {copy.questions.map((_, i) => (
            <span
              key={i}
              className="b-bubble"
              data-state={results[i] === "correct" ? "filled" : results[i] === "wrong" ? "wrong" : "empty"}
              aria-hidden="true"
            />
          ))}
          <span className="b-visually-hidden">
            {results.filter((r) => r === "correct").length}/{copy.questions.length}
          </span>
        </div>
        {!checked ? (
          <button type="button" className="b-btn b-btn--sm lp-sheet-action" onClick={check} aria-disabled={picked === null}>
            {picked === null ? copy.choose : copy.check}
          </button>
        ) : (
          <button type="button" className="b-btn b-btn--sm lp-sheet-action" onClick={next}>
            {finished ? (
              <>
                <RotateCcw size={16} aria-hidden="true" /> {copy.again}
              </>
            ) : (
              <>
                {copy.next} <ArrowRight size={16} aria-hidden="true" />
              </>
            )}
          </button>
        )}
      </footer>
      <p className="lp-sheet-notice">{copy.notice}</p>
    </div>
  );
}

/** Percent lab kept from the previous landing demo: 20 cells × 5%. */
export function PercentLab({ t }: { t: LandingCopy }) {
  const [percent, setPercent] = useState(10);
  const value = Math.round((240 * percent) / 100);
  const solved = percent === 15;
  return (
    <div className="lp-lab-card">
      <div className="lp-lab-grid" role="img" aria-label={t.lab.cells}>
        {Array.from({ length: 20 }, (_, i) => (
          <span key={i} data-on={i < percent / 5 ? "" : undefined} />
        ))}
      </div>
      <p className="lp-lab-readout b-num" aria-hidden="true">
        <span>{percent}%</span>
        <span>× 240 =</span>
        <strong>{value}</strong>
      </p>
      <label className="lp-lab-slider">
        <span>
          {t.lab.label} <b className="b-num">{percent}%</b>
        </span>
        <input
          type="range"
          min="0"
          max="100"
          step="5"
          value={percent}
          aria-valuetext={`${percent}% = ${value}`}
          onChange={(e) => setPercent(Number(e.target.value))}
        />
      </label>
      <p className="lp-lab-feedback" data-solved={solved || undefined} role="status">
        {solved ? t.lab.success : t.lab.hint}
      </p>
    </div>
  );
}
