import assert from "node:assert/strict";
import { build } from "esbuild";
import express from "express";
import { mkdirSync } from "node:fs";
import { pathToFileURL } from "node:url";

// Actual UI + actual pure planner, isolated from production Firebase and auth.
const compiled = await build({
  stdin: {
    contents: `import React,{useState} from 'react';import {createRoot} from 'react-dom/client';import {StudyDashboard} from './src/components/study/StudyDashboard';import {StudyOnboardingGate} from './src/components/study/StudyOnboarding';import {SquadPlannerMain} from './src/features/planner/SquadPlannerMain';import {buildStudyWeek,computeStudyAnalytics,selectedStudySubjects} from './src/services/studyPlanEngine';
const profile={version:1,userId:'student',language:'kk',configurationId:'standard',targetScore:120,examDate:'2027-06-01',studyDaysPerWeek:7,availableMinutesPerDay:60,profileSubjectIds:['biology','chemistry'],selfAssessedLevels:{},updatedAt:''};
function Preview(){const params=new URLSearchParams(location.search),uid=params.get('user')||'student';const [p,setP]=useState(params.has('configured')?{...profile,userId:uid}:null),[open,setOpen]=useState(false);const ids=p?selectedStudySubjects(p):['history','math_literacy','reading_literacy'];const week=p?buildStudyWeek(p,[]):[];
window.studyApp={firebaseUser:{uid},isAuthenticated:!params.has('guest'),authLoading:params.has('authLoading'),currentUser:{id:uid,xp:750,currentGroupId:'original-squad',selectedSubjects:[],createdAt:params.has('undated')?undefined:params.has('new')?new Date().toISOString():'2020-01-01'},studyProfile:p,studyProfileReady:!params.has('pending')&&!params.has('profileError'),studyLoading:params.has('pending')||params.has('evidencePending'),studyError:params.has('profileError')?'permission-denied':null,studySnapshot:{events:[],mockScores:[],sessions:[],partial:false},studyAnalytics:computeStudyAnalytics('student',ids,[]),studyWeek:week,dailyMission:{completed:false},questions:[],studyOnboardingOpen:open,openStudyOnboarding:()=>setOpen(true),closeStudyOnboarding:()=>setOpen(false),saveStudyProfile:async saved=>{if(window.failStudySave)throw Error('permission-denied: test transport');window.savedStudyProfile=saved;setP(saved);setOpen(false);return saved;},setActiveTab:()=>{},reloadStudy:()=>{}};return <>{params.has('planner')?<SquadPlannerMain/>:<StudyDashboard/>}<StudyOnboardingGate/></>;}createRoot(document.getElementById('root')).render(<Preview/>);`,
    loader: "tsx",
    resolveDir: process.cwd(),
  },
  bundle: true,
  external: ["/fonts/*"],
  write: false,
  outfile: "study.js",
  format: "iife",
  plugins: [
    {
      name: "isolated-study",
      setup(b) {
        b.onResolve({ filter: /lib\/firebase$/ }, () => ({
          path: "auth",
          namespace: "study-test",
        }));
        b.onResolve({ filter: /context\/AppContext$/ }, () => ({
          path: "context",
          namespace: "study-test",
        }));
        b.onResolve({ filter: /services\/personalStudyService$/ }, () => ({
          path: "service",
          namespace: "study-test",
        }));
        b.onLoad({ filter: /.*/, namespace: "study-test" }, (a) => ({
          contents:
            a.path === "context"
              ? "export const useApp=()=>window.studyApp;"
              : a.path === "auth"
                ? "export const auth={get currentUser(){return window.studyApp?.isAuthenticated?window.studyApp.firebaseUser:null;}};"
              : "export const recordSubjectStudySession=async()=>({});",
        }));
      },
    },
  ],
});
const app = express();
app.use("/fonts", express.static("public/fonts"));
app.get("/", (_, res) =>
  res
    .type("html")
    .send(
      '<!doctype html><html lang="kk"><head><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="/study.css"></head><body style="margin:0;background:#0b1220"><div id="root"></div><script src="/study.js"></script></body></html>',
    ),
);
app.get("/study.js", (_, res) =>
  res
    .type("js")
    .send(compiled.outputFiles.find((f) => f.path.endsWith(".js"))!.text),
);
app.get("/study.css", (_, res) =>
  res
    .type("css")
    .send(compiled.outputFiles.find((f) => f.path.endsWith(".css"))!.text),
);
const server = app.listen(4194, "127.0.0.1");
await new Promise<void>((r) => server.once("listening", r));
if (process.env.STUDY_PREVIEW === "1") {
  console.log("Isolated study preview: http://127.0.0.1:4194/?configured=1");
} else {
  const { chromium, webkit } = await import(
    process.env.PLAYWRIGHT_MODULE
      ? pathToFileURL(process.env.PLAYWRIGHT_MODULE).href
      : "playwright"
  );
  const browser =
    process.env.STUDY_WEBKIT === "1"
      ? await webkit.launch({ headless: true })
      : await chromium.launch({
          headless: true,
          executablePath:
            "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
        });
  const page = await browser.newPage();
  const errors: string[] = [];
  page.on("pageerror", (e: Error) => errors.push(e.message));
  const outputs = "../../outputs/personal-study";
  mkdirSync(outputs, { recursive: true });
  try {
    for (const width of [1440, 768, 390, 320]) {
      await page.setViewportSize({ width, height: 900 });
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.goto("http://127.0.0.1:4194/?configured=1");
      await page.getByRole("heading", { level: 1 }).waitFor();
      assert.equal(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        true,
      );
      assert.equal(
        await page
          .getByRole("heading", { name: "Физика", exact: true })
          .count(),
        0,
      );
      assert.equal(await page.getByText("0%", { exact: true }).count(), 0);
      await page.getByRole("button", { name: "RU", exact: true }).click();
      assert.equal(
        await page
          .getByRole("heading", { name: "Только твои предметы" })
          .count(),
        1,
      );
      await page.screenshot({
        path:
          outputs +
          "/dashboard-" +
          width +
          (process.env.STUDY_WEBKIT ? "-webkit" : "") +
          ".png",
        fullPage: true,
      });
    }
    await page.goto("http://127.0.0.1:4194/");
    await page.getByRole("heading", { level: 1 }).waitFor();
    assert.equal(await page.locator("dialog[open]").count(), 0);
    await page
      .locator(".study-invitation")
      .getByRole("button", { name: "Жоспарды баптау" })
      .click();
    const dialog = page.locator("dialog[open]");
    await dialog.waitFor();
    await dialog.getByRole("button", { name: "RU", exact: true }).click();
    const next = () =>
      dialog.getByRole("button", { name: "Продолжить" }).click();
    await next();
    await dialog.locator("input").fill("135");
    await next();
    await dialog.locator("input").fill("2027-06-01");
    await next();
    await dialog.locator("input").fill("3");
    await next();
    await dialog.locator("input").fill("30");
    await next();
    await dialog
      .getByRole("button", { name: "Биология + Химия", exact: true })
      .click();
    await next();
    for (let i = 0; i < 5; i++) {
      await dialog
        .getByRole("button", { name: "Пока не знаю", exact: true })
        .click();
      await next();
    }
    await page.evaluate(() => {
      (window as any).failStudySave = true;
    });
    await dialog.getByRole("button", { name: "Сохранить план" }).click();
    await dialog.getByRole("alert").waitFor();
    assert.match(
      await dialog.getByRole("alert").innerText(),
      /permission-denied/,
    );
    await page.evaluate(() => {
      (window as any).failStudySave = false;
    });
    await dialog.getByRole("button", { name: "Сохранить план" }).click();
    await dialog.waitFor({ state: "hidden" });
    const saved = await page.evaluate(() => (window as any).savedStudyProfile);
    assert.equal(saved.targetScore, 135);
    assert.equal(saved.availableMinutesPerDay, 30);
    assert.deepEqual(saved.profileSubjectIds, ["biology", "chemistry"]);
    assert.deepEqual(saved.selfAssessedLevels, {});
    assert.equal(await page.locator(".study-invitation").count(), 0);
    for (const suffix of ["", "?new=1", "?undated=1"]) {
      await page.evaluate(() => sessionStorage.clear());
      await page.goto("http://127.0.0.1:4194/" + suffix);
      const invite = page.locator(".study-invitation");
      await invite.waitFor();
      assert.equal(await invite.evaluate((node:HTMLElement)=>{const rect=node.getBoundingClientRect();return rect.left>=0&&rect.right<=innerWidth;}),true);
      assert.equal(await page.locator("dialog[open]").count(), 0);
      assert.equal(
        await invite.getByText("2 минут • кейін өзгертуге болады").count(),
        1,
      );
      assert.equal(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        true,
      );
      await page.screenshot({
        path:
          outputs +
          "/migration" +
          (suffix.includes("new")
            ? "-new"
            : suffix.includes("undated")
              ? "-undated"
              : "-existing") +
          (process.env.STUDY_WEBKIT ? "-webkit" : "") +
          ".png",
        fullPage: true,
      });
      await invite.getByRole("button", { name: "Кейінірек" }).click();
      assert.equal(await page.locator(".study-invitation").count(), 0);
      await page.reload();
      await page.getByRole("heading", { level: 1 }).waitFor();
      assert.equal(await page.locator(".study-invitation").count(), 0);
      assert.equal(
        await page.evaluate(() => (window as any).studyApp.currentUser.xp),
        750,
      );
      assert.equal(
        await page.evaluate(
          () => (window as any).studyApp.currentUser.currentGroupId,
        ),
        "original-squad",
      );
    }
    await page.goto("http://127.0.0.1:4194/?user=second");
    await page.locator(".study-invitation").waitFor();
    for (const suffix of [
      "?guest=1",
      "?authLoading=1",
      "?pending=1",
      "?profileError=1",
      "?configured=1",
      "?configured=1&new=1",
    ]) {
      await page.evaluate(() => sessionStorage.clear());
      await page.goto("http://127.0.0.1:4194/" + suffix);
      await page.waitForTimeout(100);
      assert.equal(await page.locator(".study-invitation").count(), 0);
      assert.equal(await page.locator("dialog[open]").count(), 0);
    }
    await page.goto("http://127.0.0.1:4194/?evidencePending=1");
    await page.locator(".study-invitation").waitFor();
    await page.goto("http://127.0.0.1:4194/?configured=1&planner=1");
    await page.locator(".sp-study-settings").waitFor();
    assert.equal(await page.locator(".study-invitation").count(), 0);
    assert.equal(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      true,
    );
    await page.locator(".sp-study-settings").click();
    await page.locator("dialog[open]").waitFor();
    assert.equal(
      await page
        .getByRole("heading", { name: "Қай ҰБТ форматына дайындаласың?" })
        .count(),
      1,
    );
    assert.deepEqual(errors, []);
    console.log(
      "PASS: desktop/mobile KAZ/RU, no fake metrics, document-driven migration invitation, dismissal, account isolation, planner editing, save failure/retry.",
    );
  } finally {
    await browser.close();
    await new Promise<void>((resolve) => server.close(() => resolve()));
  }
}
