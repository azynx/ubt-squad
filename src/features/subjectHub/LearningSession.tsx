import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Check, RotateCcw } from "lucide-react";
import { ContentRenderer } from "./ContentRenderer";
import { gradeSubmission, isAssessment } from "./contentValidation";
import { actionLabels, tr } from "./copy";
import { FeedbackPanel } from "./StudioPresentation";
import type {
  HubLanguage,
  LearningSessionResult,
  LearningUnit,
  UnitSubmission,
} from "./types";

export function LearningSession({
  units,
  language,
  onFinish,
  onClose,
  subjectLabel,
  reviewMode = false,
}: {
  units: LearningUnit[];
  language: HubLanguage;
  onFinish: (result: LearningSessionResult) => Promise<void>;
  onClose: () => void;
  subjectLabel?: string;
  reviewMode?: boolean;
}) {
  const [sessionId] = useState(() => crypto.randomUUID()),
    [index, setIndex] = useState(0),
    [selected, setSelected] = useState<string[]>([]),
    [answerText, setAnswerText] = useState("");
  const [submissions, setSubmissions] = useState<
      Record<string, UnitSubmission>
    >({}),
    [visited, setVisited] = useState<Set<string>>(
      () => new Set(units[0] ? [units[0].id] : []),
    );
  const [saving, setSaving] = useState(false),
    [saved, setSaved] = useState(false),
    [error, setError] = useState(false);
  const start = useRef(performance.now()),
    alive = useRef(true),
    writing = useRef(false);
  const unit = units[index],
    answer = unit && submissions[unit.id];
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);
  // Reset draft input before the next unit paints, so a fast first selection
  // cannot be erased by a delayed passive effect from the unit transition.
  useLayoutEffect(() => {
    start.current = performance.now();
    setSelected(submissions[unit?.id]?.selected ?? []);
    setAnswerText(submissions[unit?.id]?.selected[0] ?? "");
    if (unit) setVisited((v) => new Set([...v, unit.id]));
  }, [unit?.id]);
  if (!unit)
    return (
      <section className="sh-panel">
        <p>{tr(language, "Материал жоқ.", "Материалов нет.")}</p>
        <button className="sh-button" onClick={onClose}>
          {tr(language, "Артқа", "Назад")}
        </button>
      </section>
    );
  const assessment = isAssessment(unit),
    complete = units.every((u) =>
      isAssessment(u) ? !!submissions[u.id] : visited.has(u.id),
    );
  const submit = () => {
    if (answer) return;
    const input = unit.contentType === "short_answer" ? [answerText] : selected;
    if (
      !input.length ||
      (unit.contentType === "short_answer" && !input[0].trim())
    )
      return;
    const response = {
      unitId: unit.id,
      selected: input,
      responseTimeMs: Math.max(0, performance.now() - start.current),
    };
    gradeSubmission(unit, response);
    setSubmissions((s) => ({ ...s, [unit.id]: response }));
  };
  const finish = async () => {
    if (!complete || writing.current || saved) return;
    writing.current = true;
    setSaving(true);
    setError(false);
    try {
      await onFinish({
        sessionId,
        unitIds: units.map((u) => u.id),
        submissions: Object.values(submissions),
      });
      if (alive.current) setSaved(true);
    } catch {
      if (alive.current) setError(true);
    } finally {
      writing.current = false;
      if (alive.current) setSaving(false);
    }
  };
  if (saved)
    return (
      <section
        className="sh-session sh-session-complete"
        aria-label={tr(language, "Сессия аяқталды", "Сессия завершена")}
      >
        <div className="sh-success-icon">
          <Check />
        </div>
        <span className="sh-kicker">{reviewMode ? "EDITORIAL TEST / needs_review" : "LEARNING EVIDENCE"}</span>
        <h2>{tr(language, "Сессия сақталды", "Сессия сохранена")}</h2>
        {!reviewMode && units.every((u) => u.action === "challenge") && (
          <p className="sh-challenge-receipt">
            {tr(
              language,
              "Challenge дәлелі тіркелді.",
              "Challenge evidence записано.",
            )}
          </p>
        )}
        <p>
          {tr(
            language,
            reviewMode ? "Редакциялық сынақ сақталды. Оқушы learningEvents, XP және mastery өзгермеді." : "Оқу әрекеттері аккаунтыңа жазылды. Бұл тақырыпты толық меңгердің деген белгі емес.",
            reviewMode ? "Редакционный тест сохранён. Ученические learningEvents, XP и mastery не изменены." : "Учебные действия записаны в аккаунт. Это не означает, что тема полностью освоена.",
          )}
        </p>
        <p className="sh-muted">
          {tr(
            language,
            reviewMode ? "Сынақ founder мақұлдауы немесе жариялау емес." : "Дәлел күйін нақты жауаптар, сұрақтардың әртүрлілігі және уақыт аралығы анықтайды.",
            reviewMode ? "Тест не является founder approval или публикацией." : "Состояние доказательств определяют реальные ответы, разнообразие вопросов и временные интервалы.",
          )}
        </p>
        <button className="sh-button sh-button-gold" onClick={onClose}>
          {tr(language, "Тақырыпқа оралу", "Вернуться к теме")} →
        </button>
      </section>
    );
  return (
    <section
      className={`sh-session ${unit.action === "challenge" ? "is-challenge" : ""}`}
      data-session-action={unit.action}
      aria-label={tr(language, "Оқу сессиясы", "Учебная сессия")}
    >
      <header className="sh-session-top">
        <button className="sh-text-button" disabled={saving} onClick={onClose}>
          <ArrowLeft size={16} />
          {tr(language, "Тақырып", "Тема")}
        </button>
        <span className="sh-focus-identity">
          {subjectLabel ?? "SQUAD"} /{" "}
          {unit.action === "challenge" ? "CHALLENGE" : "FOCUS MODE"}
        </span>
        <span>
          {index + 1} / {units.length}
        </span>
      </header>
      <progress
        aria-label={tr(language, "Сессия барысы", "Ход сессии")}
        value={index + 1}
        max={units.length}
      />
      <span className="sh-kicker">
        {unit.action.toUpperCase()} / {actionLabels[unit.action][language]}
      </span>
      {unit.action === "challenge" && (
        <p className="sh-challenge-meta">
          {unit.difficulty.toUpperCase()} · {unit.proofType.toUpperCase()}
        </p>
      )}
      <h2>{unit.content.title}</h2>
      <div
        className={`sh-task-layout ${unit.subjectId === "reading_literacy" && assessment ? "is-reading" : ""}`}
      >
        <div className="sh-task-content">
          <ContentRenderer
            unit={unit}
            language={language}
            showEvidence={!!answer}
          />
        </div>
        {assessment && (
          <div className="sh-question" data-testid="assessment">
            <h3>{unit.content.prompt}</h3>
            {unit.contentType === "short_answer" ? (
              <label>
                {tr(language, "Жауабың", "Твой ответ")}
                <input
                  className="sh-answer-input"
                  value={answerText}
                  onChange={(e) => setAnswerText(e.target.value)}
                  disabled={!!answer || saving}
                />
              </label>
            ) : (
              <fieldset disabled={!!answer || saving}>
                <legend className="sh-sr-only">{unit.content.prompt}</legend>
                {unit.content.options?.map((option) => (
                  <label
                    className={`sh-answer-option ${selected.includes(option.id) ? "is-selected" : ""}`}
                    key={option.id}
                  >
                    <input
                      type={
                        unit.contentType === "multi_select"
                          ? "checkbox"
                          : "radio"
                      }
                      name={unit.id}
                      value={option.id}
                      checked={selected.includes(option.id)}
                      onChange={() =>
                        setSelected((s) =>
                          unit.contentType === "multi_select"
                            ? s.includes(option.id)
                              ? s.filter((id) => id !== option.id)
                              : [...s, option.id]
                            : [option.id],
                        )
                      }
                    />
                    <span>{option.text}</span>
                  </label>
                ))}
              </fieldset>
            )}
            {!answer && (
              <button
                className="sh-button sh-button-gold"
                disabled={
                  saving ||
                  (unit.contentType === "short_answer"
                    ? !answerText.trim()
                    : !selected.length)
                }
                onClick={submit}
              >
                {tr(language, "Жауапты тексеру", "Проверить ответ")}
              </button>
            )}
            {answer && (
              <FeedbackPanel
                correct={gradeSubmission(unit, answer)}
                feedback={unit.content.feedback}
                mathReference={
                  unit.subjectId === "math"
                    ? unit.content.evidenceReference
                    : undefined
                }
                language={language}
              />
            )}
          </div>
        )}
      </div>
      {error && (
        <p role="alert" className="sh-alert">
          {tr(
            language,
            "Сессияны сақтау мүмкін болмады. Жауаптарың осы бетте сақталған. Қайта көр.",
            "Не удалось сохранить сессию. Ответы остаются на этой странице. Попробуй снова.",
          )}
        </p>
      )}
      <footer className="sh-session-footer">
        <button
          className="sh-button"
          disabled={index === 0 || saving}
          onClick={() => setIndex((i) => i - 1)}
        >
          <ArrowLeft size={16} />
          {tr(language, "Алдыңғы", "Назад")}
        </button>
        {index < units.length - 1 ? (
          <button
            className="sh-button sh-button-gold"
            disabled={saving || (assessment && !answer)}
            onClick={() => setIndex((i) => i + 1)}
          >
            {tr(language, "Келесі", "Далее")}
            <ArrowRight size={16} />
          </button>
        ) : (
          <button
            className="sh-button sh-button-gold"
            disabled={!complete || saving}
            onClick={finish}
          >
            {saving ? (
              tr(language, "Сақталуда…", "Сохраняем…")
            ) : error ? (
              <>
                <RotateCcw size={16} />
                {tr(language, "Қайта сақтау", "Повторить сохранение")}
              </>
            ) : (
              tr(language, "Сессияны аяқтау", "Завершить сессию")
            )}
          </button>
        )}
      </footer>
      <p className="sh-muted sh-small">
        {tr(
          language,
          reviewMode ? "Сессия аяқталғанда редакциялық сынақ қана сақталады. Оқушы деректері өзгермейді." : "Сессияны аяқтағанда ғана әрекеттер аккаунтыңа жазылады.",
          reviewMode ? "После завершения сохранится только редакционный тест. Данные ученика не изменятся." : "Действия записываются в аккаунт после завершения сессии.",
        )}
      </p>
    </section>
  );
}
