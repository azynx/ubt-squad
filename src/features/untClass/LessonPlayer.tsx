import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Bell,
  Check,
  HelpCircle,
  Lightbulb,
  RefreshCw,
  X,
} from "lucide-react";
import { ChalkBoard, placeItems } from "./ChalkBoard";
import { ringBell } from "./bell";
import { countdown } from "./schedule";
import { subjectById } from "./classmates";
import type { BoardLesson, StepAnswers } from "./types";

const ASKS: {
  id: keyof StepAnswers;
  label: string;
  icon: typeof HelpCircle;
}[] = [
  { id: "why", label: "Бұл қайдан шықты?", icon: HelpCircle },
  { id: "again", label: "Басқаша түсіндір", icon: RefreshCw },
  { id: "example", label: "Мысал келтір", icon: Lightbulb },
];

interface LessonPlayerProps {
  lesson: BoardLesson;
  /** When the lesson belongs to the timetable, the bell rings at this time. */
  endsAt: number;
  onExit: () => void;
  onFinish: (right: number, total: number) => void;
}

export const LessonPlayer: React.FC<LessonPlayerProps> = ({
  lesson,
  endsAt,
  onExit,
  onFinish,
}) => {
  const [step, setStep] = useState(0);
  const [asked, setAsked] = useState<keyof StepAnswers | null>(null);
  const [picked, setPicked] = useState<number[]>([]);
  const [score, setScore] = useState({ right: 0, total: 0 });
  const [finished, setFinished] = useState(false);
  const [now, setNow] = useState(Date.now());
  const rang = useRef(Date.now() >= endsAt);
  const subject = subjectById(lesson.subject);
  const current = lesson.steps[step];

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!rang.current && now >= endsAt) {
      rang.current = true;
      ringBell();
    }
  }, [now, endsAt]);

  // The board page runs from the last wipe up to this step.
  const pageStart = useMemo(() => {
    for (let i = step; i >= 0; i--) if (lesson.steps[i].erase) return i;
    return 0;
  }, [lesson, step]);
  const { placed } = useMemo(
    () => placeItems(lesson.steps.slice(pageStart, step + 1), step - pageStart),
    [lesson, pageStart, step],
  );

  const check = current.check;
  const solved = !check || picked.some((i) => check.options[i]?.correct);
  const lastPick = picked.length ? picked[picked.length - 1] : null;

  const choose = (index: number) => {
    if (!check || solved || picked.includes(index)) return;
    setPicked((prev) => [...prev, index]);
    if (picked.length === 0)
      setScore((prev) => ({
        right: prev.right + (check.options[index].correct ? 1 : 0),
        total: prev.total + 1,
      }));
  };

  const next = () => {
    if (!solved) return;
    if (step === lesson.steps.length - 1) {
      setFinished(true);
      ringBell();
      onFinish(score.right, score.total);
      return;
    }
    setStep(step + 1);
    setAsked(null);
    setPicked([]);
  };

  const left = endsAt - now;
  const progress = ((step + (finished ? 1 : 0)) / lesson.steps.length) * 100;

  return (
    <section
      className="uc-lesson"
      style={
        {
          "--uc-a": subject.colors[0],
          "--uc-b": subject.colors[1],
        } as React.CSSProperties
      }
    >
      <header className="uc-lesson-head">
        <button
          type="button"
          className="uc-icon-btn"
          onClick={onExit}
          aria-label="Сабақтан шығу"
        >
          <ArrowLeft size={20} />
        </button>
        <div className="uc-lesson-name">
          <small>{subject.title}</small>
          <strong>{lesson.title}</strong>
        </div>
        <span
          className={`uc-timer${left <= 0 ? " is-over" : left < 120_000 ? " is-low" : ""}`}
          aria-label="Қоңырауға дейін"
        >
          <Bell size={14} />
          {left > 0 ? countdown(left) : "Қоңырау"}
        </span>
      </header>
      <div className="uc-progress" aria-hidden="true">
        <span style={{ width: `${progress}%` }} />
      </div>

      {left <= 0 && !finished && (
        <p className="uc-bell-note">
          Қоңырау соғылды. Сабақты аяқтап алып, үзіліске шық.
        </p>
      )}

      <div className="uc-stage">
        <ChalkBoard placed={placed} page={pageStart} />

        {finished ? (
          <div className="uc-finish">
            <span className="uc-finish-badge">
              <Check size={26} />
            </span>
            <h2>Сабақ аяқталды</h2>
            <p>
              {score.total > 0
                ? `Мұғалімнің сұрақтары: ${score.total}, бірінші реттен дұрыс: ${score.right}.`
                : "Барлық қадамды өттің."}
            </p>
            <button type="button" className="uc-primary" onClick={onExit}>
              Жалғастыру
              <ArrowRight size={18} />
            </button>
          </div>
        ) : (
          <div className="uc-desk">
            <div className="uc-teacher">
              <span className="uc-teacher-face" aria-hidden="true">
                М
              </span>
              <div className="uc-say">
                <small>Мұғалім</small>
                <p>{current.say}</p>
              </div>
            </div>

            {check && (
              <div className="uc-check">
                <p className="uc-check-q">{check.question}</p>
                <div className="uc-options">
                  {check.options.map((option, i) => {
                    const state = picked.includes(i)
                      ? option.correct
                        ? "right"
                        : "wrong"
                      : undefined;
                    return (
                      <button
                        key={option.text}
                        type="button"
                        className="uc-option"
                        data-state={state}
                        onClick={() => choose(i)}
                        disabled={solved && !state}
                      >
                        <span className="uc-option-mark">
                          {state === "right" ? (
                            <Check size={16} />
                          ) : state === "wrong" ? (
                            <X size={16} />
                          ) : (
                            String.fromCharCode(65 + i)
                          )}
                        </span>
                        {option.text}
                      </button>
                    );
                  })}
                </div>
                {lastPick !== null && (
                  <p
                    className="uc-reply"
                    data-ok={check.options[lastPick].correct ? "yes" : "no"}
                    role="status"
                  >
                    {check.options[lastPick].reply}
                  </p>
                )}
              </div>
            )}

            {current.ask && (
              <div
                className="uc-asks"
                role="group"
                aria-label="Мұғалімнен сұрау"
              >
                {ASKS.map(({ id, label, icon: Icon }) => (
                  <button
                    key={id}
                    type="button"
                    className="uc-ask"
                    aria-pressed={asked === id}
                    onClick={() => setAsked(asked === id ? null : id)}
                  >
                    <Icon size={15} />
                    {label}
                  </button>
                ))}
              </div>
            )}
            {current.ask && asked && (
              <div className="uc-answer" role="status">
                <small>{ASKS.find((a) => a.id === asked)?.label}</small>
                <p>{current.ask[asked]}</p>
              </div>
            )}

            <button
              type="button"
              className="uc-primary uc-next"
              onClick={next}
              disabled={!solved}
            >
              {step === lesson.steps.length - 1 ? "Сабақты аяқтау" : "Келесі"}
              <ArrowRight size={18} />
            </button>
          </div>
        )}
      </div>
    </section>
  );
};
