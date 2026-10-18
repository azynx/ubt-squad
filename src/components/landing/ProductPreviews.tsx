import React from "react";
import {
  ArrowUpRight,
  Check,
  Clock,
  Target,
  MessageCircle,
  BookOpen,
  ArrowRight,
  BarChart3,
} from "lucide-react";
import type { LandingCopy } from "./landingCopy";
import { ProductCard, NumberCounter } from "./LandingPrimitives";

export function PlanPreview({
  t,
  hero = false,
}: {
  t: LandingCopy;
  hero?: boolean;
}) {
  return (
    <ProductCard
      className={"lp-plan-preview " + (hero ? "lp-hero-preview" : "")}
      aria-label={t.today}
    >
      {hero && (
        <div className="lp-preview-toolbar">
          <span className="lp-preview-dot" />
          <span>{t.workspace}</span>
          <span className="lp-demo-label">{t.demo}</span>
        </div>
      )}
      <div className="lp-preview-content">
        <div className="lp-preview-top">
          <span className="lp-eyebrow">{t.today}</span>
          <span className="lp-icon-tile">
            <Target size={18} />
          </span>
        </div>
        <h3>
          {t.hello}
          <br />
          <span>{t.helloAccent}</span>
        </h3>
        <div className="lp-goal">
          <div>
            <span>{t.goal}</span>
            <strong>
              20 <small>{t.questions}</small>
            </strong>
          </div>
          <div className="lp-goal-ring">
            <svg viewBox="0 0 80 80" aria-hidden="true">
              <circle cx="40" cy="40" r="33" />
              <circle cx="40" cy="40" r="33" className="lp-ring-value" />
            </svg>
            <strong>60%</strong>
          </div>
        </div>
        <div className="lp-task-list">
          {t.plan.map((label, i) => (
            <div className="lp-task" key={label}>
              <span
                className={"lp-task-check " + (i === 0 ? "lp-checked" : "")}
              >
                {i === 0 ? <Check size={14} /> : String(i + 1).padStart(2, "0")}
              </span>
              <div>
                <strong>{label}</strong>
                <small>{t.planMeta[i]}</small>
              </div>
              <span className="lp-task-meta">
                {i === 0 ? <Check size={16} /> : <ArrowRight size={16} />}
              </span>
            </div>
          ))}
        </div>
        <div className="lp-preview-footer">
          <span>
            <Clock size={14} />
            25 {t.minutes}
          </span>
          <span>{t.demoNote}</span>
        </div>
      </div>
    </ProductCard>
  );
}
export function DiagnosticPreview({ t }: { t: LandingCopy }) {
  return (
    <ProductCard className="lp-diagnostic-preview">
      <div className="lp-preview-content">
        <div className="lp-preview-top">
          <span className="lp-eyebrow">{t.diagnostic}</span>
          <BarChart3 size={18} />
        </div>
        <div className="lp-subjects">
          {t.subjects.map((s, i) => (
            <span className={i === 0 ? "lp-subject-selected" : ""} key={s}>
              {s}
            </span>
          ))}
        </div>
        <div className="lp-topic-list">
          {t.topics.map((label, i) => (
            <div className="lp-topic" key={label}>
              <div>
                <strong>{label}</strong>
                <span>{[48, 62, 84][i]}%</span>
              </div>
              <div className="lp-bar">
                <span
                  style={
                    {
                      "--lp-progress": `${[48, 62, 84][i]}%`,
                    } as React.CSSProperties
                  }
                />
              </div>
              <small className={i === 0 ? "lp-challenge" : ""}>
                {i === 2 ? t.good : t.needsPractice}
              </small>
            </div>
          ))}
        </div>
        <div className="lp-review-note">
          <span className="lp-icon-tile">
            <BookOpen size={18} />
          </span>
          <div>
            <strong>{t.review}</strong>
            <p>{t.reviewLine}</p>
          </div>
        </div>
        <small className="lp-disclaimer">{t.demoNote}</small>
      </div>
    </ProductCard>
  );
}
export function ProgressPreview({ t }: { t: LandingCopy }) {
  return (
    <ProductCard className="lp-progress-preview">
      <div className="lp-preview-content">
        <div className="lp-preview-top">
          <span className="lp-eyebrow">{t.score}</span>
          <ArrowUpRight size={18} />
        </div>
        <div className="lp-score">
          <strong>
            <NumberCounter value={86} />
            <small>/140</small>
          </strong>
          <span>{t.scoreChange}</span>
        </div>
        <p className="lp-muted">{t.scoreNote}</p>
        <div className="lp-chart" role="img" aria-label={t.chartLabel}>
          <div className="lp-chart-grid" />
          <svg viewBox="0 0 360 145" aria-hidden="true">
            <defs>
              <linearGradient id="lp-chart-fill" x1="0" y1="0" x2="0" y2="1">
                <stop stopColor="#65D6FF" stopOpacity=".22" />
                <stop offset="1" stopColor="#65D6FF" stopOpacity="0" />
              </linearGradient>
            </defs>
            <path
              d="M15 125L97 105L180 81L263 52L345 22V145H15Z"
              fill="url(#lp-chart-fill)"
            />
            <path
              d="M15 125L97 105L180 81L263 52L345 22"
              className="lp-chart-line"
            />
            {[
              [15, 125],
              [97, 105],
              [180, 81],
              [263, 52],
              [345, 22],
            ].map(([x, y], i) => (
              <g key={x}>
                <circle cx={x} cy={y} r="4" fill="#65D6FF" />
                <text x={x} y={y - 12} textAnchor="middle">
                  {[68, 72, 76, 81, 86][i]}
                </text>
              </g>
            ))}
          </svg>
        </div>
        <div className="lp-chart-labels">
          <span>{t.historyDates[0]}</span>
          <span>{t.historyDates[4]}</span>
        </div>
        <div className="lp-preview-footer">
          <span>{t.weekly}</span>
          <span>{t.demo}</span>
        </div>
      </div>
    </ProductCard>
  );
}
export function FlowPreview({ t }: { t: LandingCopy }) {
  return (
    <ProductCard className="lp-flow-preview">
      <div className="lp-preview-content">
        <div className="lp-flow-tabs">
          <strong>{t.flow}</strong>
          <span>{t.squad}</span>
          <span>FLOW</span>
        </div>
        <div className="lp-preview-top">
          <span className="lp-eyebrow">{t.flowSubject}</span>
          <span className="lp-icon-tile">
            <MessageCircle size={18} />
          </span>
        </div>
        <h3>{t.flowQuestion}</h3>
        <div className="lp-flow-answer">
          <span className="lp-task-check lp-checked">
            <Check size={14} />
          </span>
          <strong>36</strong>
        </div>
        <div className="lp-flow-explanation">
          <span className="lp-eyebrow">{t.explanation}</span>
          <p>{t.flowAnswer}</p>
        </div>
        <div className="lp-discussion">
          <span className="lp-avatar" aria-hidden="true">
            S
          </span>
          <div>
            <strong>{t.member}</strong>
            <p>{t.discussionText}</p>
          </div>
        </div>
        <small className="lp-disclaimer">{t.flowNote}</small>
      </div>
    </ProductCard>
  );
}
