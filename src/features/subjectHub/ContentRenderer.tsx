import { useState } from "react";
import type { HubLanguage, LearningUnit, UnitContent } from "./types";
import { tr } from "./copy";

function TeachingVisual({
  visual,
  language,
}: {
  visual: NonNullable<UnitContent["visual"]>;
  language: HubLanguage;
}) {
  const [side, setSide] = useState(
      visual.kind === "root_tiles" ? Math.sqrt(visual.area) : 6,
    ),
    [step, setStep] = useState(0),
    [sentence, setSentence] = useState<number | null>(null);
  if (visual.kind === "root_tiles")
    return (
      <div className="sh-visual sh-root-visual">
        <div
          className="sh-root-grid"
          style={{ gridTemplateColumns: `repeat(${side},1fr)` }}
          aria-hidden="true"
        >
          {Array.from({ length: side * side }, (_, i) => (
            <span key={i} />
          ))}
        </div>
        <div>
          <p className="sh-visual-formula">
            √{side * side} = {side}
          </p>
          <label>
            {tr(language, "Қабырғаны өзгерт", "Измени сторону")}
            <input
              aria-label={tr(language, "Шаршы қабырғасы", "Сторона квадрата")}
              type="range"
              min="2"
              max="10"
              value={side}
              onChange={(e) => setSide(Number(e.target.value))}
            />
          </label>
          <p className="sh-muted">
            {side} × {side} = {side * side}
          </p>
        </div>
      </div>
    );
  if (visual.kind === "loop_trace")
    return (
      <div className="sh-visual">
        <p className="sh-kicker">TRACE / total</p>
        <div className="sh-trace">
          {visual.values.map((value, i) => (
            <span key={i} className={i < step ? "is-revealed" : ""}>
              n = {value}
              <strong>
                {i < step
                  ? visual.values.slice(0, i + 1).reduce((a, b) => a + b, 0)
                  : "·"}
              </strong>
            </span>
          ))}
        </div>
        <button
          className="sh-button"
          disabled={step === visual.values.length}
          onClick={() => setStep((s) => s + 1)}
        >
          {tr(language, "Келесі қадам", "Следующий шаг")} →
        </button>
        <button className="sh-text-button" onClick={() => setStep(0)}>
          {tr(language, "Қайта көру", "Сначала")}
        </button>
      </div>
    );
  return (
    <div className="sh-visual">
      <p className="sh-kicker">TEXT / EVIDENCE</p>
      {visual.sentences.map((s, i) => (
        <button
          key={i}
          aria-pressed={sentence === i}
          className="sh-evidence-line"
          onClick={() => setSentence(i)}
        >
          <span>{String(i + 1).padStart(2, "0")}</span>
          {s}
        </button>
      ))}
    </div>
  );
}
function Prose({
  unit,
  language,
}: {
  unit: LearningUnit;
  language: HubLanguage;
}) {
  return (
    <>
      <div className="sh-prose">
        {unit.content.body.split("\n\n").map((p, i) => (
          <p key={i}>{p}</p>
        ))}
      </div>
      {unit.content.code && (
        <pre className="sh-code">
          <code>{unit.content.code}</code>
        </pre>
      )}
      {unit.content.visual && (
        <TeachingVisual
          key={unit.id}
          visual={unit.content.visual}
          language={language}
        />
      )}
    </>
  );
}
/** Content renderers are keyed by content type, never subject ID. Assessment inputs
 * remain in the player; no arbitrary HTML, code eval or runtime AI is executed. */
export const CONTENT_RENDERERS: Record<
  LearningUnit["contentType"],
  typeof Prose
> = {
  explanation: Prose,
  example: Prose,
  single_select: Prose,
  multi_select: Prose,
  code_trace: Prose,
  code_debug: Prose,
  reading_text: Prose,
  short_answer: Prose,
  interactive: Prose,
};
export function ContentRenderer(props: {
  unit: LearningUnit;
  language: HubLanguage;
}) {
  const Renderer = CONTENT_RENDERERS[props.unit.contentType];
  return Renderer ? (
    <Renderer {...props} />
  ) : (
    <p role="status">
      {tr(
        props.language,
        "Бұл формат әзірше қолжетімсіз.",
        "Этот формат пока недоступен.",
      )}
    </p>
  );
}
