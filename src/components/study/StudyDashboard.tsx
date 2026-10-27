import { useApp } from "../../context/AppContext";
import { studySubject } from "../../data/study/subjectCatalog";
import { relevantMockScores } from "../../services/studyPlanEngine";
import { DashboardHome } from "./DashboardHome";
import { useShellLanguage } from "../shell/navigation";
import { Doodle } from "../../design/Doodle";
import "./study.css";
import "./dashboard.css";

// Kazakh locale data is missing in some browsers (Intl falls back to "M10"),
// so the Kazakh date is spelled out explicitly.
const KK_WEEKDAYS = ["Жексенбі", "Дүйсенбі", "Сейсенбі", "Сәрсенбі", "Бейсенбі", "Жұма", "Сенбі"];
const KK_MONTHS = ["қаңтар", "ақпан", "наурыз", "сәуір", "мамыр", "маусым", "шілде", "тамыз", "қыркүйек", "қазан", "қараша", "желтоқсан"];
function formatToday(language: "kk" | "ru") {
  const now = new Date();
  if (language === "ru") {
    return new Intl.DateTimeFormat("ru-RU", { weekday: "long", day: "numeric", month: "long" }).format(now);
  }
  return `${KK_WEEKDAYS[now.getDay()]}, ${now.getDate()} ${KK_MONTHS[now.getMonth()]}`;
}
/** Digits in exam-sheet boxes, like the ID fields on a real answer sheet. */
function BoxedNumber({ value, min = 2 }: { value: number; min?: number }) {
  const digits = String(Math.max(0, Math.floor(value))).padStart(min, "0").split("");
  return (
    <span className="db-boxes b-num" aria-hidden="true">
      {digits.map((d, i) => (
        <span key={i}>{d}</span>
      ))}
    </span>
  );
}

export function StudyDashboard({ analyticsOnly = false }: { analyticsOnly?: boolean }) {
  const app = useApp();
  const profile = app.studyProfile;
  const [language] = useShellLanguage();
  const t = (kk: string, ru: string) => (language === "ru" ? ru : kk);
  const missing = t("Дерек жеткіліксіз", "Недостаточно данных");
  const strength: Record<string, string> = {
    no_data: missing,
    insufficient: missing,
    preliminary: t("Алдын ала байқау", "Предварительное наблюдение"),
    stronger: t("Көбірек дерекке негізделген", "Основано на большем объёме данных"),
  };
  const names = (id: string) => studySubject(id)?.name[language] || id;
  // AppContext does not currently provide these handlers (pre-existing gap, see
  // docs/redesign/README.md). Controls are only rendered when they can act.
  const context = app as typeof app & { openStudyOnboarding?: () => void; reloadStudy?: () => void };
  const openPlan = typeof context.openStudyOnboarding === "function" ? context.openStudyOnboarding : undefined;
  const reloadStudy = typeof context.reloadStudy === "function" ? context.reloadStudy : undefined;
  const snapshot = app.studySnapshot as { mockScores: any[]; partial?: boolean };
  const evidenceReady = !app.studyLoading && !app.studyError;
  const latest = evidenceReady
    ? relevantMockScores((app.studySnapshot as { mockScores: any[] }).mockScores, app.studyAnalytics.map((s: any) => s.subjectId))[0]
    : undefined;

  // Real values only: an unknown or zero streak/XP is shown as 0, never padded.
  const streak = app.currentUser?.streak ?? 0;
  const xp = app.currentUser?.xp ?? 0;
  const today = app.currentUser?.questionsToday ?? 0;
  const target = app.currentUser?.targetToday ?? 0;
  const firstName = app.currentUser?.name?.trim();
  const dateLabel = formatToday(language);

  return (
    <div className="db" lang={language}>
      <header className="db-head">
        <div className="db-head-copy">
          <p className="b-kicker db-date">{dateLabel}</p>
          <h1 className="b-display db-title">
            {analyticsOnly ? (
              t("Нақты прогрессің.", "Твой реальный прогресс.")
            ) : (
              <>
                {t("Сәлем", "Привет")}
                {firstName ? (
                  <>
                    ,{" "}
                    <span className="b-hl b-hl--yellow b-hl--sweep">{firstName}</span>
                  </>
                ) : null}
                .
                <span className="db-title-sub">{t("Бүгінгі бланкің дайын.", "Твой бланк на сегодня готов.")}</span>
              </>
            )}
          </h1>
          <p className="db-lead">
            {profile
              ? [
                  profile.targetScore && `${t("Мақсат", "Цель")}: ${profile.targetScore}`,
                  profile.examDate,
                  profile.availableMinutesPerDay && `${profile.availableMinutesPerDay} ${t("мин / күн", "мин / день")}`,
                  profile.studyDaysPerWeek && `${profile.studyDaysPerWeek} ${t("күн / апта", "дней / неделю")}`,
                ]
                  .filter(Boolean)
                  .join(" · ")
              : t(
                  "Жеке жоспар әлі бапталмаған: пәндеріңді, ҰБТ мақсатыңды және бос уақытыңды таңда.",
                  "Личный план ещё не настроен: выбери предметы, цель ЕНТ и свободное время.",
                )}
          </p>
          <div className="db-head-actions">
            {openPlan && (
              <button type="button" className="b-btn b-btn--sm" onClick={openPlan}>
                {profile ? t("Жоспарды баптау", "Настроить план") : t("2 минутта баптау", "Настроить за 2 минуты")}
              </button>
            )}
            {!analyticsOnly && (
              <button type="button" className="b-btn b-btn--sm b-btn--ghost" onClick={() => app.setActiveTab("knowledge_map")}>
                {t("Білім картасы", "Карта знаний")}
              </button>
            )}
          </div>
        </div>

        <span className="b-note db-note-hand" aria-hidden="true">
          {t("бүгін бір белгі де жетеді", "сегодня хватит и одной отметки")}
          <Doodle shape="arrow-down" size={24} color="var(--b-yellow)" />
        </span>
        <dl className="db-stats" aria-label={t("Бүгінгі көрсеткіштер", "Показатели сегодня")}>
          <div className="db-stat">
            <dt>{t("Күн қатарынан", "Дней подряд")}</dt>
            <dd>
              <BoxedNumber value={streak} />
              <span className="b-visually-hidden">{streak}</span>
            </dd>
          </div>
          <div className="db-stat">
            <dt>XP</dt>
            <dd>
              <BoxedNumber value={xp} min={4} />
              <span className="b-visually-hidden">{xp}</span>
            </dd>
          </div>
          <div className="db-stat db-stat--wide">
            <dt>{t("Бүгінгі сұрақтар", "Вопросы сегодня")}</dt>
            <dd>
              <span className="db-today b-num">
                <strong>{today}</strong>
                {target > 0 && <span> / {target}</span>}
              </span>
              {target > 0 && (
                <span className="db-meter" aria-hidden="true">
                  <span style={{ width: `${Math.min(100, (today / target) * 100)}%` }} />
                </span>
              )}
            </dd>
          </div>
          <div className="db-stat db-stat--wide db-mission">
            <dt>{t("Күн мақсаты", "Цель дня")}</dt>
            <dd>
              <span className="b-bubble" data-state={app.dailyMission?.completed ? "filled" : "empty"} aria-hidden="true" />
              {app.dailyMission?.completed
                ? t("Орындалды", "Выполнена")
                : t("1 жаттығу аяқта", "Заверши 1 занятие")}
              {evidenceReady && app.dailyMission?.completed && (
                <button type="button" className="db-link" onClick={() => void app.completeDailyMission()}>
                  {t("Сыйлықты алу", "Забрать награду")}
                </button>
              )}
            </dd>
          </div>
        </dl>
      </header>

      {app.studyLoading && (
        <p role="status" className="db-note">
          {t("Жеке оқу деректері жүктелуде. Оқуды жалғастыра бер.", "Личные учебные данные загружаются. Продолжай учиться.")}
        </p>
      )}
      {app.studyError && (
        <aside className="db-note db-note--error" aria-label={t("Жеке оқу деректері", "Личные учебные данные")}>
          <p role="alert">
            {t("Жеке оқу деректері уақытша қолжетімсіз.", "Личные учебные данные временно недоступны.")} {app.studyError}
          </p>
          {reloadStudy && (
            <button type="button" className="db-link" onClick={reloadStudy}>
              {t("Қайта көру", "Повторить")}
            </button>
          )}
        </aside>
      )}
      {evidenceReady && snapshot.partial && (
        <p className="db-note db-note--warn">
          {t(
            "Көрсеткіштер жүктелген жауаптарға ғана негізделген. Толық тарих қолжетімсіз: тренд көрсетілмейді.",
            "Показатели основаны только на загруженных ответах. Полная история недоступна: тренд не показывается.",
          )}
        </p>
      )}

      {!analyticsOnly && <DashboardHome key={app.firebaseUser?.uid || "guest"} language={language} />}

      {evidenceReady && (analyticsOnly || (!!profile && app.studyAnalytics.some((s: any) => s.attempts > 0))) && (
        <section className="db-section" aria-labelledby="db-analytics-title">
          <div className="db-section-head">
            <p className="b-kicker">{t("Өз жауаптарыңнан", "Из твоих ответов")}</p>
            <h2 id="db-analytics-title" className="db-h2">
              {t("Тек сенің пәндерің", "Только твои предметы")}
            </h2>
          </div>
          {app.studyAnalytics.filter((s: any) => analyticsOnly || s.attempts > 0).length === 0 && (
            <p className="db-empty">
              {t(
                "Әзірге жауап жоқ. Алғашқы жаттығудан кейін мұнда нақты көрсеткіштер пайда болады.",
                "Ответов пока нет. После первой практики здесь появятся реальные показатели.",
              )}
            </p>
          )}
          <div className="db-analytics">
            {app.studyAnalytics
              .filter((s: any) => analyticsOnly || s.attempts > 0)
              .map((s: any) => (
                <article className="db-card" key={s.subjectId}>
                  <h3>{names(s.subjectId)}</h3>
                  <p className="db-muted">
                    {strength[s.evidence] || missing}
                    {!s.questionBankAvailable && ` · ${t("Сұрақ банкі жоқ", "Банк вопросов недоступен")}`}
                  </p>
                  {s.attempts > 0 ? (
                    <dl className="db-metrics">
                      <div>
                        <dt>{t("Жауаптар", "Ответы")}</dt>
                        <dd className="b-num">{s.attempts}</dd>
                      </div>
                      <div>
                        <dt>{t("Дұрыс", "Верно")}</dt>
                        <dd className="b-num">{s.correctCount}</dd>
                      </div>
                      <div>
                        <dt>{t("Дәлдік", "Точность")}</dt>
                        <dd className="b-num">{s.accuracy === null ? missing : `${s.accuracy}%`}</dd>
                      </div>
                      <div>
                        <dt>{t("Орташа уақыт", "Среднее время")}</dt>
                        <dd className="b-num">
                          {s.averageResponseTimeMs === null ? missing : `${(s.averageResponseTimeMs / 1000).toFixed(1)} ${t("сек", "сек")}`}
                        </dd>
                      </div>
                      <div>
                        <dt>{t("Қайталанған қателер", "Повторные ошибки")}</dt>
                        <dd className="b-num">{s.recurringMistakes}</dd>
                      </div>
                      <div>
                        <dt>{t("Соңғы 5 / алдыңғы 5", "Последние 5 / предыдущие 5")}</dt>
                        <dd className="b-num">
                          {s.recentTrend === null ? missing : `${s.recentTrend > 0 ? "+" : ""}${s.recentTrend} ${t("п.т.", "п.п.")}`}
                        </dd>
                      </div>
                    </dl>
                  ) : (
                    <p className="db-muted">
                      {s.questionBankAvailable
                        ? t("Алғашқы жауаптарыңнан кейін нақты көрсеткіштер пайда болады.", "Реальные показатели появятся после твоих первых ответов.")
                        : t(
                            "Жауаптар әлі жоқ. Өз материалыңмен оқи аласың; оқу уақыты білім деңгейін анықтамайды.",
                            "Ответов пока нет. Можно заниматься по своему материалу; время занятий не определяет уровень знаний.",
                          )}
                    </p>
                  )}
                  {s.topics?.length > 0 && (
                    <details className="db-topics">
                      <summary>{t("Тақырыптар бойынша", "По темам")}</summary>
                      <ul>
                        {s.topics.map((topic: any) => (
                          <li key={topic.topicId}>
                            <span>{topic.topicName}</span>
                            <span className="b-num">
                              {topic.attempts} {t("жауап", "ответов")} · {topic.accuracy}%
                            </span>
                            <small>
                              {strength[topic.evidence] || missing}
                              {topic.needsPractice ? ` · ${t("Қайталау ұсынылады", "Рекомендуется повторение")}` : ""}
                            </small>
                          </li>
                        ))}
                      </ul>
                    </details>
                  )}
                </article>
              ))}
          </div>
        </section>
      )}

      {evidenceReady && (analyticsOnly || (!!profile && !!latest)) && (
        <section className="db-card db-mock" aria-labelledby="db-mock-title">
          <h2 id="db-mock-title" className="db-h3">
            {t("Mock ҰБТ нәтижесі", "Результат Mock ЕНТ")}
          </h2>
          {latest ? (
            <>
              <p className="db-mock-score b-num">
                <strong>{latest.score}</strong> / {latest.maxScore}
              </p>
              <p className="db-muted">
                {t("Соңғы аяқталған Mock UNT. Бұл болжам емес.", "Последний завершённый Mock UNT. Это не прогноз.")}{" "}
                {new Date(latest.completedAt).toLocaleDateString()}
              </p>
            </>
          ) : (
            <p className="db-muted">{t("Болжам жасауға дерек жеткіліксіз.", "Недостаточно данных для прогноза.")}</p>
          )}
          <button type="button" className="b-btn b-btn--sm b-btn--ghost" onClick={() => app.setActiveTab("mock_unt")}>
            {t("Mock UNT ашу", "Открыть Mock UNT")}
          </button>
        </section>
      )}
    </div>
  );
}
