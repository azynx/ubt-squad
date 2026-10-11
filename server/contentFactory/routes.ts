import { randomUUID } from "node:crypto";
import { FactoryError } from "./errors";
import type { Express, RequestHandler } from "express";
import {
  requireFounder,
  createUserRateLimit,
  type AuthenticatedRequest,
} from "../apiAuth";
import { generateContentSafe } from "../aiService";
import { draftUnit, transition } from "./workflow";
import {
  validateRequest,
  validateUnit,
  buildDuplicateIndex,
} from "./validation";
import { publishedUnits } from "./provider";
import { coverageReport } from "./report";
import { generationPrompt, parseGenerated, planBatch } from "./generation";
import type { FactoryStore } from "./store";
import { RepositoryFactoryStore } from "./repositoryStore";
import { SUBJECT_REGISTRY } from "../../src/curriculum/registry";
import { activeSpecification } from "../../src/curriculum/catalog";
import { INTERNAL_SKILLS } from "../../src/curriculum/skills";
import { LEARNING_RECIPES } from "../../src/curriculum/recipes";
import { backendErrorCode } from "./backendErrorCode";
import { isHistoryBatchASkill } from "../../src/curriculum/historyBatchA";
import { hubUnit, contentDigest } from "./validation";
import { historyReviewReceipt } from "./historyReview";
import { BATCH_CATALOG } from "./batchCatalog.generated";
import { batchReport, approveBatchChunk, publishBatchChunk } from "./batches";
import { releasedUnits } from "../courseRelease";
import type { BatchCatalogEntry } from "./batchTypes";

export function registerContentFactory(
  app: Express,
  options: {
    store?: FactoryStore;
    generate?: (prompt: string) => Promise<string>;
    founderGuard?: RequestHandler;
    now?: () => string;
    reviewSink?: (receipt: ReturnType<typeof historyReviewReceipt>) => Promise<void>;
    batches?: readonly BatchCatalogEntry[];
  } = {},
) {
  const store = options.store ?? new RepositoryFactoryStore(),
    now = options.now ?? (() => new Date().toISOString());
  const batches = options.batches ?? BATCH_CATALOG;
  const generate =
    options.generate ??
    (async (prompt) => {
      const result = await generateContentSafe({
        contents: prompt,
        config: { responseMimeType: "application/json", maxOutputTokens: 6000 },
      });
      return result.text ?? "";
    });
  const wrap =
    (
      handler: (req: AuthenticatedRequest, res: any) => Promise<void>,
    ): RequestHandler =>
    async (req, res) => {
      try {
        await handler(req as AuthenticatedRequest, res);
      } catch (error) {
        // Return bounded validation messages; credentials/SDK internals are never returned.
        const message = (error as Error)?.message ?? "";
        const validation =
          error instanceof FactoryError && message.length < 350;
        const status = validation ? 400 : 503;
        const code = backendErrorCode(
          error,
          validation ? "invalid-argument" : "internal",
        );
        console.warn({
          operation:
            req.path === "/api/learning-content"
              ? "readPublished"
              : "contentFactory",
          status,
          code,
        });
        res
          .status(status)
          .set("Cache-Control", "no-store")
          .json({
            code,
            error: validation
              ? message
              : "Content Factory temporarily unavailable. Retry later.",
          });
      }
    };
  app.get(
    "/api/learning-content",
    wrap(async (req, res) => {
      const subjectId = req.query.subjectId,
        language = req.query.language;
      if (
        typeof subjectId !== "string" ||
        !SUBJECT_REGISTRY.some((s) => s.id === subjectId) ||
        !["kk", "ru"].includes(language as string)
      )
        throw new FactoryError("Invalid student content scope");
      if (!options.store) {
        res.set("Cache-Control", "no-store").json({ units: releasedUnits(subjectId, language as string) });
        return;
      }
      const units = store.readPublished
        ? await store.readPublished(subjectId, language as "kk" | "ru")
        : await store.read();
      res.set("Cache-Control", "no-store").json({
        units: publishedUnits(units, subjectId, language as "kk" | "ru", now()),
      });
    }),
  );
  const root = "/api/content-factory";
  app.use(root, options.founderGuard ?? requireFounder);
  const findBatch = (key: string) => {
    const batch = batches.find(b => b.manifest.key === key);
    if (!batch) throw new FactoryError("Unknown audited batch");
    return batch;
  };
  app.get(`${root}/batches/:key/report`, wrap(async (req,res) => {
    const batch = findBatch(req.params.key as string);
    res.set("Cache-Control", "no-store").json({ report: batchReport(batch, await store.read(), now()), audit: batch.audit });
  }));
  app.post(`${root}/batches/:key/approve`, createUserRateLimit(30), wrap(async (req,res) => {
    const batch = findBatch(req.params.key as string);
    if (!req.body || Object.keys(req.body).some(k => !["reviewToken", "note", "acknowledgedWarnings"].includes(k)))
      throw new FactoryError("Invalid audited batch approval command");
    let nextReport: ReturnType<typeof batchReport> | undefined;
    const updates = await store.mutate(all => {
      const changed = approveBatchChunk(batch, all, req.body, req.firebaseUser!.uid, now());
      const byId = new Map(changed.map(u => [u.id, u]));
      nextReport = batchReport(batch, all.map(u => byId.get(u.id) ?? u), now());
      return changed;
    });
    res.set("Cache-Control", "no-store").json({ approvedThisRequest: updates.length,
      hasMore: !!nextReport?.needsReview, report: nextReport, publishedThisRequest: 0 });
  }));
  app.post(`${root}/batches/:key/publish`, createUserRateLimit(30), wrap(async (req,res) => {
    const batch = findBatch(req.params.key as string);
    if (!req.body || Object.keys(req.body).some(k => !["reviewToken", "note", "acknowledgedWarnings"].includes(k)))
      throw new FactoryError("Invalid audited batch publication command");
    let nextReport: ReturnType<typeof batchReport> | undefined;
    const updates = await store.mutate(all => {
      const changed = publishBatchChunk(batch, all, req.body, req.firebaseUser!.uid, now());
      const byId = new Map(changed.map(u => [u.id,u]));
      nextReport = batchReport(batch, all.map(u => byId.get(u.id) ?? u), now());
      return changed;
    });
    const required = new Set(batch.manifest.requiredUnitIds);
    res.set("Cache-Control", "no-store").json({
      publishedThisRequest: updates.filter(u => required.has(u.id) && u.status === "published").length,
      hasMore: !!nextReport?.approved, report:nextReport,
    });
  }));
  app.get(`${root}/history-batch-a/preview`, wrap(async (_req,res)=>{
    const all = await store.read();
    const drafts = all.filter(u=>isHistoryBatchASkill(u.skillId) && u.status==="needs_review" && !validateUnit(u,all,now()).errors.length);
    res.set("Cache-Control","no-store").json({reviewOnly:true,units:drafts.map(hubUnit),digests:Object.fromEntries(drafts.map(u=>[u.id,contentDigest(u)]))});
  }));
  app.post(`${root}/history-batch-a/review-session`, createUserRateLimit(30), wrap(async (req,res)=>{
    const receipt=historyReviewReceipt(req.body,await store.read(),req.firebaseUser!.uid,now());
    if (options.reviewSink) await options.reviewSink(receipt);
    else if (store instanceof RepositoryFactoryStore) await store.saveReview(receipt);
    else throw new FactoryError("Editorial review storage is not configured");
    res.set("Cache-Control","no-store").json({reviewSaved:true,learningEventsWritten:0});
  }));
  app.get(
    root,
    wrap(async (_req, res) => {
      const units = await store.read();
      const duplicateIndex = buildDuplicateIndex(units);
      res.set("Cache-Control", "no-store").json({
        batches: batches.map(b => batchReport(b, units, now(), duplicateIndex)),
        units: units.map((u) => ({
          ...u,
          validationResults: validateUnit(u, units, now(), duplicateIndex),
        })),
        coverage: coverageReport(units, now()),
        curriculum: {
          subjects: SUBJECT_REGISTRY,
          specifications: SUBJECT_REGISTRY.map((s) =>
            activeSpecification(s.id, now().slice(0, 10)),
          ).filter(Boolean),
          skills: INTERNAL_SKILLS,
          recipes: LEARNING_RECIPES,
        },
      });
    }),
  );
  app.post(
    `${root}/plan`,
    wrap(async (req, res) => {
      res.json({ requests: planBatch(req.body, await store.read(), now()) });
    }),
  );
  // One unit per call. Batch preparation never invokes models or publishes content.
  app.post(
    `${root}/generate`,
    createUserRateLimit(5),
    wrap(async (req, res) => {
      validateRequest(req.body, now());
      const request = req.body,
        at = now(),
        requestId = randomUUID();
      const output = parseGenerated(
        await generate(generationPrompt(request, at)),
      );
      const unit = draftUnit(
        request,
        output,
        `cf_${randomUUID().replaceAll("-", "")}`,
        at,
        requestId,
        "server-gemini-draft-v1",
      );
      const saved = await store.mutate((all) => {
        unit.validationResults = validateUnit(unit, all, at);
        return [unit];
      });
      res.status(201).json({ unit: saved[0] });
    }),
  );
  app.post(
    `${root}/units/:id`,
    createUserRateLimit(60),
    wrap(async (req, res) => {
      if (
        !/^cf_[a-zA-Z0-9_-]{3,100}_v[1-9]\d*$/.test(req.params.id as string) ||
        !req.body ||
        Object.keys(req.body).some(
          (k) =>
            ![
              "operation",
              "expectedRevision",
              "note",
              "acknowledgedWarnings",
              "payload",
              "answerModel",
            ].includes(k),
        )
      )
        throw new FactoryError("Invalid editorial command");
      const actor = { id: req.firebaseUser!.uid, kind: "founder" as const },
        at = now();
      res.json({
        units: await store.mutate((all) =>
          transition(all, req.params.id as string, req.body, actor, at),
        ),
      });
    }),
  );
}
