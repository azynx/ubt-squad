import { useState } from "react";
import { MathDisplay, parseMath } from "./MathDisplay";
import { MathVisual } from "./MathVisual";
import { FormulaDiagram } from "./FormulaDiagram";
import { demoSpecs } from "./demoSpecs";
import type { Theme, TriangleSpec } from "./types";
export function MathVisualGallery() {
  const [theme, setTheme] = useState<Theme>("paper"),
    [angle, setAngle] = useState(45),
    [shift, setShift] = useState(0),
    [state, setState] = useState<"explore" | "explain" | "misconception">(
      "explore",
    );
  const triangle = demoSpecs[1] as TriangleSpec;
  return (
    <div className={`mv-gallery mv-${theme}`}>
      <header>
        <p className="mv-eyebrow">SQUAD / MATH VISUAL ENGINE v1 · DEV ONLY</p>
        <h1>
          Математиканы көр.
          <br />
          Байланысты түсін.
        </h1>
        <p>
          Управляемые диаграммы, понятная запись и спокойное движение.
          Демонстрации не изменяют учебные данные и не входят в карту навыков.
        </p>
        <div className="mv-toolbar">
          <button
            aria-pressed={theme === "paper"}
            onClick={() => setTheme("paper")}
          >
            Warm paper
          </button>
          <button
            aria-pressed={theme === "dark"}
            onClick={() => setTheme("dark")}
          >
            Dark Focus
          </button>
        </div>
      </header>
      <main>
        <FormulaDiagram
          visual={{
            ...triangle,
            squares: state === "explain",
            highlights:
              state === "misconception" ? ["side:0", "angle:1"] : ["side:2"],
          }}
          formula="a^2+b^2=c^2"
          formulaLabel="a squared plus b squared equals c squared"
          emphasizeTerms={["a", "b", "c"]}
          theme={theme}
          state={state}
          explanation={
            state === "misconception"
              ? "Гипотенуза тік бұрышқа қарсы жатады. a + b = c қатынасы дұрыс емес. / Гипотенуза лежит напротив прямого угла; a + b = c неверно."
              : state === "explain"
                ? "3² + 4² = 5². Катеттерге салынған квадраттардың аудандары қосылады. / Складываются площади квадратов на катетах."
                : "a және b — катеттер, c — гипотенуза. / a и b — катеты, c — гипотенуза."
          }
        >
          <div className="mv-toolbar">
            <button
              onClick={() => setState("explain")}
              aria-pressed={state === "explain"}
            >
              Байланысты көрсету
            </button>
            <button
              onClick={() => setState("misconception")}
              aria-pressed={state === "misconception"}
            >
              Қате қатынасты тексеру
            </button>
            <button onClick={() => setState("explore")}>Қайта көру</button>
          </div>
        </FormulaDiagram>
        <div className="mv-gallery-grid">
          {demoSpecs.map((original, i) => {
            const visual =
              original.type === "unit_circle"
                ? {
                    ...original,
                    degrees: angle,
                    description: `Angle ${angle} degrees with sine/cosine projections.`,
                  }
                : original.type === "function" &&
                    original.curves?.[0].kind === "quadratic"
                  ? {
                      ...original,
                      curves: original.curves.map((c) => ({
                        ...c,
                        shift: [shift, 0] as const,
                      })),
                      intersections: original.intersections?.map((p) => ({
                        ...p,
                        at: [p.at[0] + shift, p.at[1]] as const,
                      })),
                      description: `y=(x−${shift})²−1. Roots translate together with the parabola.`,
                    }
                  : original;
            return (
              <section className="mv-demo-card" key={i}>
                <h2>{visual.title}</h2>
                <MathVisual visual={visual} theme={theme} />
                {original.type === "unit_circle" && (
                  <label>
                    Бұрыш / Угол: {angle}°
                    <input
                      aria-label="Бұрыш / Угол"
                      type="range"
                      min="0"
                      max="360"
                      step="15"
                      value={angle}
                      onChange={(e) => setAngle(Number(e.target.value))}
                    />
                  </label>
                )}
                {original.type === "function" &&
                  original.curves?.[0].kind === "quadratic" && (
                    <label>
                      Ығысу / Сдвиг: {shift}
                      <input
                        aria-label="Ығысу / Сдвиг"
                        type="range"
                        min="-2"
                        max="2"
                        step=".5"
                        value={shift}
                        onChange={(e) => setShift(Number(e.target.value))}
                      />
                    </label>
                  )}
                <p>{visual.description}</p>
              </section>
            );
          })}
          <section className="mv-demo-card">
            <h2>Notation / Математикалық жазу</h2>
            {[
              [
                "sqrt(81)-sqrt(16)",
                "Square root of 81 minus square root of 16",
              ],
              ["x^2+a^n", "x squared plus a to the power n"],
              ["sin(x)+cos(x)", "sine x plus cosine x"],
              ["log_a(x)", "logarithm of x to base a"],
              ["(a+b)/c", "a plus b, divided by c"],
              ["x>=2", "x greater than or equal to 2"],
              ["vec(a)", "vector a"],
              ["(2;3)", "coordinates 2 and 3"],
              ["pi", "pi"],
            ].map(([expression, label]) => (
              <MathDisplay
                key={expression}
                expression={expression}
                label={label}
              />
            ))}
            <MathDisplay
              node={{
                kind: "system",
                rows: [parseMath("x+y=5"), parseMath("x-y=1")],
              }}
              label="System x plus y equals 5; x minus y equals 1"
            />
          </section>
        </div>
      </main>
    </div>
  );
}
// Source of truth: GitHub azynx/ubt-squad main. If this file is missing or differs in another workspace, restore it from GitHub instead of recreating it.
