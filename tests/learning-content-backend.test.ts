import test from "node:test";
import assert from "node:assert/strict";
import express from "express";
import { FirestoreFactoryStore } from "../server/contentFactory/store";
import { registerContentFactory } from "../server/contentFactory/routes";
import { createRequireFirebaseAuth } from "../server/apiAuth";
import { apiNotFound } from "../server/apiNotFound";
import { backendErrorCode } from "../server/contentFactory/backendErrorCode";
import { execFileSync } from "node:child_process";
import { mkdtempSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve, sep } from "node:path";
import { pathToFileURL } from "node:url";

test("Admin loads .env project and named database before initialization in a fresh process", () => {
  const dir = mkdtempSync(join(tmpdir(), "squad-admin-config-"));
  const env = { ...process.env };
  delete env.FIREBASE_PROJECT_ID;
  delete env.FIRESTORE_DATABASE_ID;
  writeFileSync(
    join(dir, ".env"),
    "FIREBASE_PROJECT_ID=fixture-project\nFIRESTORE_DATABASE_ID=fixture-database\n",
  );
  try {
    const moduleUrl = pathToFileURL(resolve("server/firebaseServer.ts")).href;
    const loaderUrl = pathToFileURL(
      resolve("node_modules/tsx/dist/loader.mjs"),
    ).href;
    const output = execFileSync(
      process.execPath,
      [
        "--import",
        loaderUrl,
        "--input-type=module",
        "-e",
        `import {serverDb,serverAuth} from ${JSON.stringify(moduleUrl)}; console.log(JSON.stringify({project:serverAuth.app.options.projectId,database:serverDb.databaseId}));`,
      ],
      { cwd: dir, env, encoding: "utf8", timeout: 20000 },
    );
    assert.deepEqual(JSON.parse(output.trim().split("\n").at(-1)!), {
      project: "fixture-project",
      database: "fixture-database",
    });
  } finally {
    assert.ok(resolve(dir).startsWith(resolve(tmpdir()) + sep));
    rmSync(dir, { recursive: true, force: true });
  }
});

test("Firestore published query is scoped, empty snapshot succeeds, SDK errors propagate", async () => {
  const filters: unknown[][] = [];
  let error: unknown;
  const query: any = {
    where: (...args: unknown[]) => {
      filters.push(args);
      return query;
    },
    limit: (n: number) => {
      assert.equal(n, 5001);
      return query;
    },
    get: async () => {
      if (error) throw error;
      return { size: 0, docs: [] };
    },
  };
  const store = new FirestoreFactoryStore(
    {
      collection: (path: string) => {
        assert.equal(path, "contentFactoryUnits");
        return query;
      },
    } as any,
    [],
  );
  assert.deepEqual(await store.readPublished("math", "kk"), []);
  assert.deepEqual(filters, [
    ["subjectId", "==", "math"],
    ["language", "==", "kk"],
    ["status", "==", "published"],
  ]);
  for (const code of [7, 9, 14]) {
    error = Object.assign(new Error("private SDK details"), { code });
    await assert.rejects(store.readPublished("math", "kk"), { code });
  }
});
test("real routes distinguish empty catalog, auth, missing route and Firestore/ADC failures before SPA", async () => {
  let failure: unknown,
    reads = 0;
  const app = express();
  app.use(
    "/api",
    createRequireFirebaseAuth(async (token) => {
      if (token !== "student")
        throw Object.assign(Error("secret-token"), {
          code: "auth/id-token-expired",
        });
      return { uid: "fixture" } as any;
    }),
  );
  registerContentFactory(app, {
    store: {
      read: async () => {
        throw Error("must use published query");
      },
      readPublished: async () => {
        reads++;
        if (failure) throw failure;
        return [];
      },
      mutate: async () => {
        throw Error("unused");
      },
    },
  });
  app.use("/api", apiNotFound);
  app.get("*", (_req, res) => res.type("html").send("<html>SPA</html>"));
  const server = app.listen(0, "127.0.0.1");
  await new Promise<void>((r) => server.once("listening", r));
  const base = "http://127.0.0.1:" + (server.address() as any).port;
  const call = (
    path = "/api/learning-content?subjectId=math&language=kk",
    token: string | null = "student",
  ) =>
    fetch(base + path, {
      headers: token ? { Authorization: "Bearer " + token } : {},
    });
  try {
    let r = await call();
    assert.equal(r.status, 200);
    assert.deepEqual(await r.json(), { units: [] });
    const before = reads;
    r = await call(undefined, null);
    assert.equal(r.status, 401);
    assert.equal((await r.json()).code, "auth/missing-token");
    r = await call(undefined, "expired");
    assert.equal(r.status, 401);
    assert.equal((await r.json()).code, "auth/id-token-expired");
    r = await call("/api/content-factory");
    assert.equal(r.status, 403);
    assert.equal((await r.json()).code, "permission-denied");
    assert.equal(reads, before);
    r = await call("/api/missing");
    assert.equal(r.status, 404);
    assert.equal((await r.json()).code, "api/not-found");
    r = await call("/learn/math");
    assert.equal(r.status, 200);
    assert.match(await r.text(), /SPA/);
    for (const [error, code] of [
      [
        Object.assign(Error("secret SDK details"), { code: 7 }),
        "permission-denied",
      ],
      [
        Object.assign(Error("secret index URL"), { code: 9 }),
        "failed-precondition",
      ],
      [
        Error("Could not load the default credentials. secret path"),
        "adc-unavailable",
      ],
    ] as const) {
      failure = error;
      r = await call();
      assert.equal(r.status, 503);
      const body = await r.json();
      assert.equal(body.code, code);
      assert.equal(body.units, undefined);
      assert.doesNotMatch(JSON.stringify(body), /secret/);
    }
  } finally {
    await new Promise<void>((r) => server.close(() => r()));
  }
});
test("diagnostic codes cannot expose unknown SDK values", () => {
  assert.equal(backendErrorCode({ code: "credential-secret" }), "internal");
  assert.equal(
    backendErrorCode({ code: "app/invalid-credential" }),
    "app/invalid-credential",
  );
});
