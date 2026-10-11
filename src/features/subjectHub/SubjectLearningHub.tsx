import {
  HistorySubjectVisual,
  HistoryTopicVisualIntro,
} from "../historySources/HistoryTopicVisualIntro";
import { useEffect, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  ChevronDown,
  Check,
  LockKeyhole,
} from "lucide-react";
import { SUBJECT_REGISTRY } from "../../curriculum/registry";
import { actionLabels, availabilityLabels, tr } from "./copy";
import { LearningSession } from "./LearningSession";
import {
  FocusShell,
  ProofPassport,
  SubjectMotif,
  SquadThinks,
  TopicRow,
} from "./StudioPresentation";
import type { HubTopic, SubjectHubModel } from "./model";
import type {
  HubLanguage,
  LearningAction,
  LearningSessionResult,
  LearningUnit,
} from "./types";
import "./subjectHub.css";
import { isHistoryBatchASkill } from "../../curriculum/historyBatchA";
import { historyBCDefinition } from "../../curriculum/historyBatchBC";
const isRegisteredHistorySkill = (id: string) => isHistoryBatchASkill(id) || !!historyBCDefinition(id);
import type { HistoryPackSlot } from "../../curriculum/historyCourse";
import {
  MathTopicCard,
  MathSkillRow,
  MathCourseBuildStatus,
  mathTopicSkills,
  mathCompatibilitySkills,
  type PublishedContentStatus,
} from "./MathCoursePresentation";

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
  initialSkillId,
  contentStatus,
  reviewMode = false,
  onSelectSkill,
}: {
  topic: HubTopic;
  model: SubjectHubModel;
  language: HubLanguage;
  onBack: () => void;
  onStart: (units: LearningUnit[]) => void;
  initialSkillId?: string;
  contentStatus?: PublishedContentStatus;
  reviewMode?: boolean;
  onSelectSkill?: (id:string|undefined)=>void;
}) {
  const isMath = model.subject.id === "math";
  const ancientSkills = topic.skills.filter(s=>isRegisteredHistorySkill(s.skill.skillId));
  const courseSkills = isMath ? mathTopicSkills(topic) : ancientSkills.length ? ancientSkills : topic.skills;
  const compatibility = isMath ? mathCompatibilitySkills(topic) : ancientSkills.length ? topic.skills.filter(s=>!isRegisteredHistorySkill(s.skill.skillId)) : [];
  const [skillId, setSkillId] = useState(
    initialSkillId ??
      (isMath || ancientSkills.length
        ? courseSkills[0]?.skill.skillId
        : (topic.skills.find((s) =>
            s.units.some((u) => u.status === "published"),
          )?.skill.skillId ?? topic.skills[0]?.skill.skillId)),
  );
  const selected = topic.skills.find((s) => s.skill.skillId === skillId);
  useEffect(()=>{onSelectSkill?.(skillId);},[skillId,onSelectSkill]);
  const section = model.spec.sections.find(
    (s) => s.id === topic.topic.sectionId,
  )!;
  const units = selected?.units.filter((u) => reviewMode && isHistoryBatchASkill(u.skillId) ? u.status === "needs_review" : u.status === "published") ?? [];
  const ancientSelected = !!selected && isRegisteredHistorySkill(selected.skill.skillId);
  const tracks: {action:LearningAction;stage?:HistoryPackSlot["stage"];kk?:string;ru?:string}[] = ancientSelected ? [
    {action:"learn",stage:"LEARN"},{action:"apply",stage:"APPLY"},
    {action:"apply",stage:"MAP/VISUAL",kk:"Карта / визуал",ru:"Карта / визуал"},
    {action:"apply",stage:"CAUSE-EFFECT",kk:"Себеп пен салдар",ru:"Причина и следствие"},
    {action:"transfer",stage:"TRANSFER"},{action:"recall",stage:"RECALL"},{action:"challenge",stage:"CHALLENGE"},
  ] : actions.map(action=>({action}));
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
        <p className="sh-breadcrumb">
          {model.subject.name[language]} <span>/</span> {section.officialName}{" "}
          <span>/</span> {topic.topic.officialName}
        </p>
        <span className="sh-kicker">
          WORK MODE / {topic.topic.officialCode}
        </span>
        <h2>
          <span className="sh-marker">
            {model.subject.id === "history" &&
            topic.topic.id === "history@2026/topic/11"
              ? tr(
                  language,
                  "Қазақ хандығының құрылуы",
                  "Образование Казахского ханства",
                )
              : topic.topic.officialName}
          </span>
        </h2>
        <p>
          {tr(
            language,
            "Бір дағды. Бірнеше түрлі әрекет. Нақты дәлел.",
            "Один навык. Разные действия. Настоящие доказательства.",
          )}
        </p>
        {!isMath && (
          <span className="sh-topic-availability">
            {availabilityLabels[topic.availability][language]}
          </span>
        )}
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
      {model.subject.id === "history" && (
        <HistoryTopicVisualIntro topicId={topic.topic.id} language={language} />
      )}
      <div className="sh-workspace-grid">
        <aside className="sh-skill-list">
          <span className="sh-kicker">SQUAD SKILLS</span>
          <h3>{tr(language, "Нені жаттықтырамыз", "Что тренируем")}</h3>
          {isMath || ancientSkills.length ? (
            <div className="sh-math-workspace-skills">
              {courseSkills.map((s, i) => (
                isMath ? <MathSkillRow
                  key={s.skill.skillId}
                  skill={s}
                  index={i}
                  language={language}
                  selected={skillId === s.skill.skillId}
                  onOpen={() => setSkillId(s.skill.skillId)}
                  contentStatus={contentStatus}
                /> : <button key={s.skill.skillId} className={`sh-skill-button ${skillId===s.skill.skillId?"is-active":""}`} data-history-skill={s.skill.skillId} aria-pressed={skillId===s.skill.skillId} onClick={()=>setSkillId(s.skill.skillId)}><span>{String(i+1).padStart(2,"0")} · {s.skill.name[language]}</span><small>{s.units.filter(u=>u.status==="published").length} {tr(language,"жарияланған","опубликовано")}{reviewMode && <> · {s.units.filter(u=>u.status==="needs_review").length} needs_review</>}</small></button>
              ))}
              {compatibility.length > 0 && (
                <details
                  className="sh-math-compatibility"
                  open={compatibility.some((s) => s.skill.skillId === skillId)}
                >
                  <summary>
                    {tr(language, "Бұрынғы материалдар", "Прежние материалы")}
                  </summary>
                  {compatibility.map((s) => (
                    <button
                      className="sh-skill-button"
                      key={s.skill.skillId}
                      data-math-existing={s.skill.skillId}
                      aria-pressed={skillId === s.skill.skillId}
                      onClick={() => setSkillId(s.skill.skillId)}
                    >
                      {s.skill.name[language]}{" "}
                      <small>
                        {s.units.filter((u) => u.status === "published").length}{" "}
                        {tr(language, "материал", "материалов")}
                      </small>
                    </button>
                  ))}
                </details>
              )}
            </div>
          ) : (
            topic.skills.map((s) => (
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
                </small>
              </button>
            ))
          )}
        </aside>
        <div className="sh-workspace-main">
          {isMath && selected && (
            <div className="sh-math-selected">
              <span className="sh-kicker">
                SQUAD / {tr(language, "ОҚУ ДАҒДЫСЫ", "УЧЕБНЫЙ НАВЫК")}
              </span>
              <h3>{selected.skill.name[language]}</h3>
              <p>
                {tr(
                  language,
                  "Төмендегі әрекеттер тек таңдалған дағдыға тиесілі.",
                  "Действия ниже относятся только к выбранному навыку.",
                )}
              </p>
            </div>
          )}
          {selected && <ProofPassport skill={selected} language={language} />}
          <section className="sh-learning-track">
            <span className="sh-kicker">LEARNING TRACK</span>
            <h3>{tr(language, "Бір әрекетті таңда", "Выбери действие")}</h3>
            <div className="sh-actions">
              {tracks.map(({action,stage,kk,ru}, i) => {
                const available = units.filter((u) => stage ? u.content.historyStage === stage : u.action === action);
                const supported =
                  selected?.passport.proofs[
                    action === "learn" ? "understand" : action
                  ]?.state === "supported";
                return (
                  <button
                    key={stage ?? action}
                    className={`sh-action ${available.length ? "is-available" : ""}`}
                    disabled={
                      !available.length ||
                      topic.topic.sourceReview !== "verified" ||
                      model.evidence.status === "signed_out"
                    }
                    onClick={() => onStart(available.slice(0, 6))}
                    data-action={action}
                    data-history-stage={stage}
                  >
                    <span className="sh-action-number">
                      {supported ? (
                        <Check size={17} />
                      ) : (
                        String(i + 1).padStart(2, "0")
                      )}
                    </span>
                    <span className="sh-action-name">
                      {stage ?? action.toUpperCase()}
                    </span>
                    <strong>{kk && ru ? tr(language,kk,ru) : actionLabels[action][language]}</strong>
                    <small>
                      {available.length
                        ? `${available.length} ${tr(language, "материал", "материалов")}`
                        : tr(language, "Әзірше жоқ", "Пока нет")}
                    </small>
                    {available.length ? (
                      <ArrowRight size={17} />
                    ) : (
                      <LockKeyhole size={15} />
                    )}
                  </button>
                );
              })}
            </div>
            {!units.length && (
              <div className="sh-empty-note">
                <svg viewBox="0 0 100 48" aria-hidden="true">
                  <path
                    d="M10 36h80M25 32V12h50v20M36 20h28M36 26h18"
                    fill="none"
                    stroke="currentColor"
                  />
                </svg>
                <p>
                  {model.bankPending
                    ? tr(
                        language,
                        "Бұл пәннің материалдары әзірше жүктелмеді.",
                        "Материалы этого предмета пока не загружены.",
                      )
                    : isMath
                      ? tr(
                          language,
                          "Бұл дағдының контенті дайындалуда.",
                          "Контент для этого навыка готовится.",
                        )
                      : tr(
                          language,
                          "Бұл тақырыпқа оқу материалы дайындалып жатыр.",
                          "Учебный материал для этой темы готовится.",
                        )}
                </p>
              </div>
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
          <section className="sh-recipe-section">
            <span className="sh-kicker">SUBJECT METHOD</span>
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
          <p className="sh-muted sh-small">
            {isMath ? (selected?.events.length ?? 0) : topic.events.length}{" "}
            {tr(
              language,
              isMath
                ? "нақты оқу әрекеті таңдалған дағдымен байланысты. Материалды ашу меңгеруді дәлелдемейді."
                : "нақты оқу әрекеті осы тақырыппен байланысты. Материалды ашу меңгеруді дәлелдемейді.",
              isMath
                ? "реальных учебных действий связано с выбранным навыком. Открытие материала не доказывает освоение."
                : "реальных учебных действий связано с этой темой. Открытие материала не доказывает освоение.",
            )}
          </p>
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
  reviewMode = false,
  reviewError = false,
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
  reviewMode?: boolean;
  reviewError?: boolean;
}) {
  const [topicId, setTopicId] = useState<string | null>(null),
    [session, setSession] = useState<LearningUnit[] | null>(null);
  const [initialSkillId, setInitialSkillId] = useState<string | undefined>();
  const [expandedTopics, setExpandedTopics] = useState(() => new Set<string>());
  const [expanded, setExpanded] = useState(
    () => new Set([model.sections[0]?.section.id]),
  );
  const [openedRoute, setOpenedRoute] = useState<string | null>(null);
  useEffect(() => {
    const requested = new URLSearchParams(window.location.search).get("unit");
    if (!requested || openedRoute === requested) return;
    const match = model.topics.flatMap(t => t.units).find(u => u.id === requested && u.status === "published" && u.language === language);
    if (match) { setSession([match]); setOpenedRoute(requested); }
  }, [model, language, openedRoute]);
  const topic = model.topics.find((t) => t.topic.id === topicId);
  const selectTopic = (id: string, skillId?: string) => {
    setInitialSkillId(skillId);
    setTopicId(id);
    requestAnimationFrame(() =>
      document.getElementById("sh-destination")?.focus(),
    );
  };
  useEffect(() => {
    if (session) document.getElementById("sh-destination")?.focus();
  }, [session]);
  const scrollTo = (id: string) =>
    document.getElementById(id)?.scrollIntoView({
      block: "start",
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
    });
  const chooseTopic = () => {
    scrollTo("sh-curriculum");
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
  const resume = model.topics.find((t) => t.topic.id === model.resumeTopicId);
  if (session)
    return (
      <FocusShell subjectId={model.subject.id}>
        <LearningSession
          reviewMode={reviewMode && session.some(u=>u.status==="needs_review")}
          key={session.map((u) => u.id).join("|")}
          units={session}
          language={language}
          subjectLabel={model.subject.name[language]}
          onClose={() => setSession(null)}
          onFinish={(result) => onSave(result, session)}
        />
      </FocusShell>
    );
  return (
    <div
      className={`sh-page ${topic ? "is-workspace" : "is-map"}`}
      data-studio-subject={model.subject.id}
    >
      {reviewMode && <p className="sh-alert" role="status">{tr(language,"FOUNDER PREVIEW · needs_review. Редакциялық сынақ; оқу дәлелі, XP немесе approval жазылмайды.","FOUNDER PREVIEW · needs_review. Редакционный тест; учебные доказательства, XP и approval не записываются.")}</p>}
      {reviewError && <p className="sh-alert" role="alert">{tr(language,"Жеке preview қолжетімсіз. Founder рұқсаты қажет немесе сервер қатесін қайталап көр.","Приватный preview недоступен. Требуется доступ founder или повтор после ошибки сервера.")}</p>}
      <header className="sh-toolbar">
        <button className="sh-text-button" onClick={onBack}>
          <ArrowLeft size={17} />
          {tr(language, "Басты бетке", "На главную")}
        </button>
        <span className="sh-studio-wordmark">
          SQUAD <b>LEARNING STUDIO</b>
        </span>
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
      {!topic && (
        <section
          className={`sh-hero ${model.subject.id === "history" ? "hv-subject-hero" : ""}`}
        >
          {model.subject.id === "history" ? (
            <HistorySubjectVisual language={language} />
          ) : (
            <SubjectMotif subjectId={model.subject.id} />
          )}
          <span className="sh-kicker">
            UBT SQUAD / {model.subject.name[language]}
          </span>
          <h1>{model.subject.name[language]}</h1>
          <div className="sh-hero-meta">
            <span>
              {model.topics.length} {tr(language, "тақырып", "тем")}
            </span>
            <span>
              {model.spec.sections.length} {tr(language, "бөлім", "разделов")}
            </span>
            <span>
              {model.bankPending ||
              contentStatus === "loading" ||
              contentStatus === "error"
                ? "—"
                : model.topicsWithContent}{" "}
              {tr(language, "материалы бар тақырып", "тем с материалом")}
            </span>
          </div>
          <p className="sh-hero-statement">
            {tr(
              language,
              "Тұтас көр. Бір қадамнан баста.",
              "Увидь целое. Начни с одного шага.",
            )}
          </p>
          <div className="sh-hero-buttons">
            <button className="sh-button sh-button-gold" onClick={primary}>
              {model.resumeTopicId
                ? tr(language, "Жалғастыру", "Продолжить")
                : tr(language, "Оқуды бастау", "Начать учиться")}
              <ArrowRight size={18} />
            </button>
            {resume && (
              <span className="sh-resume-label">
                {resume.topic.officialName}
              </span>
            )}
            <a
              className="sh-source-link"
              href={model.spec.sourceUrl}
              target="_blank"
              rel="noreferrer"
            >
              {tr(language, "ҰБТ құрылымы", "Структура ЕНТ")} ↗
            </a>
          </div>
        </section>
      )}
      {!topic && model.subject.id === "math" && (
        <MathCourseBuildStatus model={model} language={language} contentStatus={contentStatus} />
      )}
      <div className="sh-provider-status">
        {contentStatus === "ready" && publishedContentCount === 0 && (
          <p className="sh-muted sh-small" role="status">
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
        {model.evidence.status === "error" && (
          <p className="sh-alert" role="alert">
            {tr(
              language,
              "Жеке оқу тарихын жүктеу мүмкін болмады. Пән құрылымы қолжетімді.",
              "Не удалось загрузить личную историю. Структура предмета доступна.",
            )}{" "}
            <button className="sh-text-button" onClick={onRetry}>
              {tr(language, "Қайта көру", "Повторить")}
            </button>
          </p>
        )}
        {model.evidence.bankStatus === "error" && (
          <p className="sh-alert" role="alert">
            {tr(
              language,
              "Сұрақтар банкін жүктеу мүмкін болмады. Пән картасы қолжетімді.",
              "Не удалось загрузить банк вопросов. Карта предмета доступна.",
            )}{" "}
            <button className="sh-text-button" onClick={onRetry}>
              {tr(language, "Қайта көру", "Повторить")}
            </button>
          </p>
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
      </div>
      <div id="sh-destination" tabIndex={-1}>
        {topic ? (
          <TopicWorkspace
            onSelectSkill={model.subject.id === "history" ? setInitialSkillId : undefined}
            reviewMode={reviewMode}
            key={`${topic.topic.id}/${initialSkillId ?? "default"}`}
            initialSkillId={initialSkillId}
            contentStatus={contentStatus}
            topic={topic}
            model={model}
            language={language}
            onBack={() => setTopicId(null)}
            onStart={setSession}
          />
        ) : (
          <div className="sh-curriculum-layout">
            <aside
              className="sh-section-index"
              aria-label={tr(language, "Бөлімдер", "Разделы")}
            >
              <span className="sh-kicker">{model.subject.name[language]}</span>
              <p className="sh-small sh-muted">
                {tr(language, "Оқу бағытың", "Твой маршрут")}
              </p>
              {model.sections.map((s) => (
                <button
                  key={s.section.id}
                  onClick={() => {
                    setExpanded((e) => new Set([...e, s.section.id]));
                    requestAnimationFrame(() => scrollTo(s.section.id));
                  }}
                >
                  <span>{s.section.officialCode}</span>
                  {s.section.officialName}
                </button>
              ))}
            </aside>
            <div className="sh-sections">
              <div className="sh-curriculum-heading" id="sh-curriculum">
                <span className="sh-kicker">THE KNOWLEDGE ROADMAP</span>
                <h2>
                  {tr(language, "Сенің пән картаң", "Твоя карта предмета")}
                </h2>
                <p className="sh-muted">
                  {tr(
                    language,
                    model.subject.id === "math"
                      ? "Ресми тақырып — топтау. Оқу дағдысы — нақты сабақ. Тақырыпты ашып, дағдыны таңда."
                      : "Ресми тақырыптар. Өз бағытыңды таңда.",
                    model.subject.id === "math"
                      ? "Официальная тема — группа. Учебный навык — отдельный урок. Раскрой тему и выбери навык."
                      : "Официальные темы. Выбери своё направление.",
                  )}
                </p>
              </div>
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
                      size={18}
                    />
                  </button>
                  <div
                    id={`topics-${s.section.officialCode}`}
                    hidden={!expanded.has(s.section.id)}
                    className="sh-topics"
                  >
                    {s.topics.map((t) =>
                      model.subject.id === "math" ? (
                        <MathTopicCard
                          key={t.topic.id}
                          topic={t}
                          language={language}
                          contentStatus={contentStatus}
                          expanded={expandedTopics.has(t.topic.id)}
                          onToggle={() =>
                            setExpandedTopics((current) => {
                              const next = new Set(current);
                              next.has(t.topic.id)
                                ? next.delete(t.topic.id)
                                : next.add(t.topic.id);
                              return next;
                            })
                          }
                          onOpen={(skillId) => selectTopic(t.topic.id, skillId)}
                        />
                      ) : (
                        <TopicRow
                          key={t.topic.id}
                          topic={t}
                          language={language}
                          bankPending={model.bankPending}
                          onSelect={() => selectTopic(t.topic.id)}
                        />
                      ),
                    )}
                  </div>
                </section>
              ))}
            </div>
            <div className="sh-context-rail">
              <SquadThinks
                resume={resume}
                language={language}
                onContinue={resume ? primary : chooseTopic}
              />
              <section className="sh-context-proof">
                <span className="sh-kicker">KNOWLEDGE / EVIDENCE</span>
                {model.summary ? (
                  <>
                    <h3>
                      {tr(language, "Сенің дәлелдерің", "Твои доказательства")}
                    </h3>
                    <dl>
                      <div>
                        <dt>{tr(language, "Дәлелденген", "Доказано")}</dt>
                        <dd>{model.summary.proven}</dd>
                      </div>
                      <div>
                        <dt>{tr(language, "Үйренуде", "В процессе")}</dt>
                        <dd>{model.summary.learning}</dd>
                      </div>
                      <div>
                        <dt>
                          {tr(language, "Қайталау қажет", "Пора повторить")}
                        </dt>
                        <dd>{model.summary.reviewDue}</dd>
                      </div>
                    </dl>
                    <p className="sh-small sh-muted">
                      {tr(
                        language,
                        "Үйлесімді дағдылар бойынша",
                        "По совместимым навыкам",
                      )}
                    </p>
                  </>
                ) : (
                  <p>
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
                  </p>
                )}
                <p className="sh-context-note">
                  {tr(
                    language,
                    "Оқу материалы ≠ меңгеру",
                    "Учебный материал ≠ освоение",
                  )}
                </p>
              </section>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
