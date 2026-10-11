import assert from "node:assert/strict";
import { build } from "esbuild";
import express from "express";
import { pathToFileURL } from "node:url";
import { mkdirSync, readFileSync } from "node:fs";
import batchA from "../server/contentFactory/data/math-batch-a-drafts.json";
import batchB from "../server/contentFactory/data/math-batch-b-drafts.json";
import batchC from "../server/contentFactory/data/math-batch-c-drafts.json";
const production = [...batchA, ...batchB, ...batchC];
import { transition } from "../server/contentFactory/workflow";
import { MATH_BATCH_A_CONTENT } from "../server/contentFactory/mathBatchAContent";
import { MATH_BATCH_B_CONTENT } from "../server/contentFactory/mathBatchBContent";
import { MATH_BATCH_C_CONTENT } from "../server/contentFactory/mathBatchCContent";
const contentPacks = [
  ...MATH_BATCH_A_CONTENT,
  ...MATH_BATCH_B_CONTENT,
  ...MATH_BATCH_C_CONTENT,
];
import { mathSkillId } from "../src/curriculum/mathCourse";
import type { FactoryUnit } from "../server/contentFactory/types";
import { createRequireFirebaseAuth, FOUNDER_EMAIL } from "../server/apiAuth";
import { registerContentFactory } from "../server/contentFactory/routes";
import { publishedUnits } from "../server/contentFactory/provider";
import { mergeUnits } from "../server/contentFactory/workflow";
import type { FactoryStore } from "../server/contentFactory/store";

const entry = [
  "import React,{useState} from 'react';import {createRoot} from 'react-dom/client';",
  "import {ContentFactoryAdmin} from './src/features/contentFactory/ContentFactoryAdmin';import {SubjectHubMain} from './src/features/subjectHub/SubjectHubMain';",
  "function Preview(){const p=new URLSearchParams(location.search);const [role,setRole]=useState(p.get('role')||'founder');window.switchFactoryRole=setRole;const uid=role==='founder'?'founder-uid':'student-uid';window.fixtureRole=role;window.fixtureApp={firebaseUser:{uid,email:role==='founder'?'dalelhanali517@gmail.com':'student@example.test',emailVerified:true},isAuthenticated:true,setActiveTab:()=>{},studyProfile:{language:'kk'}};return <div>{p.get('view')==='hub'?<SubjectHubMain subjectId='math'/>:<ContentFactoryAdmin/>}</div>};createRoot(document.getElementById('root')).render(<Preview/>);",
].join("\n");
const compiled = await build({
  stdin: { contents: entry, loader: "tsx", resolveDir: process.cwd() },
  bundle: true,
  external: ["/fonts/*"],
  write: false,
  outfile: "factory.js",
  format: "iife",
  plugins: [
    {
      name: "isolated-factory-browser",
      setup(b) {
        b.onResolve({ filter: /context\/AppContext$/ }, () => ({
          path: "context",
          namespace: "fixture",
        }));
        b.onResolve({ filter: /(?:lib\/firebase|^\.\/firebase)$/ }, () => ({
          path: "auth",
          namespace: "fixture",
        }));
        b.onResolve({ filter: /^firebase\/firestore$/ }, () => ({
          path: "sdk",
          namespace: "fixture",
        }));
        b.onLoad({ filter: /.*/, namespace: "fixture" }, (a) => ({
          loader: "ts",
          resolveDir: process.cwd(),
          contents:
            a.path === "context"
              ? "export const useApp=()=>window.fixtureApp;"
              : a.path === "auth"
                ? "export const db={};export const auth={authStateReady:async()=>{},get currentUser(){return {...window.fixtureApp.firebaseUser,getIdToken:async()=>window.fixtureRole};}};"
                : `
export const doc=(_db,...path)=>({path:path.join('/')}),collection=doc;
export const where=(...args)=>args,limit=n=>['limit',n],query=(ref,...filters)=>({...ref,filters});
export const serverTimestamp=()=>new Date().toISOString();
export const onSnapshot=(ref,opts,next,fail)=>{const timer=setTimeout(()=>next({metadata:{fromCache:false,hasPendingWrites:false},empty:true,size:0,docs:[]}),0);return()=>clearTimeout(timer);};
export const writeBatch=()=>{const records=[];return{set:(ref,data)=>records.push({path:ref.path,data}),commit:async()=>{const r=await fetch('/api/fixture/evidence',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+window.fixtureRole},body:JSON.stringify(records)});if(!r.ok)throw Object.assign(Error('fixture persistence failed'),{code:'unavailable'});}};};
export const getDocFromServer=async ref=>{const r=await fetch('/api/fixture/evidence?path='+encodeURIComponent(ref.path),{headers:{Authorization:'Bearer '+window.fixtureRole}});const value=(await r.json()).value;return{exists:()=>!!value,data:()=>value};};`,
        }));
      },
    },
  ],
});
let units: FactoryUnit[] = structuredClone(
    production as unknown as FactoryUnit[],
  ),
  privilegedReads = 0;
const store: FactoryStore = {
  read: async () => structuredClone(units),
  mutate: async (op) => {
    const changed = op(structuredClone(units));
    units = mergeUnits(units, changed);
    return changed;
  },
};
const app = express();
// Isolated publication fixture serves the same public static DTO transport as production.
app.get("/course-content/release.json", (_, res) => res.json({ units: publishedUnits(units, "math", "kk", new Date().toISOString()) }));
app.use(
  "/api",
  createRequireFirebaseAuth(async (token) => {
    if (!["founder", "student"].includes(token)) throw Error("invalid");
    return {
      uid: token === "founder" ? "founder-uid" : "student-uid",
      email: token === "founder" ? FOUNDER_EMAIL : "student@example.test",
      email_verified: true,
    } as any;
  }),
);
app.use("/api/content-factory", (_req, _res, next) => {
  privilegedReads++;
  next();
});
app.use(express.json());
// Durable only within this local test process. Real session service awaits the HTTP
// acknowledgement; this is not production Firestore verification or pilot publication.
const fixtureEvents = new Map<string, any>();
let failFixtureCommit = false;
app.post("/api/fixture/evidence", (req: any, res) => {
  if (failFixtureCommit)
    return res.status(503).json({ error: "fixture unavailable" });
  const records = req.body;
  if (
    !Array.isArray(records) ||
    records.some(
      (r) =>
        !/^learningEvents\/[\w-]+$/.test(r.path) ||
        r.data.userId !== req.firebaseUser.uid ||
        fixtureEvents.has(r.path),
    )
  )
    return res.status(403).json({ error: "fixture denied" });
  for (const record of records) fixtureEvents.set(record.path, record.data);
  res.json({ acknowledged: records.map((r) => r.path) });
});
app.get("/api/fixture/evidence", (req: any, res) => {
  const value = fixtureEvents.get(String(req.query.path));
  res.json({ value: value?.userId === req.firebaseUser.uid ? value : null });
});
registerContentFactory(app, {
  store,
  now: () => new Date().toISOString(),
  generate: async () =>
    JSON.stringify({
      payload: units[2].payload,
      answerModel: units[2].answerModel,
    }),
});
app.use("/fonts", express.static("public/fonts"));
app.get("/factory.js", (_, res) =>
  res
    .type("js")
    .send(compiled.outputFiles.find((f) => f.path.endsWith(".js"))!.text),
);
app.get("/factory.css", (_, res) =>
  res
    .type("css")
    .send(compiled.outputFiles.find((f) => f.path.endsWith(".css"))!.text),
);
app.get("*", (_, res) =>
  res
    .type("html")
    .send(
      '<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="/factory.css"></head><body style="margin:0;background:#0b1220"><div id="root"></div><script src="/factory.js"></script></body></html>',
    ),
);
const server = app.listen(0, "127.0.0.1");
await new Promise<void>((r) => server.once("listening", r));
const origin = `http://127.0.0.1:${(server.address() as any).port}`;
const { chromium, webkit } = await import(
  process.env.PLAYWRIGHT_MODULE
    ? pathToFileURL(process.env.PLAYWRIGHT_MODULE).href
    : "playwright"
);
async function launchBrowser() {
  return process.env.MATH_WEBKIT === "1"
    ? webkit.launch({ headless: true })
    : chromium.launch({
        headless: true,
        executablePath:
          "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
      });
}
let browser = await launchBrowser();
const errors: string[] = [];
async function newPage() {
  const page = await browser.newPage({
    viewport: { width: 1440, height: 1000 },
  });
  page.on("pageerror", (e: Error) => errors.push(e.message));
  return page;
}
let page = await newPage();
const output =
  process.env.MATH_BROWSER_OUTPUT ??
  "docs/math-course/batches-abc-review/screenshots";
async function openTopic(topicId: string) {
  const toggle = page.locator(`[data-topic="${topicId}"]`);
  const heading = toggle
    .locator("xpath=ancestor::section")
    .locator(".sh-section-heading");
  if ((await heading.getAttribute("aria-expanded")) !== "true")
    await heading.click();
  if ((await toggle.getAttribute("aria-expanded")) !== "true")
    await toggle.click();
}

mkdirSync(output, { recursive: true });
try {
  // Actual auth middleware and student provider. No production approval or storage writes.
  const queue = await page.request.get(origin + "/api/content-factory", {
    headers: { Authorization: "Bearer founder" },
  });
  assert.equal((await queue.json()).units.length, 870);
  assert.equal(
    (
      await page.request.get(origin + "/api/content-factory", {
        headers: { Authorization: "Bearer student" },
      })
    ).status(),
    403,
  );
  assert.equal(
    (
      await page.request.get(
        origin + "/api/learning-content?subjectId=math&language=kk",
      )
    ).status(),
    401,
  );
  await page.goto(origin + "/learn/math?view=hub&role=student");
  await page
    .getByText("Жарияланған жаңа материалдар әзірше жоқ.", { exact: true })
    .waitFor();
  assert.equal(await page.locator("[data-math-skill]").count(), 145);
  await page.screenshot({
    path: output + "/private-batch-status.png",
    fullPage: true,
  });
  const command = (operation: "approve" | "publish", u: FactoryUnit) => ({
    operation,
    expectedRevision: u.revision,
    note: "TEST ONLY: simulated founder fixture for end-to-end rendering; not editorial approval of production.",
    acknowledgedWarnings: u.validationResults.warnings,
  });
  const actor = { id: "fixture-founder", kind: "founder" as const };
  units = mergeUnits(
    units,
    transition(
      units,
      units[0].id,
      command("approve", units[0]),
      actor,
      new Date().toISOString(),
    ),
  );
  const approved = await page.request.get(
    origin + "/api/learning-content?subjectId=math&language=kk",
    { headers: { Authorization: "Bearer student" } },
  );
  assert.deepEqual((await approved.json()).units, []);
  // Only this disposable in-memory store receives simulated release receipts.
  for (const id of units.map((u) => u.id)) {
    let u = units.find((u) => u.id === id)!;
    if (u.status !== "approved")
      units = mergeUnits(
        units,
        transition(
          units,
          id,
          command("approve", u),
          actor,
          new Date().toISOString(),
        ),
      );
    u = units.find((u) => u.id === id)!;
    units = mergeUnits(
      units,
      transition(
        units,
        id,
        command("publish", u),
        actor,
        new Date().toISOString(),
      ),
    );
  }
  const released = await page.request.get(
    origin + "/api/learning-content?subjectId=math&language=kk",
    { headers: { Authorization: "Bearer student" } },
  );
  assert.equal((await released.json()).units.length, 870);
  let rendered = 0,
    answered = 0,
    visuals = 0;
  for (const [packIndex, pack] of contentPacks.entries()) {
    // Keep each complete five-stage pack in one page. Release the browser
    // between packs to bound renderer memory on constrained Windows hosts.
    await browser.close();
    browser = await launchBrowser();
    page = await newPage();
    await page.goto(origin + "/learn/math?view=hub&role=student");
    const own = units.filter((u) => u.skillId === mathSkillId(pack.slug));
    // Wait for the real HTTP provider response, not the seed's initial model.
    await openTopic(own[0].officialTopicId);
    const row = page.locator(`[data-math-skill="${mathSkillId(pack.slug)}"]`);
    await page.waitForFunction(
      (id: string) =>
        document
          .querySelector(`[data-math-skill="${id}"] [data-material-count]`)
          ?.textContent?.startsWith("10/10"),
      mathSkillId(pack.slug),
    );
    await row.click();
    for (const action of [
      "learn",
      "apply",
      "transfer",
      "recall",
      "challenge",
    ] as const) {
      const selected = own.filter((u) => u.learningAction === action);
      await page.locator(`[data-action="${action}"]`).click();
      for (const [i, u] of selected.entries()) {
        await page
          .getByRole("heading", { name: u.payload.title, exact: true })
          .waitFor();
        rendered++;
        if (u.payload.visual) {
          if (u.payload.visual.kind === "geometry")
            await page.locator(".sh-geometry svg").waitFor();
          else await page.locator(".sh-visual").waitFor();
          visuals++;
        }
        if (action !== "learn") {
          const answer = u.payload.options!.find((o) =>
            u.payload.correctAnswerIds!.includes(o.id),
          )!;
          await page
            .getByRole("radio", { name: answer.text, exact: true })
            .check();
          await page
            .getByRole("button", { name: "Жауапты тексеру", exact: true })
            .click({ noWaitAfter: true });
          await page.locator(".sh-feedback.is-correct").waitFor();
          assert.ok(
            (await page.locator(".sh-feedback math").count()) === 1,
            "numeric checking expression renders with MathML",
          );
          answered++;
        }
        if (
          i === 0 &&
          [
            "principal_square_root",
            "trig_ratios",
            "radians_unit_circle",
            "system_solution_count",
            "interval_method",
            "function_graphs",
            "derivative_meaning",
            "area_under_graph",
          ].includes(pack.slug) &&
          ["learn", "apply"].includes(action)
        ) {
          if (action !== "learn")
            await page.waitForFunction(
              () =>
                Number(
                  getComputedStyle(document.querySelector(".sh-feedback")!)
                    .opacity,
                ) >= 0.99,
            );
          await page.screenshot({
            path: output + `/${pack.slug}-${action}.png`,
            fullPage: true,
          });
        }
        if (i < selected.length - 1)
          await page
            .getByRole("button", { name: "Келесі", exact: true })
            .click();
      }
      await page
        .getByRole("button", { name: "Сессияны аяқтау", exact: true })
        .click();
      await page
        .getByRole("heading", { name: "Сессия сақталды", exact: true })
        .waitFor();
      await page
        .getByRole("button", { name: "Тақырыпқа оралу", exact: false })
        .click();
    }
    console.log(
      JSON.stringify({
        skill: pack.slug,
        renderedUnits: 10,
        acknowledgedUnits: 10,
        pack: packIndex + 1,
      }),
    );
  }
  assert.equal(rendered, 870);
  assert.equal(answered, 696);
  assert.equal(visuals, 45);
  assert.equal(fixtureEvents.size, 870);
  for (const event of fixtureEvents.values()) {
    assert.equal(event.userId, "student-uid");
    assert.equal(event.skillIds.length, 1);
    assert.ok(event.skillIds[0].startsWith("math@2026/skill/"));
    if (event.eventType === "question_answer")
      assert.equal(event.correct, true);
    assert.equal(event.xp, undefined);
    assert.equal(event.mastery, undefined);
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(origin + "/learn/math?view=hub&role=student");
  await openTopic("math@2026/topic/03");
  await page
    .locator('[data-math-skill="math@2026/skill/radians_unit_circle"]')
    .click();
  await page.locator('[data-action="learn"]').click();
  await page.locator(".sh-geometry svg").waitFor();
  assert.equal(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
    true,
  );
  await page.screenshot({
    path: output + "/unit-circle-mobile.png",
    fullPage: true,
  });
  for (const slug of [
    "system_solution_count",
    "linear_inequalities",
    "interval_method",
    "linear_inequality_systems",
    "rational_inequality_systems",
    "trig_inequalities",
    "function_domain_range",
    "function_graphs",
    "function_transformations",
    "derivative_meaning",
    "tangent_line",
    "monotonicity_extrema",
    "area_under_graph",
  ]) {
    const own = units.find((u) => u.skillId === mathSkillId(slug))!;
    await page.goto(origin + "/learn/math?view=hub&role=student");
    await openTopic(own.officialTopicId);
    await page.locator(`[data-math-skill="${mathSkillId(slug)}"]`).click();
    await page.locator('[data-action="learn"]').click();
    if (!own.payload.visual)
      await page.getByRole("button", { name: "Келесі", exact: true }).click();
    await page.locator(".sh-geometry svg").waitFor();
    assert.equal(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      true,
      slug,
    );
    await page.screenshot({
      path: output + `/${slug}-mobile.png`,
      fullPage: true,
    });
  }
  assert.deepEqual(errors, []);
  const productionRecords = ["a", "b", "c"].flatMap((batch) =>
    JSON.parse(
      readFileSync(
        `server/contentFactory/data/math-batch-${batch}-drafts.json`,
        "utf8",
      ),
    ),
  );
  assert.ok(
    productionRecords.every(
      (u: any) =>
        u.status === "needs_review" &&
        u.reviewMetadata.every((r: any) => r.operation === "edit"),
    ),
  );
  console.log(
    "PASS: real /learn/math Hub/API/player flow; 870 rendered units, 696 graded answers, 45 visuals, 870 acknowledged events. Releases are isolated test fixtures only; repository records remain needs_review.",
  );
} catch (error) {
  console.error("Browser failure", error, errors);
  const diagnostics = await Promise.allSettled([
    page.locator("body").innerText(),
    page.screenshot({ path: output + "/failure.png", fullPage: true }),
  ]);
  if (diagnostics[0].status === "fulfilled")
    console.error(diagnostics[0].value);
  throw error;
} finally {
  await browser.close();
  await new Promise<void>((r) => server.close(() => r()));
}
