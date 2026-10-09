import test from "node:test";
import assert from "node:assert/strict";
import { build } from "esbuild";
import { createContext, runInContext } from "node:vm";
import { SEED_LEARNING_UNITS } from "../src/features/subjectHub/seedContent";

async function harness() {
  const compiled = await build({
    entryPoints: ["src/features/subjectHub/reviewedContent.ts"],
    bundle: true,
    write: false,
    format: "cjs",
    platform: "node",
    plugins: [
      {
        name: "auth-transport",
        setup(b) {
          b.onResolve({ filter: /^\.\/firebase$/ }, (a) =>
            a.importer.endsWith("apiFetch.ts")
              ? { path: "auth", namespace: "fixture" }
              : undefined,
          );
          b.onLoad({ filter: /.*/, namespace: "fixture" }, () => ({
            contents: "export const auth=globalThis.fixtureAuth;",
          }));
        },
      },
    ],
  });
  const warnings: unknown[] = [],
    calls: { input: string; token: string | null }[] = [],
    refreshes: boolean[] = [];
  let reply = () =>
    Promise.resolve(new Response('{"units":[]}', { status: 200 }));
  const fixtureAuth: any = {
    authStateReady: async () => {},
    currentUser: {
      uid: "fixture-student",
      getIdToken: async (refresh: boolean) => {
        refreshes.push(refresh);
        return refresh ? "refreshed-token" : "fixture-token";
      },
    },
  };
  const context: any = createContext({
    module: { exports: {} },
    Headers,
    Date,
    fixtureAuth,
    console: {
      warn: (v: unknown) => warnings.push(JSON.parse(JSON.stringify(v))),
    },
    fetch: async (input: string, init: RequestInit) => {
      calls.push({
        input,
        token: new Headers(init.headers).get("Authorization"),
      });
      return reply();
    },
  });
  runInContext(compiled.outputFiles[0].text, context);
  return {
    load: context.module.exports.loadReviewedContent,
    warnings,
    calls,
    refreshes,
    fixtureAuth,
    setReply: (r: typeof reply) => (reply = r),
  };
}
test("real apiFetch sends Firebase token, encodes scope, and accepts an empty catalog", async () => {
  const h = await harness();
  const result = await h.load("math", "kk", new AbortController().signal);
  assert.equal(result.length, 0);
  assert.equal(
    h.calls[0].input,
    "/api/learning-content?subjectId=math&language=kk",
  );
  assert.equal(h.calls[0].token, "Bearer fixture-token");
  assert.equal(h.warnings.length, 0);
});
test("valid published DTOs survive, malformed or private DTOs are not silently empty", async () => {
  const h = await harness(),
    unit = SEED_LEARNING_UNITS.find(
      (u) => u.subjectId === "math" && u.language === "kk",
    )!;
  h.setReply(async () => new Response(JSON.stringify({ units: [unit] })));
  assert.equal(
    (await h.load("math", "kk", new AbortController().signal))[0].id,
    unit.id,
  );
  for (const body of [
    "<html>SPA</html>",
    "null",
    "{}",
    '{"units":null}',
    JSON.stringify({ units: [{ ...unit, status: "needs_review" }] }),
    JSON.stringify({ units: [{ ...unit, subjectId: "cs" }] }),
  ]) {
    h.setReply(async () => new Response(body));
    await assert.rejects(h.load("math", "kk", new AbortController().signal), {
      status: 200,
      code: "malformed-response",
    });
  }
});
test("401 refreshes once; HTTP failures retain status and bounded backend code", async () => {
  const h = await harness();
  for (const [status, code] of [
    [401, "auth/id-token-expired"],
    [403, "permission-denied"],
    [404, "api/not-found"],
    [503, "failed-precondition"],
    [503, "adc-unavailable"],
  ] as const) {
    h.setReply(
      async () =>
        new Response(
          JSON.stringify({ error: "credential private-data", code }),
          { status },
        ),
    );
    const before = h.calls.length;
    await assert.rejects(h.load("math", "kk", new AbortController().signal), {
      status,
      code,
    });
    assert.equal(h.calls.length - before, status === 401 ? 2 : 1);
    assert.deepEqual(h.warnings.at(-1), {
      operation: "loadReviewedContent",
      status,
      code,
    });
  }
  assert.ok(h.refreshes.includes(true));
  assert.doesNotMatch(
    JSON.stringify(h.warnings),
    /credential|private-data|fixture-token/,
  );
});
test("non-JSON HTTP failures and malicious backend codes preserve the HTTP classification", async () => {
  const h = await harness();
  for (const [status, code] of [
    [401, "unauthenticated"],
    [403, "permission-denied"],
    [404, "not-found"],
    [503, "unavailable"],
  ] as const) {
    h.setReply(
      async () => new Response("<html>gateway error</html>", { status }),
    );
    await assert.rejects(h.load("math", "kk", new AbortController().signal), {
      status,
      code,
    });
  }
  h.setReply(
    async () =>
      new Response(JSON.stringify({ code: "secret-token" }), { status: 503 }),
  );
  await assert.rejects(h.load("math", "kk", new AbortController().signal), {
    status: 503,
    code: "unavailable",
  });
  assert.doesNotMatch(JSON.stringify(h.warnings), /secret-token/);
});
test("transport failures throw, no response is invented; deliberate cancellation logs nothing", async () => {
  const h = await harness();
  h.setReply(async () => {
    throw new Error("private network details");
  });
  await assert.rejects(h.load("math", "kk", new AbortController().signal), {
    status: null,
    code: "transport-failed",
  });
  const before = h.warnings.length,
    controller = new AbortController();
  controller.abort();
  await assert.rejects(h.load("math", "kk", controller.signal));
  assert.equal(h.warnings.length, before);
  assert.doesNotMatch(JSON.stringify(h.warnings), /private network/);
});
