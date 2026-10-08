import { useEffect, useRef, useState } from "react";
import { useApp } from "../../context/AppContext";
import { studySubject } from "../../data/study/subjectCatalog";
import { buildStudyWeek, relevantMockScores } from "../../services/studyPlanEngine";
import { DashboardHome } from './DashboardHome';
import { QuizModal } from "../QuizModal";
import { Flame, Zap, Target, Sparkles, Clock, CheckCircle2 } from "lucide-react";
import "./study.css";

export function StudyDashboard({
  analyticsOnly = false,
}: {
  analyticsOnly?: boolean;
}) {
  const app = useApp(),
    profile = app.studyProfile;
  const [language, setLanguage] = useState<"kk" | "ru">(
    profile?.language ||
      (localStorage.getItem("ubt_landing_language") === "ru" ? "ru" : "kk"),
  );
  const [practice, setPractice] = useState<string | null>(null),
    [timer, setTimer] = useState<string | null>(null);
  useEffect(() => {
    setPractice(null);
    setTimer(null);
  }, [app.firebaseUser?.uid]);
  useEffect(() => {
    if (profile) setLanguage(profile.language);
  }, [profile?.language]);
  const t = (kk: string, ru: string) => (language === "ru" ? ru : kk);
  const missing = t("Дерек жеткіліксіз", "Недостаточно данных");
  const strength = {
    no_data: missing,
    insufficient: missing,
    preliminary: t("Алдын ала байқау", "Предварительное наблюдение"),
    stronger: t(
      "Көбірек дерекке негізделген",
      "Основано на большем объёме данных",
    ),
  };
  const names = (id: string) => studySubject(id)?.name[language] || id;
  const evidenceReady = !app.studyLoading && !app.studyError;
  const latest = evidenceReady ? relevantMockScores(
    app.studySnapshot.mockScores,
    app.studyAnalytics.map((s) => s.subjectId),
  )[0] : undefined;
  // A verified profile is enough for an initial plan, even if evidence is unavailable.
  const week = profile ? (evidenceReady ? app.studyWeek : buildStudyWeek(profile, [])) : [];
  const today = week[0];
  const subjectQuestions = practice
    ? app.questions.filter(
        (q) =>
          q.subjectId === (practice === "math_literacy" ? "math" : practice) ||
          q.subjectId === practice,
      )
    : [];
  const practiceTask = today?.tasks.find((task) => task.subjectId === practice);
  const topicQuestions = practiceTask?.topicId
    ? subjectQuestions.filter(
        (q) =>
          q.topic === practiceTask.topicId ||
          q.topic === practiceTask.topicName ||
          q.sourceTopic === practiceTask.topicId,
      )
    : [];
  const questions = topicQuestions.length ? topicQuestions : subjectQuestions;
  return (
    <main className="study-ui study-page">
      <section className="study-hero">
        <div className="study-hero-ambient" aria-hidden="true" />
        <div className="study-row study-hero-topbar">
          <div className="study-hero-brand">
            <span className="study-brand-badge">UBT</span>
            <span className="study-kicker">
              UBT SQUAD · {t("СЕНІҢ БАҒЫТЫҢ", "ТВОЁ НАПРАВЛЕНИЕ")}
            </span>
          </div>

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

        {/* Motivational HUD Pills */}
        <div className="study-hero-hud">
          <div className="study-hud-item">
            <Flame className="w-4 h-4 text-amber-400 shrink-0" />
            <span className="study-hud-val">{app.currentUser?.streak || 1}</span>
            <span className="study-hud-label">{t("күн қатарынан", "дней подряд")}</span>
          </div>

          <div className="study-hud-item">
            <Zap className="w-4 h-4 text-amber-300 shrink-0" />
            <span className="study-hud-val">{app.currentUser?.xp || 750}</span>
            <span className="study-hud-label">XP</span>
          </div>

          <div className="study-hud-item">
            <Target className="w-4 h-4 text-sky-400 shrink-0" />
            <span className="study-hud-label">
              {app.dailyMission?.completed
                ? t("Күн мақсаты орындалды ✓", "Цель дня выполнена ✓")
                : t("Күн мақсаты: 1 жаттығу", "Цель дня: 1 занятие")}
            </span>
          </div>
        </div>

        <div className="study-hero-main-content">
          {app.currentUser?.name && (
            <div className="study-hero-greeting">
              <span>{t("Сәлем", "Привет")}, {app.currentUser.name} 👋</span>
            </div>
          )}

          <h1>
            {analyticsOnly
              ? t("Нақты прогрессің", "Твой реальный прогресс")
              : t(
                  "Кішкентай қадам. Нақты нәтиже.",
                  "Небольшой шаг. Реальный результат.",
                )}
          </h1>

          {!profile && !analyticsOnly && <h2>{t('Жеке жоспарыңды бапта', 'Настрой свой личный план')}</h2>}

          <p>
            {profile
              ? `${t("Мақсат", "Цель")}: ${profile.targetScore} · ${profile.examDate} · ${profile.availableMinutesPerDay} ${t("мин / күн", "мин / день")} · ${profile.studyDaysPerWeek} ${t('күн / апта', 'дней / неделю')}`
              : t(
                  "Пәндеріңді, ҰБТ мақсатыңды және бос уақытыңды таңда.",
                  "Выбери предметы, цель ЕНТ и свободное время.",
                )}
          </p>

          <div className="study-hero-actions">
            {!analyticsOnly && <button onClick={()=>app.setActiveTab('knowledge_map')}>{t('Білім картаң →','Твоя карта знаний →')}</button>}
            <button className="study-primary" onClick={app.openStudyOnboarding}>
              {profile ? t("Жоспарды баптау", "Настроить план") : t('2 минутта баптау', 'Настроить за 2 минуты')} →
            </button>
          </div>
        </div>
      </section>
      {app.studyLoading && <p role="status" className="study-muted">{t('Жеке оқу деректері жүктелуде. Оқуды жалғастыра бер.', 'Личные учебные данные загружаются. Продолжай учиться.')}</p>}
      {app.studyError && <aside className="study-error" aria-label={t('Жеке оқу деректері', 'Личные учебные данные')}>
        <p role="alert">{t('Жеке оқу деректері уақытша қолжетімсіз.', 'Личные учебные данные временно недоступны.')} {app.studyError}</p>
        <button onClick={app.reloadStudy}>{t('Қайта көру', 'Повторить')}</button>
      </aside>}
      {evidenceReady && app.studySnapshot.partial && (
        <p className="study-error">
          {t(
            "Көрсеткіштер жүктелген жауаптарға ғана негізделген. Толық тарих қолжетімсіз: тренд көрсетілмейді.",
            "Показатели основаны только на загруженных ответах. Полная история недоступна: тренд не показывается.",
          )}
        </p>
      )}
      {!analyticsOnly && profile && (
        <section aria-labelledby="study-today">
          <div className="study-row">
            <h2 id="study-today">
              {today?.kind === "adapted"
                ? t("Деректерге негізделген жоспар", "План на основе данных")
                : t("Бастапқы жоспар", "Начальный план")}
            </h2>
            <span>
              {today?.totalMinutes || 0} {t("минут", "минут")}
            </span>
          </div>
          <p className="study-muted">
            {today?.isStudyDay
              ? today?.kind === 'adapted' ? t('Жоспар нақты жауаптарың мен қателеріңе негізделген. Оқу уақыты меңгеру деңгейін анықтамайды.', 'План основан на твоих реальных ответах и ошибках. Время занятий не определяет уровень знаний.') : t(
                  "Нақты жауаптар жиналғанша — баптауларыңа негізделген жоспар. Бұл AI диагностика емес.",
                  "До накопления ответов план основан на твоих настройках. Это не AI диагностика.",
                )
              : t(
                  "Бүгін жоспарлы оқу жоқ. Қаласаң, өз бетіңше қайталай аласың.",
                  "Сегодня нет запланированного занятия. При желании можно повторить самостоятельно.",
                )}
          </p>
          <div
            className="study-week"
            aria-label={t("Апталық жоспар", "Недельный план")}
          >
            {week.map((d) => (
              <div className="study-day" key={d.date}>
                <time dateTime={d.date}>
                  {new Date(d.date + "T12:00:00Z").toLocaleDateString(
                    language === "kk" ? "kk-KZ" : "ru-RU",
                    { weekday: "short", day: "numeric", month: "short" },
                  )}
                </time>
                {d.totalMinutes
                  ? `${d.totalMinutes} ${t("мин", "мин")}`
                  : t("Демалыс", "Отдых")}
              </div>
            ))}
          </div>
          <div className="study-grid">
            {today?.tasks.map((task) => (
              <article className="study-card" key={task.subjectId}>
                <h3>{names(task.subjectId)}</h3>
                <strong>
                  {task.studyMinutesTarget} {t("минут", "минут")}
                  {task.topicName && ` · ${task.topicName}`}
                </strong>
                <p className="study-muted">{task.reason[language]}</p>
                {evidenceReady && <p>
                  {Math.min(
                    task.studyMinutesCompleted,
                    task.studyMinutesTarget,
                  )}{" "}
                  / {task.studyMinutesTarget} {t("мин", "мин")}
                  {task.questionTarget > 0 &&
                    ` · ${task.questionsCompleted} / ${task.questionTarget} ${t("жауап", "ответов")}`}
                </p>}
                {evidenceReady && <progress
                  max={task.studyMinutesTarget}
                  value={Math.min(
                    task.studyMinutesCompleted,
                    task.studyMinutesTarget,
                  )}
                  aria-label={names(task.subjectId)}
                />}
                <div className="study-task-actions">
                  {studySubject(task.subjectId)?.questionBank && (
                    <button
                      className="study-primary"
                      onClick={() => setPractice(task.subjectId)}
                    >
                      {t("Сұрақтарды шешу", "Решать вопросы")}
                    </button>
                  )}
                  <button onClick={() => setTimer(task.subjectId)}>
                    {t("Оқу таймері", "Таймер занятия")}
                  </button>
                </div>
                {!studySubject(task.subjectId)?.questionBank && (
                  <p className="study-muted">
                    {t(
                      "Осы пәннің сұрақ банкі әзірше жоқ. Өз материалыңмен оқып, уақытты тіркей аласың.",
                      "Банк вопросов этого предмета пока недоступен. Можно учиться по своему материалу и фиксировать время.",
                    )}
                  </p>
                )}
              </article>
            ))}
          </div>
          {evidenceReady && app.dailyMission.completed && (
            <button onClick={() => void app.completeDailyMission()}>
              {t(
                "Күнделікті жоспардың сыйлығын алу",
                "Получить награду за дневной план",
              )}
            </button>
          )}
        </section>
      )}
      {!analyticsOnly && <DashboardHome key={app.firebaseUser?.uid || 'guest'} language={language}/>}
      {evidenceReady && (analyticsOnly || (!!profile && app.studyAnalytics.some(s => s.attempts > 0))) && <section>
        <h2>{t("Тек сенің пәндерің", "Только твои предметы")}</h2>
        <div className="study-grid">
          {app.studyAnalytics.filter(s => analyticsOnly || s.attempts > 0).map((s) => (
            <article className="study-card" key={s.subjectId}>
              <h3>{names(s.subjectId)}</h3>
              <p className="study-muted">
                {strength[s.evidence]}
                {!s.questionBankAvailable &&
                  ` · ${t("Сұрақ банкі жоқ", "Банк вопросов недоступен")}`}
              </p>
              {s.attempts > 0 ? (
                <dl className="study-metrics">
                  <div>
                    <dt>{t("Жауаптар", "Ответы")}</dt>
                    <dd>{s.attempts || missing}</dd>
                  </div>
                  <div>
                    <dt>{t("Дұрыс жауаптар", "Правильные ответы")}</dt>
                    <dd>{s.attempts ? s.correctCount : missing}</dd>
                  </div>
                  <div>
                    <dt>{t("Дәлдік", "Точность")}</dt>
                    <dd>{s.accuracy === null ? missing : `${s.accuracy}%`}</dd>
                  </div>
                  <div>
                    <dt>{t("Орташа жауап уақыты", "Среднее время ответа")}</dt>
                    <dd>
                      {s.averageResponseTimeMs === null
                        ? missing
                        : `${(s.averageResponseTimeMs / 1000).toFixed(1)} ${t("сек", "сек")}`}
                    </dd>
                  </div>
                  <div>
                    <dt>{t("Қайталанған қателер", "Повторные ошибки")}</dt>
                    <dd>{s.attempts ? s.recurringMistakes : missing}</dd>
                  </div>
                  <div>
                    <dt>
                      {t(
                        "Соңғы 5 / алдыңғы 5 жауап",
                        "Последние 5 / предыдущие 5 ответов",
                      )}
                    </dt>
                    <dd>
                      {s.recentTrend === null
                        ? missing
                        : `${s.recentTrend > 0 ? "+" : ""}${s.recentTrend} ${t("пайыздық тармақ", "п.п.")}`}
                    </dd>
                  </div>
                </dl>
              ) : (
                <p className="study-muted">
                  {s.questionBankAvailable
                    ? t(
                        "Алғашқы жауаптарыңнан кейін нақты көрсеткіштер пайда болады.",
                        "Реальные показатели появятся после твоих первых ответов.",
                      )
                    : t(
                        "Жауаптар әлі жоқ. Өз материалыңмен оқи аласың; оқу уақыты білім деңгейін анықтамайды.",
                        "Ответов пока нет. Можно заниматься по своему материалу; время занятий не определяет уровень знаний.",
                      )}
                </p>
              )}
              {s.topics.length > 0 && (
                <details>
                  <summary>{t("Тақырыптар бойынша", "По темам")}</summary>
                  {s.topics.map((topic) => (
                    <div key={topic.topicId}>
                      <p>
                        {topic.topicName} · {topic.attempts}{" "}
                        {t("жауап", "ответов")} · {topic.accuracy}%
                      </p>
                      <p className="study-muted">
                        {strength[topic.evidence]}
                        {topic.needsPractice
                          ? ` · ${t("Қайталау ұсынылады", "Рекомендуется повторение")}`
                          : ""}
                      </p>
                    </div>
                  ))}
                </details>
              )}
            </article>
          ))}
        </div>
      </section>}
      {evidenceReady && (analyticsOnly || (!!profile && !!latest)) && <section className="study-card">
        <h3>{t("ҰБТ нәтижесі", "Результат ЕНТ")}</h3>
        {latest ? (
          <>
            <strong>
              {latest.score} / {latest.maxScore}
            </strong>
            <p className="study-muted">
              {t(
                "Соңғы аяқталған Mock UNT. Бұл болжам емес.",
                "Последний завершённый Mock UNT. Это не прогноз.",
              )}{" "}
              {new Date(latest.completedAt).toLocaleDateString()}
            </p>
          </>
        ) : (
          <p>
            {t(
              "Болжам жасауға дерек жеткіліксіз.",
              "Недостаточно данных для прогноза.",
            )}
          </p>
        )}
        <button onClick={() => app.setActiveTab("mock_unt")}>
          {t("Mock UNT ашу", "Открыть Mock UNT")}
        </button>
      </section>}
      {practice && questions.length > 0 && (
        <QuizModal
          questions={questions}
          title={names(practice)}
          infoMessage={
            practiceTask?.topicId && !topicQuestions.length
              ? t(
                  "Бұл тақырыпқа дәл сәйкес сұрақтар жоқ. Қазір пән бойынша жалпы қайталау ашылды; тақырыпты өз материалыңмен оқи аласың.",
                  "Точных вопросов по этой теме нет. Сейчас открыто общее повторение предмета; тему можно изучить по своему материалу.",
                )
              : undefined
          }
          onClose={() => setPractice(null)}
        />
      )}
      {practice && !questions.length && (
        <p role="status">
          {t("Қолжетімді сұрақтар жоқ", "Нет доступных вопросов")}{" "}
          <button onClick={() => setPractice(null)}>×</button>
        </p>
      )}
      {timer && (
        <StudyTimer
          key={timer + app.firebaseUser?.uid}
          subjectId={timer}
          name={names(timer)}
          language={language}
          onClose={() => setTimer(null)}
        />
      )}
    </main>
  );
}

function StudyTimer({
  subjectId,
  name,
  language,
  onClose,
}: {
  subjectId: string;
  name: string;
  language: "kk" | "ru";
  onClose: () => void;
}) {
  const app = useApp();
  const dialog = useRef<HTMLDialogElement>(null),
    started = useRef(performance.now()),
    inflight = useRef(false),
    [seconds, setSeconds] = useState(0),
    [busy, setBusy] = useState(false),
    [saved, setSaved] = useState(false),
    [error, setError] = useState("");
  const t = (kk: string, ru: string) => (language === "ru" ? ru : kk);
  useEffect(() => {
    dialog.current?.showModal();
    const interval = setInterval(
      () =>
        setSeconds(Math.floor((performance.now() - started.current) / 1000)),
      1000,
    );
    return () => {
      clearInterval(interval);
      dialog.current?.close();
    };
  }, []);
  const finish = async () => {
    if (inflight.current) return;
    inflight.current = true;
    setBusy(true);
    try {
      const result = await app.recordPersonalStudySession(
        subjectId,
        Math.min(120, Math.floor(seconds / 60)),
      );
      if (result.rewardError) {
        setSaved(true);
        setBusy(false);
        setError(
          t(
            "Уақыт сақталды. XP сервері жауап бермеді.",
            "Время сохранено. Сервер XP не подтвердил награду.",
          ),
        );
      } else onClose();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Save failed");
      inflight.current = false;
      setBusy(false);
    }
  };
  return (
    <dialog
      ref={dialog}
      className="study-dialog study-ui"
      aria-labelledby="timer-title"
      onCancel={(e) => {
        e.preventDefault();
        if (!busy) onClose();
      }}
    >
      <h2 id="timer-title">{name}</h2>
      <p>
        {t(
          "Өз материалыңмен оқы. Бұл таймер меңгеру деңгейін өлшемейді.",
          "Занимайся по своему материалу. Таймер не измеряет уровень знаний.",
        )}
      </p>
      <output aria-live="off">
        {Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, "0")}
      </output>
      <p className="study-muted">
        {t(
          "Тек өткен толық минуттар сақталады (120 минутқа дейін).",
          "Сохраняются только прошедшие полные минуты (до 120).",
        )}
      </p>
      {error && <p role="alert">{error}</p>}
      <footer>
        <button disabled={busy} onClick={onClose}>
          {saved
            ? t("Жабу", "Закрыть")
            : t("Сақтамай жабу", "Закрыть без сохранения")}
        </button>
        <button
          disabled={seconds < 60 || busy || saved}
          className="study-primary"
          onClick={() => void finish()}
        >
          {t("Аяқтап сақтау", "Завершить и сохранить")}
        </button>
      </footer>
    </dialog>
  );
}
