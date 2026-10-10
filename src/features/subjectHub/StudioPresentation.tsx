import { useId, type ReactNode } from "react";
import { ArrowRight, Check, Minus } from "lucide-react";
import type { HubTopic } from "./model";
import type { HubLanguage } from "./types";
import { availabilityLabels, knowledgeLabels, tr } from "./copy";
import { MathDisplay } from "../mathVisuals/MathDisplay";

/** Original decorative subject scenes; geometry conveys no student evidence. */
export function SubjectMotif({ subjectId }: { subjectId: string }) {
  const id = useId();
  const reading = subjectId === "reading_literacy" || subjectId.includes("language");
  const history = subjectId.includes("history");
  return (
    <svg className="sh-motif" viewBox="0 0 420 300" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id={id} x1="80" y1="30" x2="320" y2="280" gradientUnits="userSpaceOnUse">
          <stop stopColor="#c3b2ff"/><stop offset="1" stopColor="#6a47db"/>
        </linearGradient>
      </defs>
      <ellipse cx="218" cy="262" rx="140" ry="15" fill="#090e28" opacity=".3"/>
      <circle cx="214" cy="145" r="118" stroke="#b5a8ee" strokeOpacity=".28"/>
      <ellipse cx="214" cy="145" rx="178" ry="66" transform="rotate(-25 214 145)" stroke="#b5a8ee" strokeOpacity=".4"/>
      <circle cx="354" cy="64" r="12" fill="#ffcf58"/>
      <path d="m54 170 7-16 7 16 16 7-16 7-7 16-7-16-16-7Z" fill="#9ee6c5"/>
      <path d="m310 220 5-11 5 11 11 5-11 5-5 11-5-11-11-5Z" fill="#ffcf58"/>
      {subjectId === "cs" ? (
        <g transform="rotate(-8 220 150)">
          <rect x="103" y="68" width="239" height="172" rx="18" fill="#393577"/>
          <rect x="91" y="52" width="239" height="172" rx="18" fill={`url(#${id})`} stroke="#d4c8ff"/>
          <path d="M91 88h239" stroke="#d4c8ff"/><circle cx="110" cy="71" r="4" fill="#ffcf58"/><circle cx="124" cy="71" r="4" fill="#9ee6c5"/>
          <path d="m159 120-25 27 25 27m102-54 25 27-25 27" stroke="#fff" strokeWidth="9" strokeLinecap="round"/>
          <path d="m220 115-20 65" stroke="#ffcf58" strokeWidth="9" strokeLinecap="round"/>
          <path d="M134 197h47m17 0h65" stroke="#9ee6c5" strokeWidth="6" strokeLinecap="round"/>
        </g>
      ) : reading ? (
        <g transform="rotate(-10 220 155)">
          <path d="M82 97q66-29 131 4 65-33 131-4v150q-65-24-131 1-65-25-131-1Z" fill="#7052c6"/>
          <path d="M82 77q66-29 131 4 65-33 131-4v150q-65-24-131 1-65-25-131-1Z" fill="#f2eaff" stroke="#d2bfff" strokeWidth="3"/>
          <path d="M213 81v147" stroke="#baa7da" strokeWidth="3"/>
          <path d="M108 112h70m-70 20h70m-70 20h54m83-40h70m-70 20h70m-70 20h54" stroke="#817397" strokeWidth="5" strokeLinecap="round"/>
          <path d="M235 170h70" stroke="#ffcf58" strokeWidth="12"/><path d="M158 69v69l14-9 14 9V69" fill="#a99bea"/>
        </g>
      ) : history ? (
        <g>
          <path d="m96 239 25-13h197l26 13v17H96Z" fill="#9273dc"/>
          <path d="M124 226V121l29-23 29 23v105m54 0V121l29-23 29 23v105" fill={`url(#${id})`} stroke="#cfc0ff" strokeWidth="3"/>
          <path d="M176 226v-88h65v88" fill="#cab6ff"/><path d="m161 138 48-47 48 47" fill="#9ee6c5"/>
          <path d="M196 226v-41q13-24 26 0v41" fill="#393577"/>
          <circle cx="209" cy="65" r="15" fill="#ffcf58"/><path d="M139 143h26m86 0h26" stroke="#ffcf58" strokeWidth="7"/>
        </g>
      ) : (
        <g>
          <path d="m102 177 70-117 69 117Z" fill={`url(#${id})`} stroke="#cfbdff" strokeWidth="3"/>
          <path d="m172 60 0 117h69" stroke="#7756c6" strokeWidth="3"/>
          <path d="m182 192 54-31 53 31v61l-53 30-54-30Z" fill="#8ad9bb"/>
          <path d="m182 192 54 31 53-31m-53 31v60" stroke="#397f72" strokeWidth="3"/>
          <circle cx="286" cy="117" r="41" fill="#ffcf58"/>
          <path d="M257 117h58m-29-29v58" stroke="#c08a31" strokeWidth="3"/>
          <rect x="59" y="200" width="72" height="54" rx="12" transform="rotate(-13 59 200)" fill="#edd8fc"/>
          <path d="m77 225 10 9 15-28h16" stroke="#7954be" strokeWidth="4" strokeLinecap="round"/>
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
        {topic.skills.some(s=>s.skill.skillId.endsWith("_a1") || s.units.some(u=>u.content.historyStage)) && <span className="sh-topic-proof">{tr(language,"Гранулярлы оқу жолы — тақырыпты аш","Гранулярный учебный путь — открой тему")}</span>}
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
  mathReference,
}: {
  correct: boolean;
  feedback?: string;
  language: HubLanguage;
  mathReference?: string;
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
      {mathReference && feedback?.includes(mathReference) ? (
        <>
          <p>{feedback.slice(0, feedback.indexOf(mathReference))}</p>
          <MathDisplay
            expression={mathReference}
            label={tr(
              language,
              "Шешімді тексеру өрнегі",
              "Выражение для проверки решения",
            )}
          />
          <p>
            {feedback.slice(
              feedback.indexOf(mathReference) + mathReference.length,
            )}
          </p>
        </>
      ) : (
        <p>{feedback}</p>
      )}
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
