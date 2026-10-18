import React, { useState } from "react";
import { ArrowUpRight, Check, Play, RotateCcw, Sparkles } from "lucide-react";
import { type LandingCopy } from "./landingCopy";
import { ProgressPreview } from "./ProductPreviews";

/** Small, self-contained demonstrations. Never writes progress, XP or auth data. */
export function ExperiencePreview({ t }: { t: LandingCopy }) {
  const [mode, setMode] = useState(0);
  const [percent, setPercent] = useState(10);
  const [mass, setMass] = useState(2);
  const [launched, setLaunched] = useState(false);
  const [run, setRun] = useState(0);
  const value = Math.round((240 * percent) / 100);
  return (
    <div className="lp-experience" id="landing-demo" tabIndex={-1}>
      <div className="lp-experience-top">
        <span>
          <span className="lp-live-dot" />
          SQUAD / {t.experience.live}
        </span>
        <Sparkles size={17} />
      </div>
      <div
        className="lp-demo-tabs"
        role="group"
        aria-label={t.experience.choose}
      >
        {t.experience.tabs.map((label, i) => (
          <button
            key={i}
            type="button"
            aria-pressed={mode === i}
            onClick={() => setMode(i)}
          >
            {label}
            <span>0{i + 1}</span>
          </button>
        ))}
      </div>
      {mode === 0 ? (
        <div className="lp-demo-body">
          <div className="lp-demo-kicker">
            {t.subjects[0]} <span>01 / 03</span>
          </div>
          <h3>{t.experience.mathTitle}</h3>
          <p>{t.experience.mathBody}</p>
          <div className="lp-percent-visual" aria-hidden="true">
            {Array.from({ length: 20 }, (_, i) => (
              <span key={i} className={i < percent / 5 ? "filled" : ""} />
            ))}
          </div>
          <div className="lp-demo-readout">
            <strong>
              {percent}
              <small>%</small>
            </strong>
            <span>× 240 =</span>
            <strong>{value}</strong>
          </div>
          <label className="lp-demo-slider">
            <span>
              {t.experience.percent}
              <b>{percent}%</b>
            </span>
            <input
              type="range"
              min="0"
              max="100"
              step="5"
              value={percent}
              onChange={(e) => setPercent(Number(e.target.value))}
            />
          </label>
          <div
            className={
              "lp-demo-feedback " + (percent === 15 ? "is-correct" : "")
            }
            role="status"
          >
            <Check size={17} />
            <span>
              {percent === 15
                ? t.experience.mathSuccess
                : t.experience.mathHint}
            </span>
          </div>
        </div>
      ) : mode === 1 ? (
        <div className="lp-demo-body lp-momentum-demo">
          <div className="lp-demo-kicker">
            PROJECT ZERO <span>CH07</span>
          </div>
          <h3>{t.experience.storyTitle}</h3>
          <p>{t.experience.storyBody}</p>
          <svg
            className={"lp-echo-stage " + (launched ? "is-running" : "")}
            key={run}
            style={
              {
                "--echo-distance": `${(115 * mass) / (mass + 3)}px`,
              } as React.CSSProperties
            }
            viewBox="0 0 400 140"
            aria-hidden="true"
          >
            <path
              d="M20 111H380"
              stroke="#64748b"
              strokeWidth="1"
              strokeDasharray="3 8"
            />
            <g className="lp-echo-moving">
              {Array.from({ length: mass + 1 }, (_, i) => (
                <rect
                  key={i}
                  x={18 + i * 9}
                  y="58"
                  width="52"
                  height="42"
                  rx="9"
                  fill="#f5c451"
                  opacity={0.08 + i * 0.07}
                />
              ))}
              <rect
                x="65"
                y="58"
                width="60"
                height="42"
                rx="9"
                fill="#f5c451"
              />
              <text
                x="95"
                y="85"
                textAnchor="middle"
                fontSize="14"
                fontWeight="700"
                fill="#0b1220"
              >
                {mass} kg
              </text>
            </g>
            <g className="lp-echo-receiver">
              <rect
                x="230"
                y="58"
                width="85"
                height="42"
                rx="9"
                fill="#65d6ff"
              />
              <text
                x="272"
                y="85"
                textAnchor="middle"
                fontSize="14"
                fontWeight="700"
                fill="#0b1220"
              >
                3 kg
              </text>
            </g>
            <path
              d="M310 30l25 0m-6-5 6 5-6 5"
              stroke="#65d6ff"
              strokeWidth="2"
              fill="none"
            />
          </svg>
          <label className="lp-demo-slider">
            <span>
              {t.experience.mass}
              <b>{mass} kg</b>
            </span>
            <input
              type="range"
              min="1"
              max="5"
              value={mass}
              onChange={(e) => {
                setMass(Number(e.target.value));
                setLaunched(false);
              }}
            />
          </label>
          <button
            className="lp-demo-launch"
            onClick={() => {
              setLaunched(true);
              setRun((n) => n + 1);
            }}
          >
            {launched ? <RotateCcw size={16} /> : <Play size={16} />}{" "}
            {launched ? t.experience.again : t.experience.launch}
            <ArrowUpRight size={16} />
          </button>
          <div className="lp-demo-feedback" role="status">
            <span>
              {launched
                ? `${t.experience.transfer} · p = mv = ${mass * 4} kg·m/s`
                : t.experience.velocity}
            </span>
          </div>
        </div>
      ) : (
        <div className="lp-demo-progress">
          <ProgressPreview t={t} />
        </div>
      )}
      <div className="lp-experience-foot">
        <span>{t.experience.freeTry}</span>
        <span>↗</span>
      </div>
    </div>
  );
}

export function StorySpotlight({
  t,
  onStart,
}: {
  t: LandingCopy;
  onStart: () => void;
}) {
  return (
    <section
      className="lp-story-spotlight"
      aria-labelledby="landing-story-title"
    >
      <div className="lp-container lp-story-grid">
        <div className="lp-story-intro">
          <span className="lp-eyebrow">{t.experience.spotlightEyebrow}</span>
          <h2 id="landing-story-title">{t.experience.spotlightTitle}</h2>
          <p>{t.experience.spotlightBody}</p>
          <button className="lp-story-cta" onClick={onStart}>
            {t.experience.spotlightCta}
            <ArrowUpRight size={20} />
          </button>
        </div>
        <div className="lp-story-poster">
          <img
            src="/story/project-zero/ch07/art/transport-ring.webp"
            alt=""
            loading="lazy"
            width="1536"
            height="1024"
          />
          <div className="lp-poster-shade" />
          <span className="lp-poster-label">PHYSICS / PROJECT ZERO</span>
          <div className="lp-poster-copy">
            <span>07 — MOMENTUM</span>
            <h3>{t.experience.posterTitle}</h3>
            <p>{t.experience.posterBody}</p>
          </div>
          <span className="lp-poster-seal" aria-hidden="true">
            Ұ
          </span>
        </div>
      </div>
    </section>
  );
}
