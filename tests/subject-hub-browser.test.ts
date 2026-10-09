import assert from "node:assert/strict";
import { build } from "esbuild";
import express from "express";
import { mkdirSync } from "node:fs";
import { pathToFileURL } from "node:url";
import {
  MATH_SKILL_DEFINITIONS,
  mathSkillId,
} from "../src/curriculum/mathCourse";
import { activeSpecification } from "../src/curriculum/catalog";
import { SEED_LEARNING_UNITS } from "../src/features/subjectHub/seedContent";

// Mathematics has two distinct entry points: granular lessons and retained old content.
async function openMathTopic(
  page: any,
  code: string,
  existing = false,
  touch = false,
) {
  const toggle = page.locator(`[data-topic="math@2026/topic/${code}"]`);
  if ((await toggle.getAttribute("aria-expanded")) !== "true") {
    if (touch) await toggle.tap();
    else await toggle.click();
  }
  const target = page
    .locator(`#math-skills-${code}`)
    .locator(existing ? "[data-math-existing]" : "[data-math-workspace]")
    .first();
  if (touch) await target.tap();
  else await target.click();
}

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
const server = app.listen(4202, "127.0.0.1");
await new Promise<void>((r) => server.once("listening", r));
if (process.env.HUB_PREVIEW === "1")
  console.log("Subject Hub preview http://127.0.0.1:4202/learn/math");
else {
  const { chromium } = await import(
    process.env.PLAYWRIGHT_MODULE
      ? pathToFileURL(process.env.PLAYWRIGHT_MODULE).href
      : "playwright"
  );
  const browser = await chromium.launch({
    headless: true,
    executablePath:
      "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  });
  const context = await browser.newContext(),
    page = await context.newPage();
  const errors: string[] = [];
  page.on("pageerror", (e: Error) => errors.push(e.message));
  const output = "../../outputs/subject-hub";
  mkdirSync(output, { recursive: true });
  try {
    // Real reviewedContent + apiFetch: successful zero units and backend failures
    // remain distinct from curriculum/evidence and allow an explicit retry.
    contentFailure = true;
    await page.goto("http://127.0.0.1:4202/learn/math");
    await page
      .getByText("Жарияланған жаңа материалдар жүктелмеді. Қайта көріңіз.", {
        exact: false,
      })
      .waitFor();
    assert.equal(await page.locator("[data-topic]").count(), 18);
    assert.equal(await page.locator("[data-math-skill]").count(), 145);
    assert.equal(
      await page
        .getByText("Жарияланған жаңа материалдар әзірше жоқ.", { exact: true })
        .count(),
      0,
    );
    contentFailure = false;
    await page.getByRole("button", { name: "Қайта көру", exact: true }).click();
    await page
      .getByText("Жарияланған жаңа материалдар әзірше жоқ.", { exact: true })
      .waitFor();
    assert.equal(
      await page
        .getByText("Жарияланған жаңа материалдар жүктелмеді. Қайта көріңіз.", {
          exact: false,
        })
        .count(),
      0,
    );
    const mathOutput = "docs/math-course/hub-screenshots";
    mkdirSync(mathOutput, { recursive: true });
    for (const width of [1440, 390, 320]) {
      await page.setViewportSize({ width, height: 950 });
      await page.goto("http://127.0.0.1:4202/learn/math");
      await page
        .getByText("Жарияланған жаңа материалдар әзірше жоқ.", { exact: true })
        .waitFor();
      await page.screenshot({
        path: mathOutput + `/math-${width}.png`,
        fullPage: true,
      });
      assert.equal(await page.locator("[data-math-skill]").count(), 145);
      await page.locator('[data-topic="math@2026/topic/01"]').click();
      const firstPanel = page.locator("#math-skills-01");
      const firstSkills = MATH_SKILL_DEFINITIONS.filter(
        (d) => d.topic === "01",
      );
      assert.equal(
        await firstPanel.locator("[data-math-skill]:visible").count(),
        firstSkills.length,
      );
      assert.ok((await firstPanel.innerText()).includes("0/10"));
      await firstPanel
        .locator('[data-math-skill="' + mathSkillId(firstSkills[0].id) + '"]')
        .click();
      await page.locator(".sh-math-selected h3").waitFor();
      assert.equal(
        await page.locator(".sh-math-selected h3").innerText(),
        firstSkills[0].name.kk,
      );
      assert.equal(
        await page.locator("[data-action]:enabled").count(),
        0,
        "coarse published seed must not be attributed to a new skill",
      );
      assert.equal(
        await page
          .locator(".sh-math-workspace-skills [data-math-skill]")
          .count(),
        firstSkills.length,
      );
      await page
        .locator('[data-math-skill="' + mathSkillId(firstSkills[1].id) + '"]')
        .click();
      assert.equal(
        await page.locator(".sh-math-selected h3").innerText(),
        firstSkills[1].name.kk,
      );
      assert.equal(await page.locator("[data-action]:enabled").count(), 0);
      await page
        .getByRole("button", { name: "Пән картасына", exact: true })
        .click();
      await page
        .locator('[data-topic="math@2026/topic/01"]')
        .scrollIntoViewIfNeeded();
      await page
        .locator(".sh-math-topic-card")
        .first()
        .screenshot({ path: mathOutput + `/first-topic-${width}.png` });
      const geometrySection = page.locator(
        '[data-section="math@2026/section/08"]',
      );
      await geometrySection.locator(".sh-section-heading").click();
      for (const code of ["14", "15"])
        await page
          .locator('[data-topic="math@2026/topic/' + code + '"]')
          .click();
      assert.equal(
        await geometrySection.locator("[data-math-skill]:visible").count(),
        30,
      );
      await geometrySection.screenshot({
        path: mathOutput + `/geometry-${width}.png`,
      });
      assert.equal(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        true,
      );
    }
    await page.setViewportSize({ width: 1440, height: 950 });
    await page.goto("http://127.0.0.1:4202/learn/math");
    await page.getByRole("button", { name: "RU", exact: true }).click();
    await page.locator('[data-topic="math@2026/topic/01"]').click();
    assert.equal(
      await page
        .locator(
          '[data-math-skill="' +
            mathSkillId(MATH_SKILL_DEFINITIONS[0].id) +
            '"] strong',
        )
        .innerText(),
      MATH_SKILL_DEFINITIONS[0].name.ru,
    );
    for (const width of [1440, 1024, 768, 390, 320]) {
      await page.setViewportSize({ width, height: 950 });
      await page.goto("http://127.0.0.1:4202/learn/math");
      await page
        .getByRole("heading", { name: "Математика", exact: true, level: 1 })
        .waitFor();
      await page
        .getByText("Жарияланған жаңа материалдар әзірше жоқ.", { exact: true })
        .waitFor();
      assert.equal(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        true,
      );
      assert.equal(await page.locator("[data-section]").count(), 10);
      assert.equal(await page.locator("[data-topic]").count(), 18);
      assert.equal(await page.locator("[data-math-skill]").count(), 145);
      assert.equal(
        await page
          .getByText("Диагностика әлі қолжетімсіз", { exact: true })
          .count(),
        1,
      );
      assert.equal(await page.getByText("0%", { exact: true }).count(), 0);
      assert.ok(
        await page.locator(".sh-hero-meta").evaluate((el: Element) => {
          const luminances = [
            getComputedStyle(el).color,
            getComputedStyle(el.closest(".sh-hero")!).backgroundColor,
          ]
            .map((color) =>
              color
                .match(/\d+/g)!
                .slice(0, 3)
                .map((v) => Number(v) / 255)
                .map((v) =>
                  v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4,
                ),
            )
            .map((c) => 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]);
          return (
            (Math.max(...luminances) + 0.05) /
              (Math.min(...luminances) + 0.05) >=
            4.5
          );
        }),
        "small muted text must retain readable contrast",
      );
      for (const button of await page.locator(".sh-page button:visible").all())
        assert.ok(
          (await button.boundingBox())!.height >= 44,
          "touch controls must be at least 44px high",
        );
      await page.screenshot({
        path: output + `/math-${width}.png`,
        fullPage: true,
      });
      await page.screenshot({
        path: output + `/home-viewport-${width}.png`,
        fullPage: false,
      });
      await openMathTopic(page, "01", true);
      assert.equal(
        await page.locator("[data-recipe]").getAttribute("data-recipe"),
        "mathematics",
      );
      assert.equal(await page.locator("[data-action]:enabled").count(), 5);
      await page.screenshot({
        path: output + `/workspace-${width}.png`,
        fullPage: true,
      });
      await page.locator('[data-action="learn"]').click();
      assert.equal(await page.locator(".sh-toolbar").count(), 0);
      assert.equal(await page.locator(".sh-context-rail").count(), 0);
      assert.equal(
        await page
          .locator("[data-global-nav]")
          .evaluate((el: Element) => getComputedStyle(el).display),
        "none",
      );
      assert.equal(
        await page
          .locator("[data-global-sidebar]")
          .evaluate((el: Element) => getComputedStyle(el).display),
        "none",
      );
      assert.equal(
        await page
          .locator("[data-study-widget]")
          .evaluate((el: Element) => getComputedStyle(el).display),
        "none",
      );
      if (width < 768)
        assert.equal(
          await page
            .locator(".sh-session-footer")
            .evaluate((el: Element) => getComputedStyle(el).position),
          "sticky",
        );
      await page.screenshot({
        path: output + `/learn-focus-${width}.png`,
        fullPage: true,
      });
      await page.getByRole("slider", { name: "Шаршы қабырғасы" }).fill("8");
      assert.equal(await page.getByText("√64 = 8", { exact: true }).count(), 1);
      await page.getByRole("button", { name: "Келесі", exact: true }).click();
      await page
        .getByRole("heading", { name: "Екі түбірді бөлек есепте" })
        .waitFor();
      await page.getByRole("button", { name: "Алдыңғы", exact: true }).click();
      await page.getByRole("heading", { name: "Түбірді көр" }).waitFor();
      await page.getByRole("button", { name: "Келесі", exact: true }).click();
      await page
        .getByRole("button", { name: "Сессияны аяқтау", exact: true })
        .click();
      await page.getByRole("heading", { name: "Сессия сақталды" }).waitFor();
      assert.equal(
        await page.evaluate(() => (window as any).savedEvents[0].eventType),
        "explanation",
      );
      assert.equal(
        await page.evaluate(() => (window as any).savedEvents[0].correct),
        undefined,
      );
      await page
        .getByRole("button", { name: "Тақырыпқа оралу", exact: false })
        .click();
      assert.notEqual(
        await page
          .locator("[data-global-nav]")
          .evaluate((el: Element) => getComputedStyle(el).display),
        "none",
      );
      await page.locator('[data-action="apply"]').click();
      const unit = SEED_LEARNING_UNITS.find(
        (u) =>
          u.subjectId === "math" && u.language === "kk" && u.action === "apply",
      )!;
      const correct = unit.content.options!.find(
        (o) => o.id === unit.content.correctAnswerIds![0],
      )!.text;
      await page.getByRole("radio", { name: correct, exact: true }).check();
      await page.getByRole("button", { name: "Жауапты тексеру" }).click();
      await page.locator(".sh-feedback").evaluate(async (el: Element) => {
        await Promise.all(el.getAnimations().map((a) => a.finished));
      });
      await page.screenshot({
        path: output + `/math-feedback-${width}.png`,
        fullPage: true,
      });
      await page.evaluate(() => {
        (window as any).failHubSave = true;
      });
      await page
        .getByRole("button", { name: "Сессияны аяқтау", exact: true })
        .click();
      await page.getByRole("alert").waitFor();
      assert.equal(
        await page.getByRole("heading", { name: "Сессия сақталды" }).count(),
        0,
      );
      await page.evaluate(() => {
        (window as any).failHubSave = false;
      });
      await page
        .getByRole("button", { name: "Қайта сақтау", exact: true })
        .click();
      await page.getByRole("heading", { name: "Сессия сақталды" }).waitFor();
      assert.equal(
        await page.evaluate(() => (window as any).savedEvents.at(-1).correct),
        true,
      );
      assert.equal(
        await page.evaluate(
          () => (window as any).savedEvents.at(-1).metadata.officialTopicId,
        ),
        "math@2026/topic/01",
      );
      await page
        .getByRole("button", { name: "Тақырыпқа оралу", exact: false })
        .click();
      await page
        .getByRole("button", { name: "Пән картасына", exact: true })
        .click();
      await page
        .getByRole("button", { name: "Жалғастыру", exact: false })
        .first()
        .waitFor();
      await openMathTopic(page, "02");
      assert.equal(await page.locator("[data-action]:enabled").count(), 0);
      await page
        .getByText("Бұл дағдының контенті дайындалуда.", {
          exact: true,
        })
        .waitFor();
      assert.equal(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        true,
      );
      await page.screenshot({
        path: output + `/unavailable-${width}.png`,
        fullPage: true,
      });
    }
    for (const subjectId of ["cs", "reading_literacy"]) {
      for (const width of [390, 1440]) {
        await page.setViewportSize({ width, height: 950 });
        await page.goto("http://127.0.0.1:4202/learn/" + subjectId);
        await page.locator("h1").waitFor();
        const spec = activeSpecification(subjectId, "2026-10-08")!;
        assert.equal(
          await page.locator("[data-topic]").count(),
          spec.sections.flatMap((s) => s.topics).length,
        );
        const seed = SEED_LEARNING_UNITS.find(
          (u) =>
            u.subjectId === subjectId &&
            u.language === "kk" &&
            u.action === "apply",
        )!;
        const section = spec.sections.find((s) =>
          s.topics.some((t) => t.id === seed.officialTopicId),
        )!;
        const heading = page.locator(
          '[data-section="' + section.id + '"] > button',
        );
        if ((await heading.getAttribute("aria-expanded")) === "false")
          await heading.click();
        await page
          .locator('[data-topic="' + seed.officialTopicId + '"]')
          .click();
        assert.equal(
          await page.locator("[data-recipe]").getAttribute("data-recipe"),
          subjectId === "cs" ? "informatics" : "reading",
        );
        await page.locator('[data-action="apply"]').click();
        if (subjectId === "reading_literacy")
          assert.equal(
            await page
              .locator(".sh-task-layout")
              .evaluate((el: Element) => getComputedStyle(el).display),
            width === 1440 ? "grid" : "block",
          );
        if (subjectId === "cs")
          assert.ok((await page.locator(".sh-code-number").count()) > 0);
        await page
          .getByRole("radio", {
            name: seed.content.options!.find(
              (o) => o.id === seed.content.correctAnswerIds![0],
            )!.text,
            exact: true,
          })
          .check();
        await page.getByRole("button", { name: "Жауапты тексеру" }).click();
        await page.locator(".sh-feedback").evaluate(async (el: Element) => {
          await Promise.all(el.getAnimations().map((a) => a.finished));
        });
        await page.screenshot({
          path: output + "/" + subjectId + `-session-${width}.png`,
          fullPage: true,
        });
        await page
          .getByRole("button", { name: "Сессияны аяқтау", exact: true })
          .click();
        await page.getByRole("heading", { name: "Сессия сақталды" }).waitFor();
        assert.equal(
          await page.evaluate(
            () => (window as any).savedEvents.at(-1).subjectId,
          ),
          subjectId,
        );
      }
    }
    // Every remaining action uses the existing player, exact authored answer key,
    // finish acknowledgement and evidence path; no proof is granted by UI completion.
    for (const action of ["transfer", "recall", "challenge"] as const) {
      await page.setViewportSize({ width: 390, height: 950 });
      await page.goto("http://127.0.0.1:4202/learn/math");
      await openMathTopic(page, "01", true);
      await page.locator(`[data-action="${action}"]`).click();
      const units = SEED_LEARNING_UNITS.filter(
        (u) =>
          u.subjectId === "math" && u.language === "kk" && u.action === action,
      ).slice(0, 6);
      for (const [i, u] of units.entries()) {
        if (u.contentType === "short_answer")
          await page
            .getByRole("textbox", { name: "Жауабың" })
            .fill(u.content.acceptedAnswers![0]);
        else
          for (const id of u.content.correctAnswerIds!)
            await page
              .getByRole(
                u.contentType === "multi_select" ? "checkbox" : "radio",
                {
                  name: u.content.options!.find((o) => o.id === id)!.text,
                  exact: true,
                },
              )
              .check();
        await page.getByRole("button", { name: "Жауапты тексеру" }).click();
        await page.locator(".sh-feedback").evaluate(async (el: Element) => {
          await Promise.all(el.getAnimations().map((a) => a.finished));
        });
        assert.equal(await page.locator(".sh-feedback.is-correct").count(), 1);
        assert.equal(
          await page.getByText("topic mastered", { exact: false }).count(),
          0,
        );
        if (i === 0)
          await page.screenshot({
            path: output + `/${action}-focus-390.png`,
            fullPage: true,
          });
        if (i < units.length - 1)
          await page
            .getByRole("button", { name: "Келесі", exact: true })
            .click();
      }
      await page
        .getByRole("button", { name: "Сессияны аяқтау", exact: true })
        .click();
      await page.getByRole("heading", { name: "Сессия сақталды" }).waitFor();
      assert.equal(
        await page.evaluate(() => (window as any).savedEvents.at(-1).correct),
        true,
      );
    }
    await page.goto("http://127.0.0.1:4202/");
    await page.locator('[data-subject="math"] button').click();
    await page
      .getByRole("heading", { name: "Математика", exact: true, level: 1 })
      .waitFor();
    assert.equal(new URL(page.url()).pathname, "/learn/math");
    await page
      .getByRole("combobox", { name: "Пәнді таңдау" })
      .selectOption("cs");
    await page
      .getByRole("heading", { name: "Информатика", exact: true, level: 1 })
      .waitFor();
    assert.equal(new URL(page.url()).pathname, "/learn/cs");
    await page.goBack();
    await page
      .getByRole("heading", { name: "Математика", exact: true, level: 1 })
      .waitFor();
    await page.goForward();
    await page
      .getByRole("heading", { name: "Информатика", exact: true, level: 1 })
      .waitFor();
    await page.getByRole("button", { name: "RU", exact: true }).click();
    await page
      .getByRole("combobox", { name: "Выбрать предмет" })
      .selectOption("physics");
    await page
      .getByRole("heading", { name: "Физика", exact: true, level: 1 })
      .waitFor();
    assert.equal(await page.locator("[data-section]").count(), 10);
    assert.equal(await page.locator("[data-topic]").count(), 25);
    await page.goto("http://127.0.0.1:4202/learn/invalid");
    await page.getByRole("heading", { name: "Пән табылмады" }).waitFor();
    await page.goto("http://127.0.0.1:4202/learn/math?feed=error");
    await page.getByRole("alert").waitFor();
    assert.equal(await page.locator("[data-topic]").count(), 18);
    assert.equal(await page.locator("[data-math-skill]").count(), 145);
    await page.goto("http://127.0.0.1:4202/learn/math?feed=pending");
    await page.locator("h1").waitFor();
    assert.equal(await page.locator("[data-topic]").count(), 18);
    assert.equal(await page.locator("[data-math-skill]").count(), 145);
    await page.goto("http://127.0.0.1:4202/learn/math_literacy?proven=1");
    await page.locator('[data-skill-state="proven"]').waitFor();
    await page.locator('[data-topic="math_literacy@2026/topic/01"]').click();
    await page.locator('[data-state="proven"]').waitFor();
    assert.equal(await page.getByText("Proof 4/4", { exact: true }).count(), 1);
    assert.equal(
      await page
        .locator('[data-proof="apply"]')
        .getAttribute("data-proof-state"),
      "unsupported",
    );
    assert.equal(
      await page
        .locator('[data-proof="recall"]')
        .getAttribute("data-proof-state"),
      "supported",
    );
    await page.screenshot({
      path: output + "/legacy-real-proof-mobile.png",
      fullPage: true,
    });
    await page.goto("http://127.0.0.1:4202/learn/math_literacy?feed=error");
    await page.getByRole("alert").waitFor();
    await page.locator('[data-topic="math_literacy@2026/topic/01"]').click();
    assert.ok((await page.locator("[data-action]:enabled").count()) > 0);
    assert.equal(await page.locator('[data-state="proven"]').count(), 0);
    await page.goto("http://127.0.0.1:4202/learn/math?guest=1");
    await openMathTopic(page, "01", true);
    assert.equal(await page.locator("[data-action]:enabled").count(), 0);
    assert.equal(await page.evaluate(() => (window as any).hubReads || 0), 0);
    await page.goto("http://127.0.0.1:4202/learn/math");
    await openMathTopic(page, "01", true);
    await page.locator('[data-action="apply"]').click();
    await page.evaluate(() => (window as any).switchHubUser("other"));
    await page.locator("[data-topic]").first().waitFor();
    assert.equal(await page.locator('[data-testid="assessment"]').count(), 0);
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("http://127.0.0.1:4202/learn/math");
    assert.equal(
      await page
        .locator(".sh-topic")
        .first()
        .evaluate(
          (node: HTMLElement) => getComputedStyle(node).transitionDuration,
        ),
      "0s",
    );
    const touchContext = await browser.newContext({
      viewport: { width: 390, height: 844 },
      isMobile: true,
      hasTouch: true,
    });
    const touch = await touchContext.newPage();
    await touch.goto("http://127.0.0.1:4202/learn/math");
    await openMathTopic(touch, "01", true, true);
    await touch.locator('[data-action="learn"]').tap();
    await touch.getByRole("slider").waitFor();
    await touchContext.close();
    assert.deepEqual(errors, []);
    console.log(
      "PASS: Studio map/workspace/focus; all five learning actions; three subject slices; responsive 1440/1024/768/390/320; acknowledged evidence and save retry; no invented mastery; provider error/empty/guest states; history/account reset; keyboard/touch and reduced motion.",
    );
  } finally {
    await browser.close();
    await new Promise<void>((r) => server.close(() => r()));
  }
}
