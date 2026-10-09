import { useEffect, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  ChevronDown,
  Layers3,
  LockKeyhole,
  Orbit,
  Sparkles,
} from "lucide-react";
import { SUBJECT_REGISTRY } from "../../curriculum/registry";
import { actionLabels, availabilityLabels, knowledgeLabels, tr } from "./copy";
import { LearningSession } from "./LearningSession";
import type { HubTopic, SubjectHubModel } from "./model";
import type {
  HubLanguage,
  LearningAction,
  LearningSessionResult,
  LearningUnit,
} from "./types";
import "./subjectHub.css";

const actions: LearningAction[] = [
  "learn",
  "apply",
  "transfer",
  "recall",
  "challenge",
];
function TopicWorkspace({
  topic,
  model,
  language,
  onBack,
  onStart,
}: {
  topic: HubTopic;
  model: SubjectHubModel;
  language: HubLanguage;
  onBack: () => void;
  onStart: (units: LearningUnit[]) => void;
}) {
  const [skillId, setSkillId] = useState(
    topic.skills.find((s) => s.units.some((u) => u.status === "published"))
      ?.skill.skillId ?? topic.skills[0]?.skill.skillId,
  );
  const selected = topic.skills.find((s) => s.skill.skillId === skillId),
    state = selected?.twin;
  const section = model.spec.sections.find(
    (s) => s.id === topic.topic.sectionId,
  )!;
  const units = selected?.units.filter((u) => u.status === "published") ?? [];
  return (
    <section
      className="sh-workspace"
      aria-label={tr(
        language,
        "Тақырып кеңістігі",
        "Рабочее пространство темы",
      )}
    >
      <button className="sh-text-button" onClick={onBack}>
        <ArrowLeft size={17} />
        {tr(language, "Пән картасына", "К карте предмета")}
      </button>
      <div className="sh-workspace-heading">
        <span className="sh-kicker">
          {section.officialCode} / {section.officialName}
        </span>
        <h2>{topic.topic.officialName}</h2>
        <span className={`sh-badge sh-content-${topic.availability}`}>
          {availabilityLabels[topic.availability][language]}
        </span>
      </div>
      {topic.topic.sourceReview === "unresolved" && (
        <p role="status" className="sh-alert">
          {tr(
            language,
            "Ресми дереккөздегі бұл жол нақтылануы керек. Оқу әрекеттері әзірше жабық.",
            "Эту строку официального источника нужно уточнить. Учебные действия пока закрыты.",
          )}
        </p>
      )}
      <div className="sh-workspace-grid">
        <aside className="sh-panel sh-skill-list">
          <span className="sh-kicker">SQUAD SKILLS</span>
          <h3>{tr(language, "Нені жаттықтырамыз", "Что тренируем")}</h3>
          <p className="sh-muted sh-small">
            {tr(
              language,
              "Дағдылар — ресми тақырыпты үйренуге арналған оқу бірліктері.",
              "Навыки — учебные единицы внутри официальной темы.",
            )}
          </p>
          {topic.skills.map((s) => (
            <button
              key={s.skill.skillId}
              className={`sh-skill-button ${skillId === s.skill.skillId ? "is-active" : ""}`}
              aria-pressed={skillId === s.skill.skillId}
              onClick={() => setSkillId(s.skill.skillId)}
            >
              <span>{s.skill.name[language]}</span>
              <small>
                {s.units.filter((u) => u.status === "published").length}{" "}
                {tr(language, "материал", "материалов")}
                {s.twin
                  ? ` · ${knowledgeLabels[s.twin.knowledgeState][language]}`
                  : ""}
              </small>
            </button>
          ))}
        </aside>
        <div className="sh-workspace-main">
          <section className="sh-panel">
            <span className="sh-kicker">LEARNING RECIPE</span>
            <h3>
              {tr(
                language,
                "Осы пәнді қалай үйренеміз",
                "Как учимся этому предмету",
              )}
            </h3>
            <ol className="sh-recipe" data-recipe={model.recipe.id}>
              {model.recipe.steps.map((step, i) => (
                <li key={step.action}>
                  <span>{String(i + 1).padStart(2, "0")}</span>
                  {step.name[language]}
                </li>
              ))}
            </ol>
          </section>
          <section className="sh-panel">
            <span className="sh-kicker">LEARNING ACTIONS</span>
            <h3>{tr(language, "Бір әрекетті таңда", "Выбери действие")}</h3>
            <div className="sh-actions">
              {actions.map((action) => {
                const available = units.filter((u) => u.action === action);
                return (
                  <button
                    key={action}
                    className={`sh-action ${available.length ? "is-available" : ""}`}
                    disabled={
                      !available.length ||
                      topic.topic.sourceReview !== "verified" ||
                      model.evidence.status === "signed_out"
                    }
                    onClick={() => onStart(available.slice(0, 6))}
                    data-action={action}
                  >
                    <span>
                      {available.length ? (
                        <ArrowRight size={17} />
                      ) : (
                        <LockKeyhole size={17} />
                      )}
                    </span>
                    <strong>{actionLabels[action][language]}</strong>
                    <small>
                      {available.length
                        ? `${available.length} ${tr(language, "материал", "материалов")}`
                        : tr(language, "Әзірше жоқ", "Пока нет")}
                    </small>
                  </button>
                );
              })}
            </div>
            {!units.length && (
              <p className="sh-empty-note">
                {model.bankPending
                  ? tr(
                      language,
                      "Бұл пәннің материалдары әзірше жүктелмеді.",
                      "Материалы этого предмета пока не загружены.",
                    )
                  : tr(
                      language,
                      "Бұл тақырыпқа оқу материалы дайындалып жатыр.",
                      "Учебный материал для этой темы готовится.",
                    )}
              </p>
            )}
            {model.evidence.status === "signed_out" && (
              <p className="sh-empty-note">
                {tr(
                  language,
                  "Әрекеттерді сақтау үшін аккаунтыңа кір.",
                  "Войди, чтобы сохранять учебные действия.",
                )}
              </p>
            )}
          </section>
          <section className="sh-panel">
            <span className="sh-kicker">PROOF / EVIDENCE</span>
            <h3>{tr(language, "Дәлел паспорты", "Паспорт доказательств")}</h3>
            {state ? (
              <>
                <span
                  className={`sh-state sh-state-${state.knowledgeState}`}
                  data-state={state.knowledgeState}
                >
                  {knowledgeLabels[state.knowledgeState][language]}
                </span>
                <span className="sh-badge" style={{ marginLeft: 9 }}>
                  Proof{" "}
                  {
                    Object.values(state.proofs).filter(
                      (p) => p.state === "supported",
                    ).length
                  }
                  /4
                </span>
                <dl className="sh-evidence-stats">
                  <div>
                    <dt>{tr(language, "Жауаптар", "Попытки")}</dt>
                    <dd>{state.attempts}</dd>
                  </div>
                  <div>
                    <dt>
                      {tr(language, "Бірегей сұрақтар", "Уникальные вопросы")}
                    </dt>
                    <dd>{state.uniqueQuestions}</dd>
                  </div>
                  <div>
                    <dt>{tr(language, "Жауап дәлдігі", "Точность ответов")}</dt>
                    <dd>
                      {state.accuracy === null ? "—" : `${state.accuracy}%`}
                    </dd>
                  </div>
                  <div>
                    <dt>
                      {tr(
                        language,
                        "Қайталанатын қателер",
                        "Повторяющиеся ошибки",
                      )}
                    </dt>
                    <dd>{state.recurringMistakes}</dd>
                  </div>
                </dl>
                <p className="sh-muted sh-small">
                  {tr(
                    language,
                    "Бұл күй таңдалған ескі дағдының дәлелін сипаттайды, бүкіл ресми тақырыпты емес.",
                    "Состояние описывает доказательства выбранного совместимого навыка, а не всей официальной темы.",
                  )}
                </p>
                <details>
                  <summary>
                    {tr(language, "Неге бұл күйде?", "Почему это состояние?")}
                  </summary>
                  <p data-testid="hub-twin-reason">{state.reason}</p>
                </details>
              </>
            ) : (
              <p className="sh-muted">
                {model.evidence.status === "error"
                  ? tr(
                      language,
                      "Дәлелдер уақытша қолжетімсіз.",
                      "Доказательства временно недоступны.",
                    )
                  : tr(
                      language,
                      "Бұл дағдыға диагностика әлі қолжетімсіз.",
                      "Диагностика этого навыка пока недоступна.",
                    )}
              </p>
            )}
            <div className="sh-proofs">
              {Object.entries(selected?.passport.proofs ?? {}).map(
                ([kind, proof]) => (
                  <div
                    key={kind}
                    data-proof={kind}
                    data-proof-state={proof.state}
                  >
                    <span>
                      {proof.state === "supported" ? (
                        <Check size={15} />
                      ) : (
                        <span aria-hidden="true">○</span>
                      )}
                    </span>
                    <strong>{kind}</strong>
                    <small>
                      {proof.state === "supported"
                        ? tr(language, "Дәлел бар", "Есть доказательство")
                        : proof.state === "insufficient"
                          ? tr(
                              language,
                              "Дерек жеткіліксіз",
                              "Недостаточно данных",
                            )
                          : tr(
                              language,
                              "Әлі қолдау жоқ",
                              "Пока не поддерживается",
                            )}
                    </small>
                  </div>
                ),
              )}
            </div>
            <p className="sh-muted sh-small">
              {topic.events.length}{" "}
              {tr(
                language,
                "нақты оқу әрекеті осы тақырыппен байланысты. Материалды ашу меңгеруді дәлелдемейді.",
                "реальных учебных действий связано с этой темой. Открытие материала не доказывает освоение.",
              )}
            </p>
          </section>
        </div>
      </div>
    </section>
  );
}
export function SubjectLearningHub({
  model,
  language,
  onLanguage,
  onSubject,
  onBack,
  onSave,
  onRetry,
  contentStatus,
  publishedContentCount,
}: {
  model: SubjectHubModel;
  language: HubLanguage;
  onLanguage: (language: HubLanguage) => void;
  onSubject: (id: string) => void;
  onBack: () => void;
  onSave: (
    result: LearningSessionResult,
    units: LearningUnit[],
  ) => Promise<void>;
  onRetry: () => void;
  contentStatus?: "loading" | "ready" | "error";
  publishedContentCount?: number;
}) {
  const [topicId, setTopicId] = useState<string | null>(null),
    [session, setSession] = useState<LearningUnit[] | null>(null);
  const [expanded, setExpanded] = useState(
    () => new Set([model.sections[0]?.section.id]),
  );
  const topic = model.topics.find((t) => t.topic.id === topicId);
  const selectTopic = (id: string) => {
    setTopicId(id);
    requestAnimationFrame(() =>
      document.getElementById("sh-destination")?.focus(),
    );
  };
  useEffect(() => {
    if (session) document.getElementById("sh-destination")?.focus();
  }, [session]);
  const chooseTopic = () => {
    document.getElementById("sh-curriculum")?.scrollIntoView({
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
    });
    document.querySelector<HTMLButtonElement>(".sh-topic")?.focus();
  };
  const primary = () => {
    const available = model.topics.find((t) =>
      t.units.some((u) => u.status === "published"),
    );
    if (model.resumeTopicId) selectTopic(model.resumeTopicId);
    else if (available) selectTopic(available.topic.id);
    else chooseTopic();
  };
  return (
    <div className="sh-page">
      {contentStatus === "ready" && publishedContentCount === 0 && (
        <p className="sh-muted" role="status">
          {tr(
            language,
            "Жарияланған жаңа материалдар әзірше жоқ.",
            "Новых опубликованных материалов пока нет.",
          )}
        </p>
      )}
      {contentStatus === "error" && (
        <p className="sh-alert" role="status">
          {tr(
            language,
            "Жарияланған жаңа материалдар жүктелмеді. Қайта көріңіз.",
            "Новые опубликованные материалы не загрузились. Попробуйте ещё раз.",
          )}{" "}
          <button className="sh-text-button" onClick={onRetry}>
            {tr(language, "Қайта көру", "Повторить")}
          </button>
        </p>
      )}
      <header className="sh-toolbar">
        <button className="sh-text-button" onClick={onBack}>
          <ArrowLeft size={17} />
          {tr(language, "Басты бет", "Главная")}
        </button>
        <div className="sh-toolbar-right">
          <select
            aria-label={tr(language, "Пәнді таңдау", "Выбрать предмет")}
            value={model.subject.id}
            onChange={(e) => onSubject(e.target.value)}
          >
            {SUBJECT_REGISTRY.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name[language]}
              </option>
            ))}
          </select>
          <div className="sh-language">
            <button
              aria-pressed={language === "kk"}
              onClick={() => onLanguage("kk")}
            >
              KAZ
            </button>
            <button
              aria-pressed={language === "ru"}
              onClick={() => onLanguage("ru")}
            >
              RU
            </button>
          </div>
        </div>
      </header>
      <section className="sh-hero">
        <div className="sh-hero-orbit" aria-hidden="true">
          <Orbit />
          <span />
          <span />
        </div>
        <div className="sh-hero-copy">
          <span className="sh-kicker">UBT SQUAD / SUBJECT LEARNING HUB</span>
          <h1>{model.subject.name[language]}</h1>
          <p>
            {tr(
              language,
              "Пәнді тұтас көр. Тақырыпты таңда. Бір дағдыны жаттықтыр.",
              "Увидь предмет целиком. Выбери тему. Отработай один навык.",
            )}
          </p>
          <div className="sh-hero-buttons">
            <button className="sh-button sh-button-gold" onClick={primary}>
              {model.resumeTopicId
                ? tr(language, "Жалғастыру", "Продолжить")
                : tr(language, "Оқуды бастау", "Начать учиться")}
              <ArrowRight size={17} />
            </button>
            <a
              className="sh-source-link"
              href={model.spec.sourceUrl}
              target="_blank"
              rel="noreferrer"
            >
              {tr(language, "ҰБТ құрылымы", "Структура ЕНТ")} ↗
            </a>
          </div>
        </div>
        <div className="sh-summary">
          <div>
            <strong>{model.topics.length}</strong>
            <span>{tr(language, "ресми тақырып", "официальных тем")}</span>
          </div>
          <div>
            <strong>
              {model.bankPending ||
              contentStatus === "loading" ||
              contentStatus === "error"
                ? "—"
                : model.topicsWithContent}
            </strong>
            <span>
              {tr(language, "материалы бар тақырып", "тем с материалом")}
            </span>
          </div>
          <div>
            <strong>{model.spec.sections.length}</strong>
            <span>{tr(language, "ресми бөлім", "официальных разделов")}</span>
          </div>
        </div>
      </section>
      <div className="sh-status-row">
        <div>
          <Sparkles size={18} />
          {model.summary ? (
            <span>
              {tr(language, "Үйлесімді дағдылар", "Совместимые навыки")}:{" "}
              <b>{model.summary.proven}</b>{" "}
              {tr(language, "дәлелденген", "доказано")} ·{" "}
              <b>{model.summary.learning}</b>{" "}
              {tr(language, "үйренуде", "в процессе")} ·{" "}
              <b>{model.summary.reviewDue}</b>{" "}
              {tr(language, "қайталау қажет", "пора повторить")}
            </span>
          ) : (
            <span>
              {!model.subject.knowledgeTwinSupported
                ? tr(
                    language,
                    "Диагностика әлі қолжетімсіз",
                    "Диагностика пока недоступна",
                  )
                : model.evidence.status === "error" ||
                    model.evidence.bankStatus === "error"
                  ? tr(
                      language,
                      "Диагностика деректері қолжетімсіз",
                      "Данные диагностики недоступны",
                    )
                  : model.evidence.status === "signed_out"
                    ? tr(
                        language,
                        "Жеке дәлелдер үшін аккаунтыңа кір.",
                        "Войди, чтобы увидеть личные доказательства.",
                      )
                    : tr(
                        language,
                        "Жеке дәлелдер жүктелуде…",
                        "Личные доказательства загружаются…",
                      )}
            </span>
          )}
        </div>
        <span>
          {tr(
            language,
            "Оқу материалы ≠ меңгеру",
            "Учебный материал ≠ освоение",
          )}
        </span>
      </div>
      {model.evidence.status === "error" && (
        <div className="sh-alert" role="alert">
          {tr(
            language,
            "Жеке оқу тарихын жүктеу мүмкін болмады. Пән құрылымы қолжетімді.",
            "Не удалось загрузить личную историю. Структура предмета доступна.",
          )}
          <button className="sh-text-button" onClick={onRetry}>
            {tr(language, "Қайта көру", "Повторить")}
          </button>
        </div>
      )}
      {model.evidence.bankStatus === "error" && (
        <div className="sh-alert" role="alert">
          {tr(
            language,
            "Сұрақтар банкін жүктеу мүмкін болмады. Пән картасы қолжетімді.",
            "Не удалось загрузить банк вопросов. Карта предмета доступна.",
          )}
          <button className="sh-text-button" onClick={onRetry}>
            {tr(language, "Қайта көру", "Повторить")}
          </button>
        </div>
      )}
      {model.evidence.partial && model.evidence.status === "ready" && (
        <p className="sh-muted sh-small" role="status">
          {tr(
            language,
            "Оқу тарихы толық емес. Уақыт аралығына негізделген дәлелдер расталмайды.",
            "История неполная. Доказательства по временным интервалам не подтверждаются.",
          )}
        </p>
      )}
      <div id="sh-destination" tabIndex={-1}>
        {session ? (
          <LearningSession
            key={session.map((u) => u.id).join("|")}
            units={session}
            language={language}
            onClose={() => setSession(null)}
            onFinish={(result) => onSave(result, session)}
          />
        ) : topic ? (
          <TopicWorkspace
            key={topic.topic.id}
            topic={topic}
            model={model}
            language={language}
            onBack={() => setTopicId(null)}
            onStart={setSession}
          />
        ) : (
          <>
            <section className="sh-next">
              <div>
                <span className="sh-kicker">
                  NEXT / {tr(language, "КЕЛЕСІ ҚАДАМ", "СЛЕДУЮЩИЙ ШАГ")}
                </span>
                <p>
                  {model.resumeTopicId
                    ? tr(
                        language,
                        "Соңғы сақталған тақырыбыңа орал.",
                        "Вернись к последней сохранённой теме.",
                      )
                    : tr(
                        language,
                        "Қай тақырыптан бастайтыныңды таңда.",
                        "Выбери тему, с которой хочешь начать.",
                      )}
                </p>
              </div>
              <button
                className="sh-text-button"
                onClick={model.resumeTopicId ? primary : chooseTopic}
              >
                {model.resumeTopicId
                  ? tr(language, "Тақырыпқа оралу", "Вернуться к теме")
                  : tr(language, "Тақырыпты таңда", "Выбрать тему")}
                <ArrowRight size={17} />
              </button>
            </section>
            <div className="sh-curriculum-heading" id="sh-curriculum">
              <span className="sh-kicker">SUBJECT MAP</span>
              <h2>{tr(language, "Сенің пән картаң", "Твоя карта предмета")}</h2>
              <p className="sh-muted">
                {tr(
                  language,
                  "Ресми тақырыптар. Өз бағытыңды таңда.",
                  "Официальные темы. Выбери своё направление.",
                )}
              </p>
            </div>
            <div className="sh-curriculum-layout">
              <aside
                className="sh-section-index"
                aria-label={tr(language, "Бөлімдер", "Разделы")}
              >
                <span className="sh-kicker">
                  {tr(language, "БӨЛІМДЕР", "РАЗДЕЛЫ")}
                </span>
                {model.sections.map((s) => (
                  <button
                    key={s.section.id}
                    onClick={() => {
                      setExpanded((e) => new Set([...e, s.section.id]));
                      requestAnimationFrame(() =>
                        document.getElementById(s.section.id)?.scrollIntoView({
                          block: "start",
                          behavior: "smooth",
                        }),
                      );
                    }}
                  >
                    <span>{s.section.officialCode}</span>
                    {s.section.officialName}
                  </button>
                ))}
              </aside>
              <div className="sh-sections">
                {model.sections.map((s) => (
                  <section
                    className="sh-section"
                    key={s.section.id}
                    id={s.section.id}
                    data-section={s.section.id}
                  >
                    <button
                      className="sh-section-heading"
                      aria-expanded={expanded.has(s.section.id)}
                      aria-controls={`topics-${s.section.officialCode}`}
                      onClick={() =>
                        setExpanded((e) => {
                          const next = new Set(e);
                          next.has(s.section.id)
                            ? next.delete(s.section.id)
                            : next.add(s.section.id);
                          return next;
                        })
                      }
                    >
                      <span className="sh-section-number">
                        {s.section.officialCode}
                      </span>
                      <span>
                        <h3>{s.section.officialName}</h3>
                        <small>
                          {s.topics.length} {tr(language, "тақырып", "тем")}
                        </small>
                      </span>
                      <ChevronDown
                        className={expanded.has(s.section.id) ? "is-open" : ""}
                        size={19}
                      />
                    </button>
                    <div
                      id={`topics-${s.section.officialCode}`}
                      hidden={!expanded.has(s.section.id)}
                      className="sh-topics"
                    >
                      {s.topics.map((t) => (
                        <button
                          className={`sh-topic sh-topic-${t.availability}`}
                          key={t.topic.id}
                          onClick={() => selectTopic(t.topic.id)}
                          data-topic={t.topic.id}
                          data-availability={t.availability}
                        >
                          <span className="sh-topic-top">
                            <span className="sh-topic-code">
                              {t.topic.officialCode}
                            </span>
                            {t.units.some((u) => u.status === "published") ? (
                              <BookOpen size={17} />
                            ) : (
                              <Layers3 size={17} />
                            )}
                          </span>
                          <h4>{t.topic.officialName}</h4>
                          <span
                            className={`sh-badge sh-content-${t.availability}`}
                          >
                            {model.bankPending
                              ? tr(
                                  language,
                                  "Материалдар жүктелмеді",
                                  "Материалы не загружены",
                                )
                              : availabilityLabels[t.availability][language]}
                          </span>
                          <span className="sh-topic-bottom">
                            {t.skills.length} {tr(language, "дағды", "навыков")}
                            <ArrowRight size={17} />
                          </span>
                          {t.skills.some((s) => s.twin) && (
                            <span className="sh-topic-proof">
                              {t.provenSkills}{" "}
                              {tr(
                                language,
                                "дағды дәлелденген",
                                "навыков доказано",
                              )}{" "}
                              ·{" "}
                              {tr(
                                language,
                                "тақырыптың толық дәлелі емес",
                                "не доказательство всей темы",
                              )}
                            </span>
                          )}
                          {t.skills
                            .filter((s) => s.twin && s.twin.attempts > 0)
                            .slice(0, 3)
                            .map((s) => (
                              <span
                                key={s.skill.skillId}
                                className={`sh-state sh-state-${s.twin!.knowledgeState}`}
                                data-skill-state={s.twin!.knowledgeState}
                              >
                                {
                                  knowledgeLabels[s.twin!.knowledgeState][
                                    language
                                  ]
                                }{" "}
                                · Proof{" "}
                                {
                                  Object.values(s.twin!.proofs).filter(
                                    (p) => p.state === "supported",
                                  ).length
                                }
                                /4
                              </span>
                            ))}
                        </button>
                      ))}
                    </div>
                  </section>
                ))}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
