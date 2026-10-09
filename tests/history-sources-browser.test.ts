import assert from "node:assert/strict";
import { build } from "esbuild";
import express from "express";
import { mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { activeSpecification } from "../src/curriculum/catalog";
import { SEED_LEARNING_UNITS } from "../src/features/subjectHub/seedContent";

// Actual Dashboard entry, route hook, HubMain, workspace, renderer, player and
// evidence builder. Auth/Firestore transport is isolated; no production writes.
const compiled = await build({
  stdin: {
    contents: `
import React,{useState} from 'react';import {createRoot} from 'react-dom/client';
import {SubjectHubMain} from './src/features/subjectHub/SubjectHubMain';import {DashboardHome} from './src/components/study/DashboardHome';import './src/components/study/study.css';
import {useSubjectHubRouting} from './src/features/subjectHub/routing';
import {ALL_COMBINED_STARTER_QUESTIONS} from './src/data/questionBank';
window.feedMode=new URLSearchParams(location.search).get('feed')||'ready';window.savedEvents=[];window.feedListeners=[];
window.bankQuestions=ALL_COMBINED_STARTER_QUESTIONS.filter(q=>q.status==='published');
if(new URLSearchParams(location.search).has('proven')){const all=window.bankQuestions.filter(q=>q.subjectId==='math_literacy'&&q.topicId==='numeric_expressions');const questions=[...all.filter(q=>q.difficulty==='easy').slice(0,2),...all.filter(q=>q.difficulty==='medium').slice(0,2),...all.filter(q=>q.difficulty==='hard').slice(0,1)];window.savedEvents=questions.map((q,i)=>({id:'fixture-e'+i,userId:'student',subjectId:q.subjectId,topicId:q.topicId,questionId:q.id,eventType:'question_answer',source:'course',correct:true,createdAt:'2026-10-05T00:00:0'+i+'Z'}));window.savedEvents.push({...window.savedEvents[0],id:'fixture-recall',createdAt:'2026-10-07T00:00:00Z'});}
function Preview(){const [tab,setTab]=useState('dashboard'),[uid,setUid]=useState('student');window.switchHubUser=setUid;useSubjectHubRouting(tab,setTab);
window.hubApp={firebaseUser:{uid},isAuthenticated:!new URLSearchParams(location.search).has('guest'),studyProfile:{profileSubjectIds:['math','cs'],configurationId:'standard',language:'kk'},currentUser:{id:uid},questions:[],setActiveTab:setTab,setSelectedSubject:s=>window.lastLegacySubject=s};
return <><header className="squad-app-chrome" data-global-nav/><aside className="squad-app-sidebar" data-global-sidebar/><div className="squad-study-widget" data-study-widget/><div style={{maxWidth:1200,margin:'auto',padding:16}}>{tab.startsWith('learn:')?<SubjectHubMain key={tab} subjectId={tab.slice(6)}/>:tab==='dashboard'?<DashboardHome/>:<h1>{tab}</h1>}</div></>;}
createRoot(document.getElementById('root')).render(<Preview/>);`,
    loader: "tsx",
    resolveDir: process.cwd(),
  },
  define: {
    "import.meta.env": JSON.stringify({
      DEV: process.env.HISTORY_PRODUCTION !== "1",
    }),
  },
  bundle: true,
  external: ["/fonts/*"],
  write: false,
  outfile: "hub.js",
  format: "iife",
  plugins: [
    {
      name: "isolated-hub",
      setup(b) {
        b.onResolve({ filter: /context\/AppContext$/ }, () => ({
          path: "context",
          namespace: "test",
        }));
        b.onResolve({ filter: /(?:lib\/firebase|^\.\/firebase)$/ }, () => ({
          path: "auth",
          namespace: "test",
        }));
        b.onResolve({ filter: /^\.\/service$/ }, (a) =>
          a.importer.endsWith("SubjectHubMain.tsx")
            ? { path: "transport", namespace: "test" }
            : undefined,
        );
        b.onResolve({ filter: /QuizModal$/ }, () => ({
          path: "quiz",
          namespace: "test",
        }));
        b.onLoad({ filter: /.*/, namespace: "test" }, (a) => ({
          contents:
            a.path === "context"
              ? `export const useApp=()=>window.hubApp;`
              : a.path === "auth"
                ? `export const auth={authStateReady:async()=>{},get currentUser(){return window.hubApp.isAuthenticated?{...window.hubApp.firebaseUser,getIdToken:async()=> 'fixture-token'}:null;}};`
                : a.path === "quiz"
                  ? `export const QuizModal=()=>null;`
                  : `
import {sessionEvidence} from './src/features/subjectHub/sessionEvidence';
export const watchHubEvidence=(uid,bank,next,fail)=>{window.hubReads=(window.hubReads||0)+1;const listener=()=>{if(window.feedMode==='error')fail(Error('permission-denied'));next({status:window.feedMode==='error'?'error':window.feedMode==='pending'?'loading':'ready',bankStatus:'ready',userId:uid,events:window.feedMode==='ready'?window.savedEvents.filter(e=>e.userId===uid):[],questions:bank?window.bankQuestions:[],partial:false});};window.feedListeners.push(listener);const timer=setTimeout(listener,0);return()=>{clearTimeout(timer);window.feedListeners=window.feedListeners.filter(l=>l!==listener);};};
export const saveHubSession=async(uid,result,units)=>{window.hubWrites=(window.hubWrites||0)+1;if(window.failHubSave)throw Error('permission-denied');if(window.hubApp.firebaseUser.uid!==uid)throw Error('account changed');const events=sessionEvidence(uid,result,units,new Date().toISOString());window.savedEvents.push(...events);window.lastSession=result;window.feedListeners.forEach(f=>f());return events.map(e=>e.id);};`,
          loader: "ts",
          resolveDir: process.cwd(),
        }));
      },
    },
  ],
});
const app = express();
let contentFailure = false;
app.get("/api/learning-content", (req, res) => {
  assert.equal(req.get("Authorization"), "Bearer fixture-token");
  res
    .status(contentFailure ? 503 : 200)
    .json(
      contentFailure
        ? { error: "Storage unavailable", code: "permission-denied" }
        : { units: [] },
    );
});
app.use("/history-media", express.static("public/history-media"));
app.use("/fonts", express.static("public/fonts"));
app.get("/hub.js", (_, res) =>
  res
    .type("js")
    .send(compiled.outputFiles.find((f) => f.path.endsWith(".js"))!.text),
);
app.get("/hub.css", (_, res) =>
  res
    .type("css")
    .send(compiled.outputFiles.find((f) => f.path.endsWith(".css"))!.text),
);
app.get("*", (_, res) =>
  res
    .type("html")
    .send(
      '<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="/hub.css"></head><body style="margin:0;background:#0b1220"><div id="root"></div><script src="/hub.js"></script></body></html>',
    ),
);

const server = app.listen(
  process.env.HISTORY_PREVIEW === "1" ? 4195 : 0,
  "127.0.0.1",
);
await new Promise<void>((r) => server.once("listening", r));
const address = server.address();
assert.ok(address && typeof address !== "string");
if (process.env.HISTORY_PREVIEW === "1") {
  console.log(
    "Actual Subject Learning Hub preview: http://127.0.0.1:4195/learn/history (isolated auth/Firestore transport)",
  );
  await new Promise(() => {});
}
const { chromium, webkit } = await import(
  process.env.PLAYWRIGHT_MODULE
    ? pathToFileURL(process.env.PLAYWRIGHT_MODULE).href
    : "playwright"
);
const safari = process.env.HISTORY_WEBKIT === "1",
  production = process.env.HISTORY_PRODUCTION === "1";
const browser = await (safari
  ? webkit.launch({ headless: true })
  : chromium.launch({
      headless: true,
      executablePath:
        "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
    }));
const page = await browser.newPage(),
  errors: string[] = [],
  requests: string[] = [];
page.on("pageerror", (e: Error) => errors.push(e.message));
page.on("request", (r: any) => requests.push(r.url()));
const artifacts = resolve(
  "../../outputs/history-pilot",
  production ? "production" : "",
);
mkdirSync(artifacts, { recursive: true });
const base = `http://127.0.0.1:${address.port}`;
async function revealAll() {
  for (const node of await page.locator("[data-history-reveal]").all()) {
    if (await node.isVisible()) {
      await node.scrollIntoViewIfNeeded();
      await page.waitForTimeout(180);
    }
  }
  await page.waitForTimeout(650);
}
try {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto(base + "/learn/history");
  await page.locator(".hv-subject-background img").waitFor();

  await page
    .locator(
      'button[data-topic="history@2026/topic/11"][data-availability="partial"]',
    )
    .waitFor({ state: "attached" });
  await page.screenshot({ path: resolve(artifacts, "main-initial.png") });
  await page.locator(".sh-section-heading").nth(1).click();
  await page.locator('button[data-topic="history@2026/topic/11"]').click();
  await page.locator('[data-history-topic="khanate_foundation"]').waitFor();
  const intro = page.locator('[data-history-topic="khanate_foundation"]');
  await revealAll();
  assert.equal(
    await intro
      .locator(".hv-hero img,.hv-people img,.hv-map img,.hv-context-strip img")
      .count(),
    production ? 4 : 7,
  );
  await page
    .locator(".hv-map")
    .getByRole("button", { name: "Шу", exact: true })
    .click();
  assert.match(await page.locator(".hv-hotspot-detail").innerText(), /Шу/);
  await revealAll();
  assert.ok(
    await intro
      .locator(".hv-hero img,.hv-people img,.hv-map img,.hv-context-strip img")
      .evaluateAll((nodes: any[]) =>
        nodes.every((n) => n.complete && n.naturalWidth > 0),
      ),
  );
  const source = intro.locator(".hs-info").first();
  await source.focus();
  await page.keyboard.press("Enter");
  await page.locator("dialog[open]").waitFor();
  await page.keyboard.press("Escape");
  assert.equal(
    await source.evaluate((n: any) => n === document.activeElement),
    true,
  );
  await page
    .getByRole("button", { name: /Үлкейту/ })
    .last()
    .click();
  await page.locator(".hv-lightbox[open]").waitFor();
  assert.match(
    await page.locator(".hv-lightbox[open]").innerText(),
    /қазіргі|заманауи|шекара/i,
  );
  await page.keyboard.press("Escape");
  if (!production) {
    await intro
      .locator(".hv-hero")
      .screenshot({ path: resolve(artifacts, "topic-hero-1440.png") });
    await intro
      .locator(".hv-people")
      .screenshot({ path: resolve(artifacts, "topic-people-1440.png") });
    await intro
      .locator(".hv-map-section")
      .screenshot({ path: resolve(artifacts, "topic-map-1440.png") });
  }
  for (const width of [1440, 768, 390]) {
    await page.setViewportSize({ width, height: width === 390 ? 844 : 1024 });
    await revealAll();
    await page.evaluate(() => scrollTo(0, 0));
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth + 1,
      ),
      `overflow ${width}`,
    );
    await page.screenshot({
      path: resolve(
        artifacts,
        `workspace-${safari ? "webkit" : "chromium"}-${width}.png`,
      ),
      fullPage: true,
    });
  }
  await page.locator('[data-action="learn"]').click();
  await page.locator('[data-history-block="history_hero"]').waitFor();
  for (const width of [1440, 768, 390]) {
    await page.setViewportSize({ width, height: width === 390 ? 844 : 1024 });
    await revealAll();
    await page.evaluate(() => scrollTo(0, 0));
    await page.screenshot({
      path: resolve(
        artifacts,
        `learn-${safari ? "webkit" : "chromium"}-${width}.png`,
      ),
      fullPage: true,
    });
  }
  for (let i = 1; i < 6; i++) {
    await page.getByRole("button", { name: "Келесі", exact: true }).click();
    await revealAll();
    assert.ok(
      await page
        .locator("[data-history-reveal]")
        .first()
        .evaluate((n: any) => Number(getComputedStyle(n).opacity) > 0.9),
      "new LEARN step revealed",
    );
    if (i === 1 || i === 2)
      await page.screenshot({
        path: resolve(
          artifacts,
          `learn-step-${i + 1}-${safari ? "webkit" : "chromium"}.png`,
        ),
        fullPage: true,
      });
  }
  await page
    .getByRole("button", { name: "Сессияны аяқтау", exact: true })
    .click();
  assert.equal(
    await page.evaluate(() => (window as any).savedEvents.length),
    6,
  );
  assert.equal(
    await page.evaluate(() =>
      (window as any).savedEvents.some(
        (e: any) => "correct" in e || "questionId" in e,
      ),
    ),
    false,
  );
  await page.getByRole("button", { name: /Тақырыпқа оралу/ }).click();
  await page.getByRole("button", { name: "RU", exact: true }).click();
  await page.locator(".sh-section-heading").nth(1).click();
  await page.locator('button[data-topic="history@2026/topic/11"]').click();
  assert.equal(
    await page
      .locator(
        "[data-history-topic] .hv-hero img,[data-history-topic] .hv-people img,[data-history-topic] .hv-map img,[data-history-topic] .hv-context-strip img",
      )
      .count(),
    production ? 4 : 7,
  );
  await page.emulateMedia({ reducedMotion: "reduce" });
  assert.equal(
    await page
      .locator(".hv-map img")
      .first()
      .evaluate((n: any) => getComputedStyle(n).animationName),
    "none",
  );
  for (const width of [1440, 768, 390]) {
    await page.setViewportSize({ width, height: width === 390 ? 844 : 1024 });
    await page.goto(base + "/learn/history");
    await page.locator(".hv-subject-background img").waitFor();
    await page.screenshot({
      path: resolve(
        artifacts,
        `main-${safari ? "webkit" : "chromium"}-${width}.png`,
      ),
      fullPage: true,
    });
  }
  assert.equal(
    requests.some((u) => /wikimedia|upload\.wikimedia/.test(u)),
    false,
  );
  if (production)
    assert.equal(
      requests.some((u) => /foundation-hero-|reconstruction-/.test(u)),
      false,
    );
  assert.deepEqual(errors, []);
  writeFileSync(
    resolve(
      artifacts,
      `${safari ? "webkit" : "chromium"}${production ? "-production" : ""}-report.json`,
    ),
    JSON.stringify(
      {
        passed: true,
        widths: [1440, 768, 390],
        languages: ["kk", "ru"],
        images: production ? 4 : 7,
        realHub: true,
        realLearn: true,
        externalMediaRequests: false,
        errors,
      },
      null,
      2,
    ),
  );
  console.log("History pilot browser PASS");
} finally {
  await browser.close();
  await new Promise<void>((r) => server.close(() => r()));
}
