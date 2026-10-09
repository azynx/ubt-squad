import assert from "node:assert/strict";
import { build } from "esbuild";
import express from "express";
import { pathToFileURL } from "node:url";
import { mkdirSync } from "node:fs";
import { createRequireFirebaseAuth, FOUNDER_EMAIL } from "../server/apiAuth";
import { registerContentFactory } from "../server/contentFactory/routes";
import { pilotDrafts } from "../server/contentFactory/pilotDrafts";
import { hubUnit } from "../server/contentFactory/validation";
import { mergeUnits } from "../server/contentFactory/workflow";
import type { FactoryStore } from "../server/contentFactory/store";

const entry = [
  "import React,{useState} from 'react';import {createRoot} from 'react-dom/client';",
  "import {ContentFactoryAdmin} from './src/features/contentFactory/ContentFactoryAdmin';import {SubjectHubMain} from './src/features/subjectHub/SubjectHubMain';",
  "import {LearningSession} from './src/features/subjectHub/LearningSession';",
  "function CodePreview(){return <LearningSession units={" +
    JSON.stringify([hubUnit(pilotDrafts()[25])]) +
    "} language='kk' onFinish={async()=>{}} onClose={()=>{}}/>;}",
  "function Preview(){const p=new URLSearchParams(location.search);const [role,setRole]=useState(p.get('role')||'founder');window.switchFactoryRole=setRole;const uid=role==='founder'?'founder-uid':'student-uid';window.fixtureRole=role;window.fixtureApp={firebaseUser:{uid,email:role==='founder'?'dalelhanali517@gmail.com':'student@example.test',emailVerified:true},isAuthenticated:true,setActiveTab:()=>{},studyProfile:{language:'kk'}};return <div>{p.get('view')==='hub'?<SubjectHubMain subjectId='math'/>:<ContentFactoryAdmin/>}</div>};createRoot(document.getElementById('root')).render(<Preview/>);",
]
  .join("\n")
  .replace(
    "p.get('view')==='hub'?",
    "p.get('view')==='code'?<CodePreview/>:p.get('view')==='hub'?",
  );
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
        b.onResolve({ filter: /^\.\/service$/ }, (a) =>
          a.importer.endsWith("SubjectHubMain.tsx")
            ? { path: "evidence", namespace: "fixture" }
            : undefined,
        );
        b.onLoad({ filter: /.*/, namespace: "fixture" }, (a) => ({
          loader: "ts",
          resolveDir: process.cwd(),
          contents:
            a.path === "context"
              ? "export const useApp=()=>window.fixtureApp;"
              : a.path === "auth"
                ? "export const auth={authStateReady:async()=>{},get currentUser(){return {...window.fixtureApp.firebaseUser,getIdToken:async()=>window.fixtureRole};}};"
                : "export const watchHubEvidence=(uid,bank,next)=>{const t=setTimeout(()=>next({status:'ready',bankStatus:'ready',userId:uid,events:[],questions:[],partial:false}),0);return()=>clearTimeout(t);};export const saveHubSession=async()=>{window.fixtureSaved=true;return[];};",
        }));
      },
    },
  ],
});
let units = pilotDrafts(),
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
const server = app.listen(4203, "127.0.0.1");
await new Promise<void>((r) => server.once("listening", r));
const { chromium } = await import(
  process.env.PLAYWRIGHT_MODULE
    ? pathToFileURL(process.env.PLAYWRIGHT_MODULE).href
    : "playwright"
);
const browser = await chromium.launch({
    headless: true,
    executablePath:
      "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  }),
  page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
const errors: string[] = [];
page.on("pageerror", (e: Error) => errors.push(e.message));
const output = "../.." + "/outputs/content-factory";
mkdirSync(output, { recursive: true });
try {
  await page.goto("http://127.0.0.1:4203/?role=founder");
  await page
    .getByRole("heading", { name: "Review queue", exact: true })
    .waitFor();
  assert.equal(await page.locator("aside button").count(), 60);
  await page.locator("aside button").nth(12).click();
  assert.ok((await page.locator("dl").innerText()).includes("cf_pilot_2_3_v1"));
  await page
    .getByLabel("Editorial reasoning")
    .fill(
      "Reviewed powers identity, exact answer, original distractors, skill scope and KK wording. Fixture only.",
    );
  for (const c of await page.locator(".cf-check input").all()) await c.check();
  await page.getByRole("button", { name: "Approve", exact: true }).click();
  await page
    .getByRole("button", { name: "Publish reviewed version", exact: true })
    .waitFor();
  assert.equal(
    units.find((u) => u.id === "cf_pilot_2_3_v1")!.status,
    "approved",
  );
  const before = await page.request.get(
    "http://127.0.0.1:4203/api/learning-content?subjectId=math&language=kk",
    { headers: { Authorization: "Bearer student" } },
  );
  assert.equal((await before.json()).units.length, 0);
  await page
    .getByRole("button", { name: "Publish reviewed version", exact: true })
    .click();
  await page.getByRole("alert").waitFor();
  assert.match(await page.getByRole("alert").innerText(), /warning/i);
  for (const c of await page.locator(".cf-check input").all()) await c.check();
  await page
    .getByRole("button", { name: "Publish reviewed version", exact: true })
    .click();
  await page.getByRole("button", { name: "Archive", exact: true }).waitFor();
  assert.equal(
    units.find((u) => u.id === "cf_pilot_2_3_v1")!.status,
    "published",
  );
  await page.screenshot({
    path: output + "/editor-published-1440.png",
    fullPage: true,
  });
  await page.setViewportSize({ width: 390, height: 844 });
  assert.ok(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  );
  await page.screenshot({ path: output + "/editor-390.png", fullPage: true });
  await page.goto("http://127.0.0.1:4203/?view=hub&role=student");
  await page.waitForFunction(
    () =>
      document.querySelectorAll(".sh-summary strong")[1]?.textContent === "2",
  );
  assert.equal(await page.locator(".sh-topic").count(), 18);
  await page.locator(".sh-topic").nth(1).click();
  await page
    .getByRole("heading", { name: "Дәрежелерге амалдар қолдану." })
    .waitFor();
  const apply = page.locator(".sh-action").filter({ hasText: "Қолдану" });
  assert.equal(await apply.count(), 1);
  assert.equal(await apply.isDisabled(), false);
  await apply.click();
  await page
    .getByRole("heading", { name: "Дәрежелердің қасиеттері" })
    .waitFor();
  assert.ok(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  );
  await page.screenshot({
    path: output + "/student-published-390.png",
    fullPage: true,
  });
  // Direct isolated lesson fixture; no real publication or user evidence write.
  await page.goto("http://127.0.0.1:4203/?view=code&role=student");
  await page
    .getByRole("heading", { name: "Қоймадағы жарамды өлшемдер" })
    .waitFor();
  const fragment = page
    .locator(".sh-answer-option span")
    .filter({ hasText: "if n >= 0:\n    total += n" });
  assert.equal(await fragment.count(), 1);
  assert.equal(
    await fragment.evaluate((el: Element) => getComputedStyle(el).whiteSpace),
    "pre-wrap",
  );
  assert.ok(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  );
  await page.screenshot({
    path: output + "/code-fragment-390.png",
    fullPage: true,
  });
  const count = privilegedReads;
  await page.goto("http://127.0.0.1:4203/?role=student");
  await page
    .getByRole("status")
    .filter({ hasText: "Administrator access required." })
    .waitFor();
  assert.equal(
    await page
      .getByRole("button", { name: /Generate|Approve|Publish/ })
      .count(),
    0,
  );
  assert.equal(privilegedReads, count);
  await page.goto("http://127.0.0.1:4203/?role=founder");
  await page
    .getByRole("heading", { name: "Review queue", exact: true })
    .waitFor();
  await page.evaluate(() => (window as any).switchFactoryRole("student"));
  await page
    .getByRole("status")
    .filter({ hasText: "Administrator access required." })
    .waitFor();
  assert.equal(await page.locator(".cf-admin").count(), 0);
  assert.deepEqual(errors, []);
  console.log(
    "PASS: actual editor approve/publish boundaries, student provider discovers release, responsive 390/1440, role/account isolation. Test releases only; production pilot remains needs_review.",
  );
} catch (error) {
  console.log({
    pageErrors: errors,
    body: await page.locator("body").innerText(),
  });
  throw error;
} finally {
  await browser.close();
  await new Promise<void>((r) => server.close(() => r()));
}
