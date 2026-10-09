import test from "node:test";
import assert from "node:assert/strict";
import express from "express";
import { createRequireFirebaseAuth, FOUNDER_EMAIL } from "../server/apiAuth";
import { registerContentFactory } from "../server/contentFactory/routes";
import { blockPrivateArtifacts } from "../server/privateArtifacts";
import { pilotDrafts } from "../server/contentFactory/pilotDrafts";
import { mergeUnits } from "../server/contentFactory/workflow";
import { validateUnit } from "../server/contentFactory/validation";
import type {
  FactoryUnit,
  FactoryRequest,
} from "../server/contentFactory/types";
import type { FactoryStore } from "../server/contentFactory/store";
const at = "2026-10-09T10:00:00.000Z";
const request = (u: FactoryUnit): FactoryRequest => {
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
  return {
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
  };
};

test("real auth/role middleware isolates queue/generation/review and returns only released student DTOs", async () => {
  let units = pilotDrafts().slice(0, 3),
    reads = 0,
    writes = 0,
    generations = 0,
    generatedStatus = false;
  const store: FactoryStore = {
    async read() {
      reads++;
      return structuredClone(units);
    },
    async mutate(op) {
      writes++;
      const changed = op(structuredClone(units));
      units = mergeUnits(units, changed);
      return changed;
    },
  };
  const tokens: any = {
    founder: { uid: "founder-uid", email: FOUNDER_EMAIL, email_verified: true },
    student: {
      uid: "student-uid",
      email: "student@example.test",
      email_verified: true,
    },
    spoof: { uid: "spoof-uid", email: FOUNDER_EMAIL, email_verified: false },
  };
  const app = express();
  app.use(
    "/api",
    createRequireFirebaseAuth(async (token) => {
      if (!tokens[token]) throw new Error("invalid");
      return tokens[token];
    }),
  );
  app.use(express.json());
  registerContentFactory(app, {
    store,
    now: () => at,
    generate: async (prompt) => {
      generations++;
      assert.ok(prompt.includes("needs_review") || prompt.includes("DRAFT"));
      return JSON.stringify({
        payload: units[2].payload,
        answerModel: units[2].answerModel,
        ...(generatedStatus ? { status: "published" } : {}),
      });
    },
  });
  app.use(blockPrivateArtifacts);
  app.get("*", (_req, res) => res.send("public-client"));
  const server = app.listen(0, "127.0.0.1");
  await new Promise<void>((r) => server.once("listening", r));
  const address = server.address() as any,
    base = "http://127.0.0.1:" + address.port;
  const call = (path: string, token?: string, body?: unknown) =>
    fetch(base + path, {
      method: body ? "POST" : "GET",
      headers: {
        ...(token ? { Authorization: "Bearer " + token } : {}),
        ...(body ? { "Content-Type": "application/json" } : {}),
      },
      ...(body ? { body: JSON.stringify(body) } : {}),
    });
  try {
    for (const path of [
      "/api/content-factory",
      "/api/learning-content?subjectId=math&language=kk",
    ])
      assert.equal((await call(path)).status, 401);
    for (const token of ["student", "spoof"]) {
      assert.equal((await call("/api/content-factory", token)).status, 403);
      assert.equal(
        (
          await call("/api/content-factory/generate", token, {
            ...request(units[2]),
            role: "founder",
          })
        ).status,
        403,
      );
      assert.equal(
        (
          await call("/api/content-factory/units/" + units[2].id, token, {
            operation: "publish",
            actorId: "founder-uid",
          })
        ).status,
        403,
      );
    }
    assert.equal(reads, 0);
    assert.equal(writes, 0);
    assert.equal(generations, 0);
    assert.equal(
      (
        await call("/api/content-factory/generate", "founder", {
          ...request(units[2]),
          officialTopicId: "unknown",
        })
      ).status,
      400,
    );
    assert.equal(generations, 0);
    let response = await call(
      "/api/learning-content?subjectId=math&language=kk",
      "student",
    );
    assert.equal(response.status, 200);
    assert.deepEqual((await response.json()).units, []);
    response = await call("/api/content-factory", "founder");
    assert.equal(response.status, 200);
    assert.equal((await response.json()).units.length, 3);
    const id = units[2].id;
    const review = async (operation: string, extra: object = {}) =>
      call("/api/content-factory/units/" + id, "founder", {
        operation,
        expectedRevision: units.find((u) => u.id === id)!.revision,
        note: "Reviewed the exact arithmetic, skill fit and distractors in this test fixture.",
        acknowledgedWarnings: validateUnit(
          units.find((u) => u.id === id)!,
          units,
          at,
        ).warnings,
        ...extra,
      });
    assert.equal((await review("publish")).status, 400);
    assert.equal((await review("approve", { actorId: "student" })).status, 400);
    assert.equal((await review("approve")).status, 200);
    assert.deepEqual(
      (
        await (
          await call(
            "/api/learning-content?subjectId=math&language=kk",
            "student",
          )
        ).json()
      ).units,
      [],
    );
    assert.equal((await review("publish")).status, 200);
    response = await call(
      "/api/learning-content?subjectId=math&language=kk",
      "student",
    );
    const data = await response.json();
    assert.equal(data.units.length, 1);
    assert.equal(data.units[0].id, id);
    assert.equal(data.units[0].reviewMetadata, undefined);
    assert.equal(data.units[0].generationMetadata, undefined);
    assert.equal(response.headers.get("cache-control"), "no-store");
    response = await call(
      "/api/content-factory/generate",
      "founder",
      request(units[2]),
    );
    assert.equal(response.status, 201);
    assert.equal((await response.json()).unit.status, "needs_review");
    assert.equal(units.filter((u) => u.status === "published").length, 1);
    generatedStatus = true;
    assert.equal(
      (
        await call(
          "/api/content-factory/generate",
          "founder",
          request(units[2]),
        )
      ).status,
      400,
    );
    assert.equal(
      (
        await call(
          "/api/learning-content?subjectId=unknown&language=kk",
          "student",
        )
      ).status,
      400,
    );
    for (const path of [
      "/server.cjs",
      "/server.cjs.map",
      "/%73erver.cjs",
      "/server/contentFactory/data/pilot-drafts.json",
      "/@fs/C:/repo/server/contentFactory/data/pilot-drafts.json",
      "/docs/content-factory/pilot-review-packet.md",
      "/scripts/content-factory-pilot.ts",
    ])
      assert.equal((await call(path)).status, 404, path);
    assert.equal((await call("/assets/client.js")).status, 200);
  } finally {
    await new Promise<void>((resolve, reject) =>
      server.close((e) => (e ? reject(e) : resolve())),
    );
  }
});
test("storage/model errors are surfaced without credentials, SDK internals or fake content", async () => {
  const app = express();
  app.use(
    "/api",
    createRequireFirebaseAuth(
      async () =>
        ({ uid: "founder", email: FOUNDER_EMAIL, email_verified: true }) as any,
    ),
  );
  app.use(express.json());
  registerContentFactory(app, {
    store: {
      read: async () => {
        throw new Error("credential content secret-key");
      },
      mutate: async () => {
        throw new Error("credential content secret-key");
      },
    },
    generate: async () => {
      throw new Error("generation secret-key");
    },
    now: () => at,
  });
  const server = app.listen(0, "127.0.0.1");
  await new Promise<void>((r) => server.once("listening", r));
  const base = "http://127.0.0.1:" + (server.address() as any).port;
  try {
    for (const path of [
      "/api/content-factory",
      "/api/learning-content?subjectId=math&language=kk",
    ]) {
      const r = await fetch(base + path, {
        headers: { Authorization: "Bearer fixture" },
      });
      assert.equal(r.status, 503);
      assert.doesNotMatch(await r.text(), /secret-key/);
    }
  } finally {
    await new Promise<void>((r) => server.close(() => r()));
  }
});
