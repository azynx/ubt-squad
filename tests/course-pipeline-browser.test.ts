import assert from "node:assert/strict";
import express from "express";
import { build } from "esbuild";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { mkdirSync, readFileSync } from "node:fs";
import type { CourseRelease } from "../server/courseRelease";

const release = JSON.parse(readFileSync("public/course-content/release.json", "utf8")) as CourseRelease;
const compiled = await build({ stdin: { contents: `import React from 'react';import {createRoot} from 'react-dom/client';import {SubjectHubMain} from './src/features/subjectHub/SubjectHubMain';window.firestoreCalls=0;createRoot(document.getElementById('root')).render(<SubjectHubMain subjectId={location.pathname.split('/')[2]}/>);`, loader: "tsx", resolveDir: process.cwd() },
  bundle: true, write: false, outfile: "course.js", format: "iife", external: ["/fonts/*"], define: { "import.meta.env": JSON.stringify({ DEV: false }) },
  plugins: [{ name: "guest-runtime-isolation", setup(b) {
    b.onResolve({ filter: /context\/AppContext$/ }, () => ({ path: "context", namespace: "fixture" }));
    b.onResolve({ filter: /(?:lib\/firebase|^\.\/firebase)$/ }, () => ({ path: "auth", namespace: "fixture" }));
    b.onResolve({ filter: /^firebase\/firestore$/ }, () => ({ path: "firestore", namespace: "fixture" }));
    b.onLoad({ filter: /.*/, namespace: "fixture" }, args => ({ loader: "ts", contents: args.path === "context"
      ? "export const useApp=()=>({isAuthenticated:false,firebaseUser:null,setActiveTab:()=>{},studyProfile:null});"
      : args.path === "auth" ? "export const auth={currentUser:null};export const db={};"
      : "const forbidden=()=>{window.firestoreCalls++;throw Error('Unexpected Firestore operation during static verification');};export const collection=forbidden,doc=forbidden,getDocFromServer=forbidden,limit=forbidden,onSnapshot=forbidden,query=forbidden,serverTimestamp=forbidden,where=forbidden,writeBatch=forbidden;" }));
  } }] });
const app = express();
app.use(express.static(resolve("dist")));
app.get("/course.js", (_, res) => res.type("js").send(compiled.outputFiles.find(f => f.path.endsWith(".js"))!.text));
app.get("/course.css", (_, res) => res.type("css").send(compiled.outputFiles.find(f => f.path.endsWith(".css"))!.text));
app.get("/learn/:subject", (_, res) => res.type("html").send('<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="/course.css"><body style="margin:0;background:#0b1220;color:white"><div id="root"></div><script src="/course.js"></script>'));
const server = app.listen(0, "127.0.0.1"); await new Promise<void>(r => server.once("listening", r));
const origin = `http://127.0.0.1:${(server.address() as any).port}`;
const { chromium, webkit } = await import(process.env.PLAYWRIGHT_MODULE ? pathToFileURL(process.env.PLAYWRIGHT_MODULE).href : "playwright");
const engine = process.env.COURSE_WEBKIT === "1" ? "webkit" : "chromium";
const browser = await (engine === "webkit" ? webkit.launch({ headless: true }) : chromium.launch({ headless: true, executablePath: "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe" }));
const output = resolve("../../outputs/course-pipeline", engine); mkdirSync(output, { recursive: true });
try {
  const page = await browser.newPage();
  const errors: string[] = [], external: string[] = [];
  page.on("pageerror", (e: Error) => errors.push(e.message));
  await page.route("**/*", async route => {
    if (!route.request().url().startsWith(origin)) { external.push(route.request().url()); await route.abort(); } else await route.continue();
  });
  for (const width of [1440, 390]) for (const subject of ["math", "history"]) {
    await page.setViewportSize({ width, height: 950 });
    // Real route adapter, static loader, hub model, session and content renderer.
    const sample = release.units.find(u => u.subjectId === subject && !!(u.content.ancientVisual || u.content.visual))!;
    const link = release.index.find(i => i.id === sample.id)!;
    await page.goto(origin + link.route);
    await page.getByText(sample.content.title, { exact: true }).first().waitFor();
    assert.equal(await page.evaluate(() => (window as any).firestoreCalls), 0);
    assert.equal(await page.locator(".sh-session").count(), 1);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), `${subject}/${width} overflow`);
    for (const image of await page.locator("img").all()) await image.evaluate((el: HTMLImageElement) => el.decode());
    await page.screenshot({ path: resolve(output, `${subject}-${width}.png`), fullPage: true });
    console.log(`${engine} ${subject}/${width}: static unit ${sample.id}, Firestore=0 PASS`);
  }
  assert.deepEqual(errors, []); assert.deepEqual(external, []);
} finally { await browser.close(); await new Promise<void>(r => server.close(() => r())); }
