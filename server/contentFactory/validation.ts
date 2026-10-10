import { createHash } from "node:crypto";
import { FactoryError as Error } from "./errors";
import { validateGenerationRequest } from "../../src/curriculum/generation";
import {
  unitErrors,
  isAssessment,
} from "../../src/features/subjectHub/contentValidation";
import type {
  FactoryRequest,
  FactoryUnit,
  ValidationResults,
  AnswerModel,
} from "./types";
import type { LearningUnit } from "../../src/features/subjectHub/types";
import { isGeometryVisual } from "../../src/features/subjectHub/geometry/model";

const requestKeys = [
  "subjectId",
  "specId",
  "officialSectionId",
  "officialTopicId",
  "skillId",
  "learningAction",
  "recipeAction",
  "proofType",
  "difficulty",
  "questionFormat",
  "language",
  "contentType",
];
export function validateRequest(
  input: unknown,
  at: string,
): asserts input is FactoryRequest {
  if (!input || typeof input !== "object" || Array.isArray(input))
    throw new Error("Invalid content request");
  const r = input as FactoryRequest;
  if (
    Object.keys(r).length !== requestKeys.length ||
    requestKeys.some((k) => typeof (r as any)[k] !== "string") ||
    Object.keys(r).some((k) => !requestKeys.includes(k))
  )
    throw new Error("Invalid request fields");
  if (
    !["learn", "apply", "transfer", "recall", "challenge"].includes(
      r.learningAction,
    )
  )
    throw new Error("Invalid learning action");
  if (
    ![
      "explanation",
      "example",
      "single_select",
      "multi_select",
      "code_trace",
      "code_debug",
      "reading_text",
      "short_answer",
      "interactive",
    ].includes(r.contentType)
  )
    throw new Error("Unsupported content type");
  const { recipeAction, contentType, learningAction, ...scope } = r;
  try {
    validateGenerationRequest(
      { ...scope, learningAction: recipeAction },
      at.slice(0, 10),
    );
  } catch (error) {
    throw new Error((error as Error).message);
  }
  if (
    (learningAction === "learn" &&
      !["understand", "trace", "debug", "inference"].includes(r.proofType)) ||
    (learningAction !== "learn" && r.proofType !== learningAction &&
      !(r.subjectId === "history" && learningAction === "apply" &&
        ["chronology", "cause_effect"].includes(r.proofType)))
  )
    throw new Error("Learning action/proof mismatch");
  const assessment = [
    "single_select",
    "multi_select",
    "code_trace",
    "code_debug",
    "short_answer",
  ].includes(contentType);
  if (learningAction !== "learn" && !assessment)
    throw new Error("Proof actions require an assessment");
  if (
    (contentType === "multi_select" &&
      r.questionFormat !== "multiple_choice") ||
    (["single_select", "code_trace", "code_debug"].includes(contentType) &&
      !["single_choice", "context_single_choice"].includes(r.questionFormat))
  )
    throw new Error("Question format/content mismatch");
}
export function hubUnit(u: FactoryUnit): LearningUnit {
  return {
    id: u.id,
    version: u.version,
    logicalId: u.logicalId,
    subjectId: u.subjectId,
    specId: u.specId,
    officialTopicId: u.officialTopicId,
    skillId: u.skillId,
    action: u.learningAction,
    recipeAction: u.recipeAction,
    proofType: u.proofType,
    language: u.language,
    contentType: u.contentType,
    content: u.payload,
    difficulty: u.difficulty,
    sourceType:
      u.sourceType === "canonical" ? "canonical_question" : u.sourceType,
    status:
      u.status === "published"
        ? "published"
        : u.status === "archived"
          ? "archived"
          : "needs_review",
    createdAt: u.createdAt,
    validation: {
      pipeline: "content-factory-v1",
      checks: u.validationResults.checks,
    },
    ...(u.canonicalQuestionId
      ? { canonicalQuestionId: u.canonicalQuestionId }
      : {}),
  };
}
const normalize = (s: string) =>
  s.normalize("NFKC").toLowerCase().replace(/\s+/g, " ").trim();
export const digest = (v: unknown) =>
  createHash("sha256").update(JSON.stringify(v)).digest("hex");
export function contentDigest(u: FactoryUnit): string {
  const {
    id,
    logicalId,
    version,
    revision,
    status,
    createdAt,
    updatedAt,
    generationMetadata,
    validationResults,
    reviewMetadata,
    ...content
  } = u;
  return digest(content);
}
function fingerprint(u: FactoryUnit, maskNumbers = false) {
  const text = normalize(
    [
      u.payload.title,
      u.payload.body,
      u.payload.prompt ?? "",
      u.payload.code ?? "",
    ].join(" "),
  );
  const answer = (u.payload.options ?? []).map((o) => normalize(o.text)).sort();
  const key = (u.payload.correctAnswerIds ?? [])
    .map((id) => u.payload.options?.find((o) => o.id === id)?.text ?? "")
    .map(normalize)
    .sort();
  const f = JSON.stringify([
    u.subjectId,
    u.skillId,
    u.language,
    u.learningAction,
    u.contentType,
    text,
    answer,
    key,
    u.payload.acceptedAnswers?.map(normalize).sort(),
  ]);
  return digest(maskNumbers ? f.replace(/\d+(?:[.,]\d+)?/g, "#") : f);
}
/** Small arithmetic parser: bounded literals/operators/sqrt only, no dynamic evaluation. */
/** Numeric choices may use an exact bounded integer fraction. No expression/code execution. */
export function numericOptionValue(text: string): number {
  text = text.replace(/−/g, "-");
  if (text.length > 64) return NaN;
  if (!text.includes("/")) return text.trim() ? Number(text) : NaN;
  if (!/^-?\d{1,12}\/[1-9]\d{0,11}$/.test(text)) return NaN;
  const [numerator, denominator] = text.split("/").map(Number);
  return numerator / denominator;
}
export function numericAnswer(expression: string): number {
  if (typeof expression !== "string" || expression.length > 240)
    throw new Error("Invalid numeric fixture");
  const compact = expression.replace(/\s/g, "");
  const tokens = compact.match(/sqrt|\d+(?:\.\d+)?|[()+*/^\-]/g) ?? [];
  if (tokens.join("") !== compact || !tokens.length || tokens.length > 80)
    throw new Error("Unsafe numeric fixture");
  let i = 0,
    depth = 0;
  const primary = (): number => {
    if (++depth > 20) throw new Error("Numeric nesting limit");
    let n: number;
    const t = tokens[i++];
    if (t === "-") n = -primary();
    else if (t === "(") {
      n = sum();
      if (tokens[i++] !== ")") throw new Error("Unclosed expression");
    } else if (t === "sqrt") {
      if (tokens[i++] !== "(") throw new Error("Expected sqrt argument");
      n = Math.sqrt(sum());
      if (tokens[i++] !== ")") throw new Error("Unclosed sqrt");
    } else if (t && /^\d/.test(t)) n = Number(t);
    else throw new Error("Invalid numeric token");
    depth--;
    return n;
  };
  const power = (): number => {
    const n = primary();
    return tokens[i] === "^" ? (i++, n ** unary()) : n;
  };
  const unary = (): number => (tokens[i] === "-" ? (i++, -unary()) : power());
  const product = (): number => {
    let n = unary();
    while (["*", "/"].includes(tokens[i])) {
      const op = tokens[i++],
        r = unary();
      n = op === "*" ? n * r : n / r;
    }
    return n;
  };
  const sum = (): number => {
    let n = product();
    while (["+", "-"].includes(tokens[i])) {
      const op = tokens[i++],
        r = product();
      n = op === "+" ? n + r : n - r;
    }
    return n;
  };
  const n = sum();
  if (i !== tokens.length || !Number.isFinite(n) || Math.abs(n) > 1e12)
    throw new Error("Invalid numeric result");
  return n;
}
export function traceAnswer(
  m: Extract<AnswerModel, { kind: "trace" }>,
): number {
  if (
    !["add", "multiply"].includes(m.operation) ||
    !Array.isArray(m.values) ||
    m.values.length < 1 ||
    m.values.length > 30 ||
    [m.initial, m.factor, ...m.values].some(
      (n) => !Number.isFinite(n) || Math.abs(n) > 10000,
    )
  )
    throw new Error("Invalid trace fixture");
  let value = m.initial;
  for (const n of m.values)
    value = m.operation === "add" ? value + n * m.factor : value * n * m.factor;
  if (!Number.isFinite(value) || Math.abs(value) > 1e12)
    throw new Error("Trace overflow");
  return value;
}
export function validateUnit(
  u: FactoryUnit,
  all: readonly FactoryUnit[],
  at: string,
  duplicateIndex?: DuplicateIndex,
): ValidationResults {
  const errors: string[] = [],
    warnings: string[] = [],
    checks: string[] = [];
  if (
    !u.payload ||
    typeof u.payload !== "object" ||
    Array.isArray(u.payload) ||
    typeof u.payload.title !== "string" ||
    typeof u.payload.body !== "string" ||
    (u.payload.options !== undefined &&
      (!Array.isArray(u.payload.options) ||
        u.payload.options.some(
          (o) => !o || typeof o.id !== "string" || typeof o.text !== "string",
        ))) ||
    (u.payload.correctAnswerIds !== undefined &&
      (!Array.isArray(u.payload.correctAnswerIds) ||
        u.payload.correctAnswerIds.some((s) => typeof s !== "string"))) ||
    (u.payload.acceptedAnswers !== undefined &&
      !Array.isArray(u.payload.acceptedAnswers))
  )
    return {
      checkedAt: at,
      errors: ["Malformed content payload"],
      warnings: [],
      checks: [],
      fingerprint: "",
      duplicateIds: [],
      nearDuplicateIds: [],
    };
  try {
    const {
      subjectId,
      specId,
      officialSectionId,
      officialTopicId,
      skillId,
      learningAction,
      recipeAction,
      proofType,
      difficulty,
      questionFormat,
      language,
      contentType,
    } = u;
    validateRequest(
      {
        subjectId,
        specId,
        officialSectionId,
        officialTopicId,
        skillId,
        learningAction,
        recipeAction,
        proofType,
        difficulty,
        questionFormat,
        language,
        contentType,
      },
      at,
    );
    checks.push("Reviewed current curriculum and recipe references");
  } catch (e) {
    errors.push((e as Error).message);
  }
  try {
    errors.push(...unitErrors(hubUnit(u), at.slice(0, 10)));
  } catch {
    errors.push("Malformed content payload");
  }
  if (
    !/^cf_[a-zA-Z0-9_-]{3,100}_v[1-9]\d*$/.test(u.id) ||
    u.id !== `${u.logicalId}_v${u.version}` ||
    !Number.isSafeInteger(u.version) ||
    u.version < 1
  )
    errors.push("Invalid immutable version identity");
  if (!["ai_generated", "authored", "canonical"].includes(u.sourceType))
    errors.push("Invalid source type");
  const payloadKeys = [
    "historyStage", "sourceReferences", "ancientVisual",
    "title",
    "body",
    "prompt",
    "code",
    "options",
    "correctAnswerIds",
    "acceptedAnswers",
    "feedback",
    "evidenceReference",
    "visual",
  ];
  if (
    !u.payload ||
    Object.keys(u.payload).some((k) => !payloadKeys.includes(k))
  )
    errors.push("Unexpected payload fields");
  if (u.payload?.options) {
    const choices = u.payload.options.map((o) => normalize(String(o.text)));
    if (new Set(choices).size !== choices.length)
      errors.push("Duplicate choices");
  }
  if (
    u.payload?.acceptedAnswers?.some((a) => typeof a !== "string" || !a.trim())
  )
    errors.push("Empty accepted answer");
  if (
    u.answerModel &&
    !["numeric", "trace", "index", "quote"].includes(u.answerModel.kind)
  )
    errors.push("Unknown deterministic model");
  const v = u.payload.visual;
  if (
    v &&
    !(
      isGeometryVisual(v) ||
      (v.kind === "root_tiles" &&
        Number.isInteger(v.area) &&
        v.area >= 1 &&
        v.area <= 400) ||
      (v.kind === "loop_trace" &&
        Array.isArray(v.values) &&
        v.values.length > 0 &&
        v.values.length <= 30 &&
        v.values.every((n) => Number.isFinite(n) && Math.abs(n) <= 10000)) ||
      (v.kind === "text_evidence" &&
        Array.isArray(v.sentences) &&
        v.sentences.length > 0 &&
        v.sentences.length <= 30 &&
        v.sentences.every((s) => typeof s === "string" && s.trim()))
    )
  )
    errors.push("Invalid teaching visual");
  const plain = JSON.stringify(u.payload);
  if (plain.length > 30000) errors.push("Payload exceeds bounded unit size");
  if (/https?:\/\//i.test(plain))
    warnings.push(
      "External reference requires provenance and editorial review",
    );
  if (
    /(?:^|[^\p{L}])(?:ҰБТ|ЕНТ|UNT)(?=$|[^\p{L}]).{0,50}(?:міндетті түрде|әрқашан|always|guaranteed|ежегодно|всегда|пайыз|percent|процент)|(?:official|ресми|официальн).{0,30}(?:rule|ереже|правил)/iu.test(
      plain,
    )
  )
    errors.push("Unsupported official exam claim");
  if (/<(?:script|iframe)|javascript:/i.test(plain))
    errors.push("Unsafe markup");
  if (isAssessment(hubUnit(u))) {
    try {
      const selected = (u.payload.correctAnswerIds ?? []).map(
        (id) => u.payload.options?.find((o) => o.id === id)?.text ?? "",
      );
      const answers =
        u.contentType === "short_answer"
          ? (u.payload.acceptedAnswers ?? [])
          : selected;
      if (u.answerModel?.kind === "numeric") {
        const n = numericAnswer(u.answerModel.expression);
        if (
          !answers.length ||
          answers.some(
            (a) =>
              !a.trim() ||
              !Number.isFinite(numericOptionValue(a)) ||
              Math.abs(numericOptionValue(a) - n) > 1e-9,
          )
        )
          throw new Error("Numeric answer inconsistent");
        if (u.contentType === "single_select") {
          // Existing symbolic distractors (e.g. √65 or ±12) remain authored prose.
          // Compare the numeric choices we can parse without interpreting arbitrary text.
          const values = (u.payload.options ?? [])
            .map((o) => numericOptionValue(o.text))
            .filter(Number.isFinite);
          if (
            values.filter((value) => Math.abs(value - n) <= 1e-9).length !==
              1 ||
            values.some((value, i) =>
              values
                .slice(i + 1)
                .some((other) => Math.abs(value - other) <= 1e-9),
            )
          )
            throw new Error(
              "Numeric options require exactly one distinct correct value",
            );
        }
        if (
          u.payload.evidenceReference !== u.answerModel.expression ||
          ![u.payload.body, u.payload.prompt, u.payload.feedback].some((s) =>
            s?.includes(
              u.answerModel!.kind === "numeric"
                ? u.answerModel!.expression
                : "",
            ),
          )
        )
          throw new Error("Numeric fixture must be referenced in the payload");
        checks.push("Numeric answer independently evaluated");
      } else if (u.answerModel?.kind === "trace") {
        const n = traceAnswer(u.answerModel);
        if (answers.length !== 1 || Number(answers[0]) !== n)
          throw new Error("Code trace answer inconsistent");
        const m = u.answerModel,
          expected = `total = ${m.initial}\nfor n in [${m.values.join(", ")}]:\n    total ${m.operation === "add" ? "+=" : "*="} n * ${m.factor}\nprint(total)`;
        if (u.payload.code !== expected)
          throw new Error("Code does not match closed trace fixture");
        checks.push("Closed trace fixture; no code executed");
      } else if (u.answerModel?.kind === "index") {
        const m = u.answerModel;
        if (
          !Array.isArray(m.values) ||
          m.values.length < 2 ||
          m.values.length > 30 ||
          m.values.some((n) => !Number.isFinite(n) || Math.abs(n) > 10000) ||
          !Array.isArray(m.indices) ||
          m.indices.length < 1 ||
          m.indices.length > 10 ||
          m.indices.some(
            (n) => !Number.isInteger(n) || n < 0 || n >= m.values.length,
          )
        )
          throw new Error("Invalid index fixture");
        const n = m.indices.reduce((sum, i) => sum + m.values[i], 0),
          code = `values = [${m.values.join(", ")}]\nprint(${m.indices.map((i) => `values[${i}]`).join(" + ")})`;
        if (
          u.payload.code !== code ||
          answers.length !== 1 ||
          Number(answers[0]) !== n
        )
          throw new Error("Index code/answer inconsistent");
        checks.push("Closed zero-based index fixture");
      } else if (u.answerModel?.kind === "quote") {
        if (
          !u.answerModel.quotation.trim() ||
          !u.payload.body.includes(u.answerModel.quotation) ||
          answers.length !== 1 ||
          answers[0] !== u.answerModel.quotation
        )
          throw new Error("Quoted evidence answer inconsistent");
        checks.push("Answer quotation exists verbatim in text");
        warnings.push("Text interpretation requires editorial judgment");
      } else warnings.push("Answer semantics require manual verification");
    } catch (e) {
      errors.push((e as Error).message);
    }
  }
  warnings.push(
    "Automatic validation does not establish educational quality or language quality",
  );
  const exact = fingerprint(u),
    near = fingerprint(u, true),
    index = duplicateIndex ?? buildDuplicateIndex(all);
  const other = (x: FactoryUnit) =>
    x.id !== u.id && x.logicalId !== u.logicalId;
  const duplicateIds = (index.exact.get(exact) ?? [])
    .filter(other)
    .map((x) => x.id);
  const nearDuplicateIds = (index.near.get(near) ?? [])
    .filter((x) => other(x) && fingerprint(x) !== exact)
    .map((x) => x.id);
  if (duplicateIds.length) warnings.push("Exact duplicate requires review");
  if (nearDuplicateIds.length)
    warnings.push("Numeric/template near-duplicate requires review");
  return {
    checkedAt: at,
    errors: [...new Set(errors)],
    warnings: [...new Set(warnings)],
    checks,
    fingerprint: exact,
    duplicateIds,
    nearDuplicateIds,
  };
}
export interface DuplicateIndex {
  exact: Map<string, FactoryUnit[]>;
  near: Map<string, FactoryUnit[]>;
}
export function buildDuplicateIndex(
  all: readonly FactoryUnit[],
): DuplicateIndex {
  const index: DuplicateIndex = { exact: new Map(), near: new Map() };
  for (const u of all.filter(
    (x) => !["archived", "rejected"].includes(x.status),
  )) {
    try {
      for (const [map, key] of [
        [index.exact, fingerprint(u)],
        [index.near, fingerprint(u, true)],
      ] as const) {
        const entries = map.get(key) ?? [];
        entries.push(u);
        map.set(key, entries);
      }
    } catch {
      /* A malformed draft is invalid, never a publication candidate. */
    }
  }
  return index;
}
