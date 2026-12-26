import { useEffect, useRef, useState } from "react";
import { useApp } from "../../context/AppContext";
import {
  configuration,
  STUDY_CONFIGURATIONS,
  studySubject,
} from "../../data/study/subjectCatalog";
import {
  selectedStudySubjects,
  studyDate,
} from "../../services/studyPlanEngine";
import type { StudyProfile } from "../../types/study";
import "./study.css";

export function StudyOnboardingGate() {
  const app = useApp();
  const uid = app.firebaseUser?.uid;
  const [dismissed, setDismissed] = useState<string | null>(null);
  const [language, setLanguage] = useState<"kk" | "ru">(() => {
    try {
      return localStorage.getItem("ubt_landing_language") === "ru"
        ? "ru"
        : "kk";
    } catch {
      return "kk";
    }
  });
  let deferred = false;
  try {
    deferred =
      !!uid && sessionStorage.getItem("study-dismissed:" + uid) === "1";
  } catch {
    /* In-memory dismissal still works when Safari storage is unavailable. */
  }
  if (!uid || !app.isAuthenticated || app.authLoading) return null;
  if (app.studyOnboardingOpen)
    return <StudyOnboarding key={uid} onDeferred={() => setDismissed(uid)} />;
  // Home owns its permanent setup card; other screens keep the dismissible invitation.
  if (app.activeTab === 'dashboard') return null;
  // Only the acknowledged private-document result can establish absence.
  if (
    !app.studyProfileReady ||
    app.studyProfile ||
    dismissed === uid ||
    deferred
  )
    return null;
  const t = (kk: string, ru: string) => (language === "ru" ? ru : kk);
  const later = () => {
    setDismissed(uid);
    try {
      sessionStorage.setItem("study-dismissed:" + uid, "1");
    } catch {
      /* No account data is changed. */
    }
  };
  return (
    <aside
      className="study-ui study-invitation"
      aria-labelledby="study-invite-title"
      lang={language}
    >
      <div className="study-row">
        <span className="study-kicker">SQUAD · PERSONAL PLAN</span>
        <div className="study-language">
          <button
            aria-pressed={language === "kk"}
            onClick={() => setLanguage("kk")}
          >
            KAZ
          </button>
          <button
            aria-pressed={language === "ru"}
            onClick={() => setLanguage("ru")}
          >
            RU
          </button>
        </div>
      </div>
      <h2 id="study-invite-title">
        {t("Жеке жоспарыңды баптайық", "Настроим твой личный план")}
      </h2>
      <p className="study-muted">
        {t(
          "2 минут • кейін өзгертуге болады",
          "2 минуты • можно изменить позже",
        )}
      </p>
      <div className="study-task-actions">
        <button className="study-primary" onClick={app.openStudyOnboarding}>
          {t("Жоспарды баптау", "Настроить план")} →
        </button>
        <button onClick={later}>{t("Кейінірек", "Позже")}</button>
      </div>
    </aside>
  );
}

function StudyOnboarding({ onDeferred }: { onDeferred: () => void }) {
  const app = useApp(),
    uid = app.firebaseUser!.uid;
  const [draft, setDraft] = useState<StudyProfile>(
    () =>
      app.studyProfile || {
        version: 1,
        userId: uid,
        language:
          localStorage.getItem("ubt_landing_language") === "ru" ? "ru" : "kk",
        configurationId: "standard",
        targetScore: 120,
        examDate: "",
        studyDaysPerWeek: 5,
        availableMinutesPerDay: 30,
        profileSubjectIds: [],
        selfAssessedLevels: {},
        updatedAt: "",
      },
  );
  const [step, setStep] = useState(0),
    [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  const ru = draft.language === "ru",
    t = (kk: string, ruText: string) => (ru ? ruText : kk);
  const config = configuration(draft.configurationId)!;
  const ids = selectedStudySubjects(draft),
    last =
      6 + config.mandatorySubjectIds.length + config.profilePairs[0].length;
  const change = (patch: Partial<StudyProfile>) => {
    setError("");
    setDraft((p) => ({ ...p, ...patch }));
  };
  const close = () => {
    onDeferred();
    try {
      sessionStorage.setItem("study-dismissed:" + uid, "1");
    } catch {
      /* Optional setup never requires persistent browser storage. */
    }
    app.closeStudyOnboarding();
  };
  useEffect(() => {
    dialog.current?.showModal();
    return () => dialog.current?.close();
  }, []);
  useEffect(() => {
    const heading = dialog.current?.querySelector<HTMLElement>("h2");
    if (heading) {
      heading.tabIndex = -1;
      heading.focus();
    }
  }, [step]);
  const valid =
    step === 0
      ? true
      : step === 1
        ? Number.isInteger(draft.targetScore) &&
          draft.targetScore >= 1 &&
          draft.targetScore <= config.maxScore
        : step === 2
          ? draft.examDate > studyDate()
          : step === 3
            ? draft.studyDaysPerWeek >= 1 && draft.studyDaysPerWeek <= 7
            : step === 4
              ? draft.availableMinutesPerDay >= 5 &&
                draft.availableMinutesPerDay <= 240
              : step === 5
                ? config.profilePairs.some(
                    (p) =>
                      p.length === draft.profileSubjectIds.length &&
                      p.every((id) => draft.profileSubjectIds.includes(id)),
                  )
                : true;
  const submit = async () => {
    if (!valid) return;
    if (step < last) {
      setStep((s) => s + 1);
      return;
    }
    setBusy(true);
    setError("");
    try {
      await app.saveStudyProfile({
        ...draft,
        selfAssessedLevels: Object.fromEntries(
          Object.entries(draft.selfAssessedLevels).filter(([id]) =>
            ids.includes(id),
          ),
        ),
      });
    } catch {
      setError(
        t("Жоспарды сақтау мүмкін болмады. Қайта көріңіз.",
          "Не удалось сохранить план. Попробуйте ещё раз."),
      );
    } finally {
      setBusy(false);
    }
  };
  return (
    <dialog
      ref={dialog}
      className="study-dialog study-ui"
      onCancel={(e) => {
        e.preventDefault();
        if (!busy) close();
      }}
      aria-labelledby="study-question"
    >
      <header>
        <span>UBT SQUAD · {t("ЖЕКЕ ЖОСПАР", "ЛИЧНЫЙ ПЛАН")}</span>
        <button
          disabled={busy}
          onClick={close}
          aria-label={t("Жабу", "Закрыть")}
        >
          ×
        </button>
      </header>
      <div className="study-language">
        <button aria-pressed={!ru} onClick={() => change({ language: "kk" })}>
          KAZ
        </button>
        <button aria-pressed={ru} onClick={() => change({ language: "ru" })}>
          RU
        </button>
      </div>
      <p className="study-muted">
        {step + 1} / {last + 1}
      </p>
      <progress
        max={last + 1}
        value={step + 1}
        aria-label={t("Баптау барысы", "Прогресс настройки")}
      />
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void submit();
        }}
      >
        {step === 0 && (
          <>
            <h2 id="study-question">
              {t(
                "Қай ҰБТ форматына дайындаласың?",
                "К какому формату ЕНТ готовишься?",
              )}
            </h2>
            <div className="study-options">
              {STUDY_CONFIGURATIONS.map((c) => (
                <button
                  type="button"
                  key={c.id}
                  aria-pressed={c.id === draft.configurationId}
                  onClick={() =>
                    change({
                      configurationId: c.id,
                      targetScore: Math.min(draft.targetScore, c.maxScore),
                      profileSubjectIds:
                        c.profilePairs.length === 1 ? c.profilePairs[0] : [],
                      selfAssessedLevels: {},
                    })
                  }
                >
                  {c.name[draft.language]}
                </button>
              ))}
            </div>
          </>
        )}
        {step === 1 && (
          <>
            <h2 id="study-question">
              {t("Мақсатты балың қанша?", "Какой твой целевой балл?")}
            </h2>
            <label>
              {t("Сенің мақсатың", "Твоя цель")}
              <input
                autoFocus
                type="number"
                min={1}
                max={config.maxScore}
                value={draft.targetScore}
                onChange={(e) =>
                  change({ targetScore: Number(e.target.value) })
                }
              />
            </label>
            <p className="study-muted">
              {t(
                "Бұл — сенің мақсатың. Болжам емес.",
                "Это твоя цель, а не прогноз.",
              )}{" "}
              / {config.maxScore}
            </p>
          </>
        )}
        {step === 2 && (
          <>
            <h2 id="study-question">
              {t("Емтиханды қашан тапсырасың?", "Когда сдаёшь экзамен?")}
            </h2>
            <label>
              {t("Емтихан күні", "Дата экзамена")}
              <input
                autoFocus
                type="date"
                min={studyDate()}
                value={draft.examDate}
                onChange={(e) => change({ examDate: e.target.value })}
              />
            </label>
          </>
        )}
        {step === 3 && (
          <>
            <h2 id="study-question">
              {t("Аптасына неше күн оқисың?", "Сколько дней в неделю учишься?")}
            </h2>
            <label>
              {t("Күн саны", "Количество дней")}
              <input
                autoFocus
                type="number"
                min={1}
                max={7}
                value={draft.studyDaysPerWeek}
                onChange={(e) =>
                  change({ studyDaysPerWeek: Number(e.target.value) })
                }
              />
            </label>
          </>
        )}
        {step === 4 && (
          <>
            <h2 id="study-question">
              {t(
                "Күніне қанша минут бөле аласың?",
                "Сколько минут в день можешь выделить?",
              )}
            </h2>
            <label>
              {t("Минут", "Минут")}
              <input
                autoFocus
                type="number"
                min={5}
                max={240}
                value={draft.availableMinutesPerDay}
                onChange={(e) =>
                  change({ availableMinutesPerDay: Number(e.target.value) })
                }
              />
            </label>
            <p className="study-muted">
              {t("Жоспар осы уақыттан аспайды.", "План не превысит это время.")}
            </p>
          </>
        )}
        {step === 5 && (
          <>
            <h2 id="study-question">
              {t(
                "Бейіндік пәндерің қандай?",
                "Какие у тебя профильные предметы?",
              )}
            </h2>
            <div className="study-options">
              {config.profilePairs.map((pair) => (
                <button
                  type="button"
                  key={pair.join(":")}
                  aria-pressed={
                    pair.join(":") === draft.profileSubjectIds.join(":")
                  }
                  onClick={() => change({ profileSubjectIds: pair })}
                >
                  {pair
                    .map((id) => studySubject(id)!.name[draft.language])
                    .join(" + ")}
                </button>
              ))}
            </div>
            <p className="study-muted">
              {t(
                "Міндетті пәндер автоматты түрде қосылады:",
                "Обязательные предметы добавятся автоматически:",
              )}{" "}
              {config.mandatorySubjectIds
                .map((id) => studySubject(id)!.name[draft.language])
                .join(", ") || "—"}
            </p>
          </>
        )}
        {step >= 6 && step < last && (
          <>
            <h2 id="study-question">
              {studySubject(ids[step - 6])!.name[draft.language]}
            </h2>
            <p>
              {t(
                "Өз деңгейіңді қалай бағалайсың? (Міндетті емес)",
                "Как оцениваешь свой уровень? (Необязательно)",
              )}
            </p>
            <div className="study-options">
              {(["beginner", "intermediate", "confident", "skip"] as const).map(
                (level, i) => (
                  <button
                    key={level}
                    type="button"
                    aria-pressed={
                      level === "skip"
                        ? !draft.selfAssessedLevels[ids[step - 6]]
                        : draft.selfAssessedLevels[ids[step - 6]] === level
                    }
                    onClick={() => {
                      const levels = { ...draft.selfAssessedLevels };
                      if (level === "skip") delete levels[ids[step - 6]];
                      else levels[ids[step - 6]] = level;
                      change({ selfAssessedLevels: levels });
                    }}
                  >
                    {
                      [
                        t("Бастапқы", "Начальный"),
                        t("Орташа", "Средний"),
                        t("Сенімді", "Уверенный"),
                        t("Әзірше білмеймін", "Пока не знаю"),
                      ][i]
                    }
                  </button>
                ),
              )}
            </div>
            <p className="study-muted">
              {t(
                "Бұл өзіндік бағалау, диагностика емес.",
                "Это самооценка, а не диагностика.",
              )}
            </p>
          </>
        )}
        {step === last && (
          <>
            <h2 id="study-question">
              {t("Бастапқы жоспар дайын", "Начальный план готов")}
            </h2>
            <p>
              {ids
                .map((id) => studySubject(id)!.name[draft.language])
                .join(" · ")}
            </p>
            <p>
              {draft.availableMinutesPerDay} {t("минут", "минут")} ·{" "}
              {draft.studyDaysPerWeek} {t("күн / апта", "дней / неделю")} ·{" "}
              {draft.examDate}
            </p>
            <p className="study-muted">
              {t(
                "Алғашқы жоспар сенің таңдауыңа негізделеді. Нақты жауаптар жиналғанда ғана тақырыптарға қосымша уақыт бөлінеді.",
                "Первый план основан на твоих настройках. Дополнительное время темам выделится только после накопления реальных ответов.",
              )}
            </p>
          </>
        )}
        {error && (
          <p role="alert" className="study-error">
            {error}
          </p>
        )}
        <footer>
          <button
            type="button"
            disabled={busy}
            onClick={() => (step ? setStep((s) => s - 1) : close())}
          >
            {step ? t("Артқа", "Назад") : t("Кейінірек", "Позже")}
          </button>
          <button
            className="study-primary"
            disabled={!valid || busy}
            type="submit"
          >
            {busy
              ? t("Сақталуда…", "Сохранение…")
              : step === last
                ? t("Жоспарды сақтау", "Сохранить план")
                : t("Жалғастыру", "Продолжить")}{" "}
            →
          </button>
        </footer>
      </form>
    </dialog>
  );
}
