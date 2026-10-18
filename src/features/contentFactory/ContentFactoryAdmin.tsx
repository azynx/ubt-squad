import { useEffect, useState } from "react";
import { useApp } from "../../context/AppContext";
import { auth } from "../../lib/firebase";
import { apiFetch } from "../../lib/apiFetch";
import type {
  FactoryUnit,
  FactoryRequest,
} from "../../../server/contentFactory/types";
import type {
  CurriculumSubject,
  OfficialSpecification,
  InternalSkill,
  LearningRecipe,
} from "../../curriculum/types";
import "./contentFactory.css";
import { AuditedBatchCards, BatchReviewDialog } from "./AuditedBatchCards";
import type { AuditedBatchReport } from "../../../server/contentFactory/batchTypes";

interface Queue {
  batches: AuditedBatchReport[];
  units: FactoryUnit[];
  coverage: any[];
  curriculum: {
    subjects: CurriculumSubject[];
    specifications: OfficialSpecification[];
    skills: InternalSkill[];
    recipes: LearningRecipe[];
  };
}
export function ContentFactoryAdmin() {
  const { firebaseUser } = useApp();
  const allowed =
    !!firebaseUser &&
    firebaseUser.uid === auth.currentUser?.uid &&
    firebaseUser.email === "dalelhanali517@gmail.com" &&
    firebaseUser.emailVerified;
  return allowed ? (
    <FactoryEditor key={firebaseUser.uid} uid={firebaseUser.uid} />
  ) : (
    <p role="status">Administrator access required.</p>
  );
}
function FactoryEditor({ uid }: { uid: string }) {
  const [batchReview, setBatchReview] = useState<{report: AuditedBatchReport; audit: unknown; mode: "approve" | "publish"} | null>(null);
  const [batchProgress, setBatchProgress] = useState("");
  const [batchStopped, setBatchStopped] = useState(false);
  const [queue, setQueue] = useState<Queue | null>(null),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false),
    [selected, setSelected] = useState(""),
    [scope, setScope] = useState("math"),
    [skillId, setSkillId] = useState(""),
    [action, setAction] = useState<FactoryRequest["learningAction"]>("learn"),
    [recipeAction, setRecipeAction] = useState(""),
    [language, setLanguage] = useState<"kk" | "ru">("kk"),
    [note, setNote] = useState(""),
    [ack, setAck] = useState<string[]>([]),
    [editing, setEditing] = useState(false),
    [payload, setPayload] = useState(""),
    [filter, setFilter] = useState("needs_review");
  const load = async (signal?: AbortSignal) => {
    const r = await apiFetch("/api/content-factory", { signal });
    if (!r.ok)
      throw new Error(
        r.status === 403
          ? "Administrator access required."
          : "Review queue unavailable. Retry.",
      );
    const data = await r.json();
    if (auth.currentUser?.uid === uid) {
      setQueue(data);
      setError("");
    }
  };
  useEffect(() => {
    const c = new AbortController();
    void load(c.signal).catch((e) => {
      if (!c.signal.aborted) setError(e.message);
    });
    return () => c.abort();
  }, [uid]);
  const unit = queue?.units.find((u) => u.id === selected);
  const unitSpec = queue?.curriculum.specifications.find(
      (s) => s.id === unit?.specId,
    ),
    unitSection = unitSpec?.sections.find(
      (s) => s.id === unit?.officialSectionId,
    ),
    unitTopic = unitSection?.topics.find((t) => t.id === unit?.officialTopicId),
    unitSkill = queue?.curriculum.skills.find(
      (s) => s.skillId === unit?.skillId,
    );
  const spec = queue?.curriculum.specifications.find(
      (s) => s.subjectId === scope,
    ),
    skills =
      queue?.curriculum.skills.filter(
        (s) => s.specId === spec?.id && s.mappingReview === "reviewed",
      ) ?? [],
    skill = skills.find((s) => s.skillId === skillId) ?? skills[0],
    recipe = queue?.curriculum.recipes.find(
      (r) => r.id === skill?.learningRecipeId,
    ),
    proof = action === "learn" ? "understand" : action,
    steps = recipe?.steps.filter((s) => s.proofTypes.includes(proof)) ?? [],
    step = steps.find((s) => s.action === recipeAction) ?? steps[0];
  const operation = async (fn: () => Promise<void>) => {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      await fn();
      if (auth.currentUser?.uid === uid) await load();
    } catch (e) {
      if (auth.currentUser?.uid === uid) {
        // A stopped multi-chunk operation may already have committed earlier
        // chunks. Refresh real counts; never claim an all-or-nothing rollback.
        await load().catch(() => {});
        setError((e as Error).message);
        if (batchReview) {
          setBatchStopped(true);
          const response = await apiFetch(`/api/content-factory/batches/${encodeURIComponent(batchReview.report.key)}/report`).catch(() => null);
          const current = response?.ok ? await response.json().catch(() => null) : null;
          if (auth.currentUser?.uid === uid) {
            if (current?.report) setBatchReview(previous => previous ? {...previous, ...current} : null);
            setBatchProgress(`${(e as Error).message}. ${current?.report ? `${current.report.published} / ${current.report.totalUnits} published; ${current.report.approved} approved remain.` : "Current counts unavailable; refresh before retrying."} Close and reopen the report before retrying; earlier committed chunks remain saved.`);
          }
        }
      }
    } finally {
      if (auth.currentUser?.uid === uid) setBusy(false);
    }
  };
  const post = async (path: string, body: unknown) => {
    if (auth.currentUser?.uid !== uid) throw new Error("Account changed");
    const r = await apiFetch(path, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = await r.json();
    if (!r.ok) throw new Error(data.error ?? "Operation failed");
    if (auth.currentUser?.uid !== uid) throw new Error("Account changed");
    return data;
  };
  const choose = (u: FactoryUnit) => {
    setSelected(u.id);
    setNote("");
    setAck([]);
    setEditing(false);
    setPayload(
      JSON.stringify(
        {
          payload: u.payload,
          ...(u.answerModel ? { answerModel: u.answerModel } : {}),
        },
        null,
        2,
      ),
    );
  };
  const generate = () =>
    operation(async () => {
      if (!spec || !skill || !step)
        throw new Error("Select a reviewed curriculum skill");
      const section = spec.sections.find((s) =>
          s.topics.some((t) => skill.officialTopicIds.includes(t.id)),
        )!,
        topic = section.topics.find((t) =>
          skill.officialTopicIds.includes(t.id),
        )!;
      const request: FactoryRequest = {
        subjectId: scope,
        specId: spec.id,
        officialSectionId: section.id,
        officialTopicId: topic.id,
        skillId: skill.skillId,
        learningAction: action,
        recipeAction: step.action,
        proofType: proof,
        difficulty: action === "challenge" ? "hard" : "medium",
        questionFormat: spec.questionFormats[0].format,
        language,
        contentType:
          action === "learn"
            ? "explanation"
            : recipe?.id === "informatics"
              ? "code_trace"
              : "single_select",
      };
      const data = await post("/api/content-factory/generate", request);
      choose(data.unit);
      setFilter("needs_review");
    });
  const review = (op: "approve" | "reject" | "edit" | "publish" | "archive") =>
    operation(async () => {
      if (!unit) return;
      const edit = op === "edit" ? JSON.parse(payload) : {};
      await post("/api/content-factory/units/" + unit.id, {
        operation: op,
        expectedRevision: unit.revision,
        note,
        acknowledgedWarnings: ack,
        ...edit,
      });
      setEditing(false);
      setAck([]);
    });
  const viewBatch = (key: string, mode?: "approve" | "publish") => operation(async () => {
    const response = await apiFetch(`/api/content-factory/batches/${encodeURIComponent(key)}/report`);
    const data = await response.json();
    if (!response.ok) throw new Error(data.error ?? "Batch report unavailable");
    if (auth.currentUser?.uid !== uid) throw new Error("Account changed");
    setBatchProgress("");
    setBatchStopped(false);
    setBatchReview({...data, mode: mode ?? (data.report.needsReview ? "approve" : "publish")});
  });
  const publishBatch = (note: string, acknowledgedWarnings: string[]) => operation(async () => {
    if (!batchReview || batchReview.mode !== "publish") return;
    let report = batchReview.report;
    while (report.approved > 0) {
      const previousPublished = report.published;
      const result = await post(`/api/content-factory/batches/${encodeURIComponent(report.key)}/publish`, {
        reviewToken:report.reviewToken, note, acknowledgedWarnings,
      });
      if (!result.publishedThisRequest || !result.report || result.report.published <= previousPublished)
        throw new Error("Batch publication did not return verified progress; reload report");
      report = result.report;
      setBatchReview(previous => previous ? {...previous, report} : null);
      setBatchProgress(`${report.published} / ${report.totalUnits} published · ${report.approved} approved remain`);
      await load();
      if (!result.hasMore) break;
    }
  });
  const approveBatch = (note: string, acknowledgedWarnings: string[]) => operation(async () => {
    if (!batchReview) return;
    let report = batchReview.report;
    while (report.needsReview > 0) {
      const result = await post(`/api/content-factory/batches/${encodeURIComponent(report.key)}/approve`, {
        reviewToken: report.reviewToken, note, acknowledgedWarnings,
      });
      if (!result.approvedThisRequest || !result.report || result.publishedThisRequest !== 0)
        throw new Error("Batch approval did not return verified progress; reload report");
      report = result.report;
      setBatchReview(previous => previous ? {...previous, report} : null);
      setBatchProgress(`${report.approved} approved · ${report.needsReview} still need review · no publication`);
      await load();
      if (!result.hasMore) break;
    }
  });
  return (
    <main className="cf-admin">
      <header>
        <span>UBT SQUAD / EDITORIAL</span>
        <h1>Content Factory</h1>
        <p>
          Draft → validation → editorial review → approve → deliberate publish.
          Automatic checks do not establish educational quality.
        </p>
      </header>
      {error && (
        <p role="alert" className="cf-error">
          {error}
        </p>
      )}
      <button disabled={busy} onClick={() => operation(() => load())}>
        Refresh queue
      </button>
      {queue && (
        <>
          <AuditedBatchCards batches={queue.batches ?? []} busy={busy} onView={viewBatch}/>
          {batchReview && <BatchReviewDialog key={`${batchReview.report.key}:${batchReview.mode}`} batch={batchReview.report}
            audit={batchReview.audit} busy={busy} progress={batchProgress}
            stopped={batchStopped} mode={batchReview.mode} onClose={() => setBatchReview(null)} onApprove={approveBatch} onPublish={publishBatch}/>}
          <section className="cf-panel">
            <h2>Generate one draft</h2>
            <div className="cf-fields">
              <label>
                Subject
                <select
                  value={scope}
                  onChange={(e) => {
                    setScope(e.target.value);
                    setSkillId("");
                    setRecipeAction("");
                  }}
                >
                  {queue.curriculum.subjects.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name.kk}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Reviewed skill
                <select
                  value={skill?.skillId ?? ""}
                  onChange={(e) => {
                    setSkillId(e.target.value);
                    setRecipeAction("");
                  }}
                >
                  {skills.map((s) => (
                    <option key={s.skillId} value={s.skillId}>
                      {s.name.kk}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Action
                <select
                  value={action}
                  onChange={(e) => {
                    setAction(e.target.value as any);
                    setRecipeAction("");
                  }}
                >
                  {["learn", "apply", "transfer", "recall", "challenge"].map(
                    (a) => (
                      <option key={a}>{a}</option>
                    ),
                  )}
                </select>
              </label>
              <label>
                Recipe step
                <select
                  value={step?.action ?? ""}
                  onChange={(e) => setRecipeAction(e.target.value)}
                >
                  {steps.map((s) => (
                    <option key={s.action} value={s.action}>
                      {s.name.ru}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Language
                <select
                  value={language}
                  onChange={(e) => setLanguage(e.target.value as any)}
                >
                  <option>kk</option>
                  <option>ru</option>
                </select>
              </label>
            </div>
            <button disabled={busy || !step} onClick={generate}>
              Generate needs_review draft
            </button>
            <p>One request / one unit. No automatic publication.</p>
          </section>
          <div className="cf-layout">
            <aside className="cf-panel">
              <h2>Review queue</h2>
              <label>
                Status
                <select
                  value={filter}
                  onChange={(e) => setFilter(e.target.value)}
                >
                  {[
                    "all",
                    "needs_review",
                    "approved",
                    "rejected",
                    "published",
                    "archived",
                  ].map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
              </label>
              {queue.units
                .filter((u) => filter === "all" || u.status === filter)
                .map((u) => (
                  <button
                    key={u.id}
                    className={selected === u.id ? "cf-selected" : ""}
                    onClick={() => choose(u)}
                  >
                    {u.payload.title}
                    <small>
                      {u.subjectId} · {u.learningAction} · {u.language} · v
                      {u.version} · {u.status}
                    </small>
                  </button>
                ))}
            </aside>
            <section className="cf-panel">
              {unit ? (
                <>
                  <h2>{unit.payload.title}</h2>
                  <p>
                    {
                      queue.curriculum.subjects.find(
                        (s) => s.id === unit.subjectId,
                      )?.name.kk
                    }{" "}
                    / {unitSection?.officialName} / {unitTopic?.officialName}
                  </p>
                  <p>{unitSkill?.name.kk}</p>
                  <dl>
                    {[
                      "id",
                      "subjectId",
                      "specId",
                      "officialSectionId",
                      "officialTopicId",
                      "skillId",
                      "learningAction",
                      "recipeAction",
                      "proofType",
                      "language",
                      "difficulty",
                      "status",
                      "version",
                    ].map((k) => (
                      <div key={k}>
                        <dt>{k}</dt>
                        <dd>{String((unit as any)[k])}</dd>
                      </div>
                    ))}
                  </dl>
                  <h3>Content and correct answer</h3>
                  <pre>
                    {JSON.stringify(
                      { payload: unit.payload, answerModel: unit.answerModel },
                      null,
                      2,
                    )}
                  </pre>
                  <h3>Validation</h3>
                  {unit.validationResults.errors.map((e) => (
                    <p className="cf-error" key={e}>
                      {e}
                    </p>
                  ))}
                  {unit.validationResults.warnings.map((w) => (
                    <label className="cf-check" key={w}>
                      <input
                        type="checkbox"
                        checked={ack.includes(w)}
                        onChange={(e) =>
                          setAck((a) =>
                            e.target.checked
                              ? [...a, w]
                              : a.filter((x) => x !== w),
                          )
                        }
                      />
                      {w}
                    </label>
                  ))}
                  <pre>
                    {JSON.stringify(
                      {
                        checks: unit.validationResults.checks,
                        duplicateIds: unit.validationResults.duplicateIds,
                        nearDuplicateIds:
                          unit.validationResults.nearDuplicateIds,
                        generation: unit.generationMetadata,
                        provenance: unit.provenance,
                        reviews: unit.reviewMetadata,
                      },
                      null,
                      2,
                    )}
                  </pre>
                  <label>
                    Editorial reasoning (required, at least 12 characters)
                    <textarea
                      required minLength={12} maxLength={3000} disabled={busy}
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                      placeholder="Verify skill fit, correctness, language, distractors, duplicates and limitations."
                    />
                  </label>
                  {unit.status === "approved" && <p>Жариялау үшін редакциялық түсіндірме және барлық ескертулерді растау қажет.</p>}
                  {editing && (
                    <label>
                      Edited payload / answer model
                      <textarea
                        className="cf-json"
                        value={payload}
                        onChange={(e) => setPayload(e.target.value)}
                      />
                    </label>
                  )}
                  <div className="cf-actions">
                    <button
                      disabled={busy}
                      onClick={() => {
                        if (editing) void review("edit");
                        else setEditing(true);
                      }}
                    >
                      {editing
                        ? "Save edited draft"
                        : "Edit / create new version"}
                    </button>
                    {["needs_review", "draft"].includes(unit.status) && (
                      <button disabled={busy} onClick={() => review("approve")}>
                        Approve
                      </button>
                    )}
                    {["needs_review", "draft", "approved"].includes(
                      unit.status,
                    ) && (
                      <button disabled={busy} onClick={() => review("reject")}>
                        Reject
                      </button>
                    )}
                    {unit.status === "approved" && (
                      <button disabled={busy || note.trim().length < 12 || note.length > 3000 ||
                        unit.validationResults.warnings.some(w => !ack.includes(w)) ||
                        unit.validationResults.errors.length > 0 || unit.validationResults.duplicateIds.length > 0}
                        onClick={() => review("publish")}>
                        Publish reviewed version
                      </button>
                    )}
                    {unit.status === "published" && (
                      <button disabled={busy} onClick={() => review("archive")}>
                        Archive
                      </button>
                    )}
                  </div>
                </>
              ) : (
                <p>Select a unit for editorial review.</p>
              )}
            </section>
          </div>
          <section className="cf-panel">
            <h2>Factory coverage</h2>
            <p>
              Per-language pack counts concern Factory releases. Existing
              starter/canonical content remains in Subject Hub.
            </p>
            <div className="cf-table">
              <table>
                <thead>
                  <tr>
                    {[
                      "Subject",
                      "Topics",
                      "Skills",
                      "Published",
                      "Full KK/RU",
                      "Partial KK/RU",
                      "Uncovered KK/RU",
                      "Review",
                      "Rejected",
                    ].map((t) => (
                      <th key={t}>{t}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {queue.coverage.map((s) => (
                    <tr key={s.subjectId}>
                      <td>{s.subjectId}</td>
                      <td>{s.officialTopics}</td>
                      <td>{s.internalSkills}</td>
                      <td>{s.publishedUnits}</td>
                      <td>
                        {s.languages.map((l: any) => l.fullPacks).join(" / ")}
                      </td>
                      <td>
                        {s.languages
                          .map((l: any) => l.partialPacks)
                          .join(" / ")}
                      </td>
                      <td>
                        {s.languages
                          .map((l: any) => l.uncoveredSkills)
                          .join(" / ")}
                      </td>
                      <td>{s.needsReviewUnits}</td>
                      <td>{s.rejectedUnits}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}
    </main>
  );
}
