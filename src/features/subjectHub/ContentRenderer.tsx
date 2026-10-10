import { HistoryLearningBlock } from "../historySources/HistoryTopicVisualIntro";
import { AncientHistoryVisual } from "../historySources/AncientHistoryVisual";
import { useState } from "react";
import type { HubLanguage, LearningUnit, UnitContent } from "./types";
import { tr } from "./copy";
import { isAssessment } from "./contentValidation";
import { GeometryVisual } from "./geometry/GeometryVisual";

function TeachingVisual({
  visual,
  language,
}: {
  visual: Exclude<NonNullable<UnitContent["visual"]>, { kind: "geometry" }>;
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
  showEvidence,
}: {
  unit: LearningUnit;
  language: HubLanguage;
  showEvidence?: boolean;
}) {
  return (
    <>
      {(unit.content.body !== unit.content.prompt || !isAssessment(unit)) && (
        <div
          className={`sh-prose ${unit.action === "learn" ? "sh-textbook" : ""}`}
        >
          {unit.content.body.split("\n\n").map((p, i) => (
            <p key={i}>
              <span className="sh-paragraph-number" aria-hidden="true">
                {String(i + 1).padStart(2, "0")}
              </span>
              {showEvidence &&
              unit.content.evidenceReference &&
              p.includes(unit.content.evidenceReference) ? (
                <>
                  {p.slice(0, p.indexOf(unit.content.evidenceReference))}
                  <mark>{unit.content.evidenceReference}</mark>
                  {p.slice(
                    p.indexOf(unit.content.evidenceReference) +
                      unit.content.evidenceReference.length,
                  )}
                </>
              ) : (
                p
              )}
            </p>
          ))}
        </div>
      )}
      {unit.content.code && (
        <pre
          className={`sh-code ${unit.contentType === "code_debug" ? "is-debug" : ""}`}
        >
          <code>
            {unit.content.code.split("\n").map((line, i) => (
              <span className="sh-code-line" key={i}>
                <span className="sh-code-number" aria-hidden="true">
                  {i + 1}
                </span>
                <span>
                  {(line || " ")
                    .split(
                      /("[^"\n]*"|'[^'\n]*'|\b(?:for|in|if|else|elif|while|def|return|print|range|len|True|False|and|or|not)\b|\b\d+\b)/g,
                    )
                    .map((token, j) => (
                      <span
                        key={j}
                        className={
                          /^['"]/.test(token)
                            ? "sh-code-string"
                            : /^\d+$/.test(token)
                              ? "sh-code-value"
                              : /^(for|in|if|else|elif|while|def|return|print|range|len|True|False|and|or|not)$/.test(
                                    token,
                                  )
                                ? "sh-code-keyword"
                                : undefined
                        }
                      >
                        {token}
                      </span>
                    ))}
                </span>
                {"\n"}
              </span>
            ))}
          </code>
        </pre>
      )}
      {unit.content.visual?.kind === "geometry" ? (
        <GeometryVisual key={unit.id} diagram={unit.content.visual.diagram} language={language} allowExplore={unit.action === "learn"} />
      ) : unit.content.visual && (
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
  showEvidence?: boolean;
}) {
  const Renderer = CONTENT_RENDERERS[props.unit.contentType];
  return Renderer ? (
    <>
      {props.unit.subjectId === "history" && props.unit.content.ancientVisual && <AncientHistoryVisual content={props.unit.content} language={props.language} showSources={props.unit.action !== "recall" || !!props.showEvidence} />}
      <Renderer {...props} />
      {props.unit.subjectId === "history" && !props.unit.content.ancientVisual && props.unit.content.sourceReferences && <AncientHistoryVisual content={props.unit.content} language={props.language} showSources={props.unit.action !== "recall" || !!props.showEvidence} />}
      {props.unit.subjectId === "history" &&
        props.unit.content.historyVisual && (
          <HistoryLearningBlock
            config={props.unit.content.historyVisual}
            language={props.language}
          />
        )}
    </>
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
