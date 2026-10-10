import { ArrowRight, ChevronDown } from "lucide-react";
import {
  MATH_SKILL_DEFINITIONS,
  MATH_PACK_SLOTS,
  MATH_PILOT_REUSE_CANDIDATES,
  mathSkillId,
} from "../../curriculum/mathCourse";
import type { HubTopic, SubjectHubModel } from "./model";
import type { HubLanguage, LearningAction } from "./types";
import { tr } from "./copy";
import production from "../../curriculum/mathProductionStatus.json";

type HubSkill = HubTopic["skills"][number];
export type PublishedContentStatus = "loading" | "ready" | "error" | undefined;
const definitions = new Map(
  MATH_SKILL_DEFINITIONS.map((d) => [mathSkillId(d.id), d]),
);
export const mathTopicSkills = (topic: HubTopic) =>
  topic.skills.filter((s) => definitions.has(s.skill.skillId));
/** Old foundation/pilot ownership is retained. Never attribute its units to split skills. */
export const mathCompatibilitySkills = (topic: HubTopic) =>
  topic.skills.filter(
    (s) =>
      !definitions.has(s.skill.skillId) &&
      s.units.some((u) => u.status === "published"),
  );
export function mathSkillCoverage(skill: HubSkill) {
  const units = [
    ...new Map(
      skill.units
        .filter((u) => u.status === "published")
        .map((u) => [u.logicalId ?? u.id, u]),
    ).values(),
  ];
  const slots = [...MATH_PACK_SLOTS];
  for (const u of units) {
    const index = slots.findIndex(
      (s) =>
        s.action === u.action &&
        s.recipeAction === u.recipeAction &&
        s.proofType === u.proofType &&
        s.difficulty === u.difficulty,
    );
    if (index !== -1) slots.splice(index, 1);
  }
  return {
    ready: units.length,
    actions: [...new Set(units.map((u) => u.action))],
    complete: slots.length === 0,
  };
}

const visualNames: Record<string, { kk: string; ru: string }> = {
  root_tiles: { kk: "Түбір моделі", ru: "Модель корня" },
  angle: { kk: "Бұрыш сызбасы", ru: "Схема угла" },
  triangle: { kk: "Үшбұрыш", ru: "Треугольник" },
  circle: { kk: "Шеңбер", ru: "Окружность" },
  coordinate: { kk: "Координаталар", ru: "Координаты" },
  vector: { kk: "Вектор", ru: "Вектор" },
  solid: { kk: "Кеңістіктегі дене", ru: "Пространственная фигура" },
};
const actions: LearningAction[] = [
  "learn",
  "apply",
  "transfer",
  "recall",
  "challenge",
];

export function MathSkillRow({
  skill,
  index,
  language,
  onOpen,
  selected,
  contentStatus,
}: {
  skill: HubSkill;
  index: number;
  language: HubLanguage;
  onOpen: () => void;
  selected?: boolean;
  contentStatus?: PublishedContentStatus;
}) {
  const coverage = mathSkillCoverage(skill),
    definition = definitions.get(skill.skill.skillId)!;
  const proofCount = Object.values(skill.passport.proofs).filter(
    (p) => p.state === "supported",
  ).length;
  return (
    <button
      className={`sh-math-skill ${selected ? "is-active" : ""}`}
      data-math-skill={skill.skill.skillId}
      aria-pressed={selected}
      onClick={onOpen}
    >
      <span className="sh-math-skill-number">
        {String(index + 1).padStart(2, "0")}
      </span>
      <span className="sh-math-skill-body">
        <strong>{skill.skill.name[language]}</strong>
        <span className="sh-math-skill-meta">
          <span data-material-count>
            {coverage.ready}/{MATH_PACK_SLOTS.length}{" "}
            {tr(language, "қолжетімді материал", "доступных материалов")}
          </span>
          {!coverage.ready && (
            <span>
              {contentStatus === "error"
                ? tr(language, "Жүктеу аяқталмады", "Загрузка не завершена")
                : contentStatus === "loading"
                  ? tr(language, "Жүктелуде…", "Загрузка…")
                  : tr(language, "Контент дайындалуда", "Контент готовится")}
            </span>
          )}
        </span>
        {coverage.actions.length > 0 && (
          <span className="sh-math-action-tags">
            {actions
              .filter((a) => coverage.actions.includes(a))
              .map((a) => (
                <span key={a}>
                  {a.toUpperCase()} · {tr(language, "бар", "доступно")}
                </span>
              ))}
          </span>
        )}
        {definition.visualRequirements.length > 0 && (
          <span className="sh-math-visual-label">
            {tr(language, "Сызба түрі (жоспар)", "Тип схемы (план)")}:{" "}
            {definition.visualRequirements
              .map((v) => visualNames[v][language])
              .join(" · ")}
          </span>
        )}
        {proofCount > 0 && (
          <span className="sh-math-evidence">
            {tr(language, "Расталған дәлел", "Подтверждённые доказательства")}:{" "}
            {proofCount}
          </span>
        )}
        {skill.events.length > 0 && (
          <span className="sh-math-evidence">
            {new Set(skill.events.map((e) => e.id)).size}{" "}
            {tr(
              language,
              "нақты оқу әрекеті · меңгеру емес",
              "реальных учебных действий · не освоение",
            )}
          </span>
        )}
      </span>
      <span className="sh-math-skill-open">
        {tr(language, "Ашу", "Открыть")} <ArrowRight size={17} />
      </span>
    </button>
  );
}

export function MathCourseBuildStatus({
  model,
  language,
  contentStatus,
}: {
  model: SubjectHubModel;
  language: HubLanguage;
  contentStatus?: PublishedContentStatus;
}) {
  const skills = model.topics.flatMap(mathTopicSkills);
  return (
    <section
      className="sh-math-build"
      aria-label={tr(language, "Курстың дайындық күйі", "Готовность курса")}
    >
      <div>
        <span className="sh-kicker">COURSE BUILD STATUS</span>
        <h2>
          {tr(
            language,
            "Құрылым дайын. Контент кезеңмен толықтырылады.",
            "Структура готова. Контент добавляется поэтапно.",
          )}
        </h2>
      </div>
      <dl>
        <div>
          <dd>{model.topics.length}</dd>
          <dt>{tr(language, "ресми тақырып", "официальных тем")}</dt>
        </div>
        <div>
          <dd>{skills.length}</dd>
          <dt>{tr(language, "оқу дағдысы", "учебных навыков")}</dt>
        </div>
        <div>
          <dd>{Object.keys(MATH_PILOT_REUSE_CANDIDATES).length}</dd>
          <dt>
            {tr(
              language,
              "редактор тексерген pilot units",
              "проверенных редактором pilot units",
            )}
          </dt>
        </div>
        <div>
          <dd>{skills.filter((s) => mathSkillCoverage(s).complete).length}</dd>
          <dt>
            {tr(
              language,
              "қолжетімді толық дағды пакеті",
              "доступных полных пакетов навыков",
            )}
          </dt>
        </div>
        <div>
          <dd>{skills.length * MATH_PACK_SLOTS.length}</dd>
          <dt>
            {tr(
              language,
              "жоспарланған KK материалы",
              "планируемых материалов KK",
            )}
          </dt>
        </div>
      </dl>
      <dl className="sh-math-production-counts">
        <div>
          <dd>{production.generated}</dd>
          <dt>
            {tr(
              language,
              "жасалған KK units · жеке кезек",
              "созданных KK units · приватная очередь",
            )}
          </dt>
        </div>
        <div>
          <dd>{production.validated}</dd>
          <dt>
            {tr(
              language,
              "техникалық тексерілген · редактор мақұлдауы емес",
              "технически проверено · не одобрение редактора",
            )}
          </dt>
        </div>
        <div>
          <dd>{production.approved}</dd>
          <dt>{tr(language, "Batch A–C мақұлданған", "одобрено в Batch A–C")}</dt>
        </div>
        <div>
          <dd>
            {contentStatus === "loading" || contentStatus === "error"
              ? "—"
              : skills.reduce(
                  (count, s) => count + mathSkillCoverage(s).ready,
                  0,
                )}
          </dd>
          <dt>
            {tr(
              language,
              "жүктелген жарияланған дағды материалы",
              "загруженных опубликованных материалов навыков",
            )}
          </dt>
        </div>
      </dl>
      <p>
        {tr(
          language,
          "145 оқу дағдысы — SQUAD оқу құрылымы, қосымша ресми ҰБТ тақырыптары емес. Pilot саны жарияланған контент санын білдірмейді. Жоспарланған материалдар әлі толық жарияланған жоқ.",
          "145 учебных навыков — учебная структура SQUAD, а не дополнительные официальные темы ЕНТ. Число pilot units не означает число опубликованных материалов. Планируемый контент ещё не опубликован полностью.",
        )}
      </p>
    </section>
  );
}

export function MathTopicCard({
  topic,
  language,
  expanded,
  onToggle,
  onOpen,
  contentStatus,
}: {
  topic: HubTopic;
  language: HubLanguage;
  expanded: boolean;
  onToggle: () => void;
  onOpen: (skillId?: string) => void;
  contentStatus?: PublishedContentStatus;
}) {
  const skills = mathTopicSkills(topic),
    compatibility = mathCompatibilitySkills(topic);
  const panelId = `math-skills-${topic.topic.officialCode}`;
  return (
    <div className="sh-math-topic-card">
      <button
        className="sh-topic sh-math-topic-toggle"
        data-topic={topic.topic.id}
        aria-expanded={expanded}
        aria-controls={panelId}
        onClick={onToggle}
      >
        <span className="sh-topic-code">{topic.topic.officialCode}</span>
        <span className="sh-topic-content">
          <small className="sh-kicker">
            {tr(language, "РЕСМИ ҰБТ ТАҚЫРЫБЫ", "ОФИЦИАЛЬНАЯ ТЕМА ЕНТ")}
          </small>
          <h4>{topic.topic.officialName}</h4>
          <span className="sh-topic-availability">
            {skills.length} {tr(language, "оқу дағдысы", "учебных навыков")}
          </span>
        </span>
        <ChevronDown className={expanded ? "is-open" : ""} size={20} />
      </button>
      <div className="sh-math-topic-skills" id={panelId} hidden={!expanded}>
        <div className="sh-math-topic-intro">
          <p>
            {tr(
              language,
              "Сабаққа дейін нақты дағдыны таңда.",
              "Перед занятием выбери конкретный навык.",
            )}
          </p>
          <button
            className="sh-text-button"
            data-math-workspace
            onClick={() => onOpen()}
          >
            {tr(language, "Тақырып кеңістігі", "Пространство темы")}{" "}
            <ArrowRight size={17} />
          </button>
        </div>
        {skills.map((skill, i) => (
          <MathSkillRow
            key={skill.skill.skillId}
            skill={skill}
            index={i}
            language={language}
            onOpen={() => onOpen(skill.skill.skillId)}
            contentStatus={contentStatus}
          />
        ))}
        {compatibility.length > 0 && (
          <div className="sh-math-compatibility">
            <p>
              {tr(
                language,
                "Бұрынғы материалдар бастапқы дағдысына тиесілі. Жаңа дағдылардың 10 материалдық жоспарына есептелмейді.",
                "Прежние материалы принадлежат исходному навыку. Они не засчитываются в план из 10 материалов нового навыка.",
              )}
            </p>
            {compatibility.map((s) => (
              <button
                className="sh-text-button"
                key={s.skill.skillId}
                data-math-existing={s.skill.skillId}
                onClick={() => onOpen(s.skill.skillId)}
              >
                {tr(
                  language,
                  "Бар материалдарды ашу",
                  "Открыть существующие материалы",
                )}{" "}
                · {s.skill.name[language]} <ArrowRight size={17} />
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
