import type { ReactNode } from "react";
import { ArrowRight, Check, Minus } from "lucide-react";
import type { HubTopic } from "./model";
import type { HubLanguage } from "./types";
import { availabilityLabels, knowledgeLabels, tr } from "./copy";

export function SubjectMotif({ subjectId }: { subjectId: string }) {
  const reading =
    subjectId === "reading_literacy" || subjectId.includes("language");
  const history = subjectId.includes("history");
  return (
    <svg
      className="sh-motif"
      viewBox="0 0 420 240"
      fill="none"
      aria-hidden="true"
    >
      {subjectId === "cs" ? (
        <g>
          <path d="M40 60h100v65h85v60h130M140 60v-30h160v95h55" />
          <path d="m55 160-18 18 18 18m50-36 18 18-18 18m-32 28 15-56" />
          <rect x="215" y="110" width="100" height="45" />
        </g>
      ) : reading ? (
        <g>
          <path d="M80 35h125m-125 25h110m-110 25h125m-125 25h80m45-75h125m-125 25h110m-110 25h125m-125 25h90M80 165h235" />
          <path
            className="sh-motif-accent"
            d="M75 86q60-7 128 0M230 85v32h102"
          />
        </g>
      ) : history ? (
        <g>
          <path d="M45 125h320M85 105v40m80-65v100m80-40v40m80-85v60" />
          <circle cx="165" cy="125" r="12" />
          <path className="sh-motif-accent" d="M165 125h80" />
        </g>
      ) : (
        <g>
          <path d="M45 195H380M80 220V25M80 60h290m-290 45h290m-290 45h290M145 25v190m65-190v190m65-190v190m65-190v190" />
          <path
            className="sh-motif-accent"
            d={
              subjectId === "physics"
                ? "M80 195Q160 0 335 80m-18-7 18 7-12 14"
                : "M80 195C150 193 157 50 225 48S285 165 370 35"
            }
          />
        </g>
      )}
    </svg>
  );
}

/** Passports render existing receipts verbatim; Apply never borrows a Twin proof. */
export function ProofPassport({
  skill,
  language,
}: {
  skill: HubTopic["skills"][number];
  language: HubLanguage;
}) {
  const state = skill.twin;
  return (
    <section
      className="sh-passport"
      aria-label={tr(language, "Дәлел паспорты", "Паспорт доказательств")}
    >
      <span className="sh-kicker">PROOF PASSPORT</span>
      <div className="sh-passport-title">
        <h3>{tr(language, "Дәлел паспорты", "Паспорт доказательств")}</h3>
        {state && (
          <span
            className={`sh-state sh-state-${state.knowledgeState}`}
            data-state={state.knowledgeState}
          >
            {knowledgeLabels[state.knowledgeState][language]}{" "}
            <span className="sh-proof-total">
              Proof{" "}
              {
                Object.values(state.proofs).filter(
                  (p) => p.state === "supported",
                ).length
              }
              /4
            </span>
          </span>
        )}
      </div>
      <div className="sh-proofs">
        {Object.entries(skill.passport.proofs).map(([kind, proof]) => (
          <div key={kind} data-proof={kind} data-proof-state={proof.state}>
            {proof.state === "supported" ? (
              <Check size={15} />
            ) : (
              <Minus size={15} />
            )}
            <strong>{kind}</strong>
            <small>
              {proof.state === "supported"
                ? tr(language, "Дәлел бар", "Есть доказательство")
                : proof.state === "insufficient"
                  ? tr(language, "Дерек жеткіліксіз", "Недостаточно данных")
                  : tr(language, "Әлі қолдау жоқ", "Пока не поддерживается")}
            </small>
          </div>
        ))}
      </div>
      {state ? (
        <>
          <dl className="sh-evidence-stats">
            {[
              [tr(language, "Жауаптар", "Попытки"), state.attempts],
              [
                tr(language, "Бірегей сұрақтар", "Уникальные вопросы"),
                state.uniqueQuestions,
              ],
              [
                tr(language, "Жауап дәлдігі", "Точность ответов"),
                state.accuracy === null ? "—" : `${state.accuracy}%`,
              ],
              [
                tr(language, "Қайталанатын қателер", "Повторяющиеся ошибки"),
                state.recurringMistakes,
              ],
            ].map(([label, value]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
          <details>
            <summary>
              {tr(language, "Неге бұл күйде?", "Почему это состояние?")}
            </summary>
            <p data-testid="hub-twin-reason">{state.reason}</p>
          </details>
          <p className="sh-muted sh-small">
            {tr(
              language,
              "Бұл күй таңдалған ескі дағдының дәлелін сипаттайды, бүкіл ресми тақырыпты емес.",
              "Состояние описывает доказательства выбранного совместимого навыка, а не всей официальной темы.",
            )}
          </p>
        </>
      ) : (
        <p className="sh-muted sh-small">
          {tr(
            language,
            "Бұл дағдыға диагностика әлі қолжетімсіз.",
            "Диагностика этого навыка пока недоступна.",
          )}
        </p>
      )}
    </section>
  );
}

export function TopicRow({
  topic,
  language,
  bankPending,
  onSelect,
}: {
  topic: HubTopic;
  language: HubLanguage;
  bankPending: boolean;
  onSelect: () => void;
}) {
  return (
    <button
      className="sh-topic"
      data-topic={topic.topic.id}
      data-availability={topic.availability}
      onClick={onSelect}
    >
      <span className="sh-topic-code">{topic.topic.officialCode}</span>
      <span className="sh-topic-content">
        <h4>
          <span className="sh-marker">{topic.topic.officialName}</span>
        </h4>
        <span className="sh-topic-availability">
          {bankPending
            ? tr(language, "Жүктелуде…", "Загрузка…")
            : availabilityLabels[topic.availability][language]}
        </span>
        {topic.skills
          .filter((s) => s.twin)
          .map((s) => (
            <span
              key={s.skill.skillId}
              className={`sh-topic-proof sh-state-${s.twin!.knowledgeState}`}
              data-skill-state={s.twin!.knowledgeState}
            >
              <span aria-hidden="true">
                {s.twin!.knowledgeState === "proven"
                  ? "✓"
                  : s.twin!.knowledgeState === "review_due"
                    ? "↺"
                    : "◇"}
              </span>{" "}
              {s.skill.name[language]} ·{" "}
              {knowledgeLabels[s.twin!.knowledgeState][language]} · Proof{" "}
              {
                Object.values(s.twin!.proofs).filter(
                  (p) => p.state === "supported",
                ).length
              }
              /4
            </span>
          ))}
      </span>
      <span className="sh-topic-arrow">
        <span>{tr(language, "Ашу", "Открыть")}</span>
        <ArrowRight size={18} />
      </span>
    </button>
  );
}

export function SquadThinks({
  resume,
  language,
  onContinue,
}: {
  resume: HubTopic | undefined;
  language: HubLanguage;
  onContinue: () => void;
}) {
  return (
    <aside className="sh-thinks" aria-label="SQUAD THINKS">
      <span className="sh-kicker">
        SQUAD THINKS <span aria-hidden="true">✳</span>
      </span>
      <p className="sh-small sh-muted">
        {tr(language, "Келесі пайдалы қадам", "Следующий полезный шаг")}
      </p>
      <h3>
        {resume
          ? resume.topic.officialName
          : tr(language, "Тақырыптан баста", "Начни с темы")}
      </h3>
      <p>
        {resume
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
      <button className="sh-text-button" onClick={onContinue}>
        {resume
          ? tr(language, "Тақырыпқа оралу", "Вернуться к теме")
          : tr(language, "Тақырыпты таңда", "Выбрать тему")}{" "}
        <ArrowRight size={16} />
      </button>
      <span className="sh-thinks-foot">
        {tr(language, "Нақты қадам. Өз қарқының.", "Один шаг. В своём темпе.")}
      </span>
    </aside>
  );
}

export function FeedbackPanel({
  correct,
  feedback,
  language,
}: {
  correct: boolean;
  feedback?: string;
  language: HubLanguage;
}) {
  return (
    <div
      className={`sh-feedback ${correct ? "is-correct" : "is-incorrect"}`}
      role="status"
    >
      <strong>
        {correct ? (
          <>
            <Check size={17} /> {tr(language, "Дұрыс", "Верно")}
          </>
        ) : (
          tr(language, "Қай жерде шатастың?", "Где возникла путаница?")
        )}
      </strong>
      <span className="sh-kicker">{tr(language, "ТАЛДАУ", "РАЗБОР")}</span>
      <p>{feedback}</p>
    </div>
  );
}

export function FocusShell({
  children,
  subjectId,
}: {
  children: ReactNode;
  subjectId: string;
}) {
  return (
    <div className="sh-page is-focus" data-studio-subject={subjectId}>
      <div id="sh-destination" tabIndex={-1}>
        {children}
      </div>
    </div>
  );
}
