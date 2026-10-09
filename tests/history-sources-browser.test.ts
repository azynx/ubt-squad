import assert from "node:assert/strict";
import { build } from "esbuild";
import express from "express";
import { mkdirSync, writeFileSync, readFileSync, readdirSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
const output = await build({
  stdin: {
    contents: `
import React from 'react';import {createRoot} from 'react-dom/client';
import {HistorySourcesGallery} from './src/features/historySources/HistorySourcesGallery';
import {HistoricalVisual} from './src/features/historySources/HistorySources';
import {FreeCourseCard} from './src/components/courses/FreeCourseCard';
import {FreeCourseFeatured} from './src/components/courses/FreeCourseFeatured';
const course={id:'history_chronicle',title:'Chronicle',theme:'amber',coverImage:'/story/covers/kazakhstan-history-cover.jpg',coverAlt:'Legacy should never load',historyAssetId:'chronicle-landscape',badges:[],description:'History',lessonCount:'6',estimatedTime:'10 min',difficulty:'UNT',ctaText:'Start',category:'story',onAction:()=>window.actions=(window.actions||0)+1};
createRoot(document.getElementById('root')).render(<React.StrictMode><HistorySourcesGallery/><section id="cards" style={{maxWidth:900,margin:'auto',padding:20}}><FreeCourseCard course={course}/><FreeCourseFeatured course={course}/></section><HistoricalVisual assetId="not_registered"/></React.StrictMode>);
`,
    resolveDir: process.cwd(),
    loader: "tsx",
  },
  bundle: true,
  external: ["/fonts/*"],
  write: false,
  outfile: "harness.js",
  format: "iife",
});
const cssfile = readdirSync("dist/assets").find((f) =>
  /^index-.*\.css$/.test(f),
)!;
const app = express();
app.use("/fonts", express.static("public/fonts"));
app.get(["/", "/dev/history-sources"], (_req, res) =>
  res
    .type("html")
    .send(
      '<!doctype html><html lang="kk"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="/harness.css"><body style="margin:0;background:#0b1220"><div id="root"></div><script src="/harness.js"></script></body></html>',
    ),
);
app.get("/harness.js", (_req, res) =>
  res
    .type("js")
    .send(output.outputFiles.find((f) => f.path.endsWith(".js"))!.text),
);
app.get("/harness.css", (_req, res) =>
  res
    .type("css")
    .send(
      readFileSync("dist/assets/" + cssfile, "utf8") +
        "\n" +
        output.outputFiles.find((f) => f.path.endsWith(".css"))!.text,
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
    "Isolated history sources preview: http://127.0.0.1:4195/dev/history-sources (no auth/data writes)",
  );
  await new Promise(() => {});
}
const { chromium, webkit } = await import(
  process.env.PLAYWRIGHT_MODULE
    ? pathToFileURL(process.env.PLAYWRIGHT_MODULE).href
    : "playwright"
);
const safari = process.env.HISTORY_WEBKIT === "1";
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
const artifacts = resolve("../../outputs/history-sources");
mkdirSync(artifacts, { recursive: true });
try {
  await page.goto(`http://127.0.0.1:${address.port}/`);
  await page
    .getByRole("heading", {
      name: "History sources / authenticity",
      exact: true,
    })
    .waitFor();
  assert.equal(
    await page
      .locator('[data-history-asset="legacy-history-cover"] img')
      .count(),
    0,
  );
  assert.equal(
    await page
      .locator('[data-history-asset="not_registered"] [role="status"]')
      .count(),
    1,
  );
  assert.equal(
    requests.some(
      (url) =>
        url.includes("kazakhstan-history-cover") || url.includes("wikimedia"),
    ),
    false,
  );
  const foundation = page.locator('[data-history-asset="khanate-context"]');
  for (const width of [320, 390, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth + 1,
      ),
      `overflow at ${width}`,
    );
    await foundation.locator(".hs-info").focus();
    await page.keyboard.press("Enter");
    const dialog = page.locator("dialog[open]");
    await dialog.waitFor();
    assert.match(await dialog.innerText(), /Масштаб, нақты маршрут/);
    assert.equal(await dialog.getByRole("link").count(), 1);
    const rect = await dialog.boundingBox();
    assert.ok(
      rect &&
        rect.x >= 0 &&
        rect.x + rect.width <= width + 1 &&
        rect.height <= 900,
    );
    await page.keyboard.press("Escape");
    await dialog.waitFor({ state: "hidden" });
    assert.equal(
      await foundation
        .locator(".hs-info")
        .evaluate((node: any) => node === document.activeElement),
      true,
    );
  }
  await page.getByRole("button", { name: "603 · Бөліну", exact: true }).click();
  const map = page.locator('[data-history-asset="chronicle-after"]');
  await map.locator(".hs-info").click();
  await page.locator("dialog[open]").waitFor();
  assert.equal(await page.locator("#selection").innerText(), "none");
  await page.getByRole("button", { name: "Жабу", exact: true }).click();
  await page
    .locator(".chronicle-map")
    .getByRole("button", { name: "Жетісу", exact: true })
    .last()
    .click();
  assert.equal(await page.locator("#selection").innerText(), "zhetysu");
  await map.locator(".hs-info").click();
  await page.locator("dialog[open]").waitFor();
  await page.keyboard.press("Escape");
  assert.equal(await page.locator("#selection").innerText(), "zhetysu");
  await page.getByRole("button", { name: "RU", exact: true }).click();
  await foundation.locator(".hs-info").click();
  await page.locator("dialog[open]").waitFor();
  assert.match(
    await page.locator("dialog[open]").innerText(),
    /Учебная схема SQUAD/,
  );
  assert.match(
    await page.locator("dialog[open]").innerText(),
    /точный маршрут и границы не показаны/,
  );
  await page.keyboard.press("Escape");
  await page
    .locator('[data-history-asset="legacy-history-cover"] .hs-info')
    .click();
  await page.locator("dialog[open]").waitFor();
  assert.match(
    await page.locator("dialog[open]").innerText(),
    /Тип не установлен/,
  );
  assert.match(
    await page.locator("dialog[open]").innerText(),
    /не разрешено к показу/,
  );
  await page.keyboard.press("Escape");
  await page.locator("#cards .hs-info").first().click();
  await page.locator("dialog[open]").waitFor();
  assert.equal(await page.evaluate(() => (window as any).actions || 0), 0);
  await page.keyboard.press("Escape");
  await page
    .locator("#cards")
    .getByRole("button", { name: "Start", exact: true })
    .first()
    .click();
  assert.equal(await page.evaluate(() => (window as any).actions), 1);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.evaluate(() => scrollTo(0, 0));
  await page.screenshot({
    path: resolve(
      artifacts,
      `history-${safari ? "webkit" : "chromium"}-390.png`,
    ),
  });
  await foundation.locator(".hs-info").click();
  await page.locator("dialog[open]").waitFor();
  await page.screenshot({
    path: resolve(
      artifacts,
      `source-${safari ? "webkit" : "chromium"}-390.png`,
    ),
  });
  await page.keyboard.press("Escape");
  assert.equal(
    requests.some(
      (url) =>
        url.includes("kazakhstan-history-cover") || url.includes("wikimedia"),
    ),
    false,
  );
  assert.deepEqual(errors, []);
  writeFileSync(
    resolve(artifacts, `${safari ? "webkit" : "chromium"}-report.json`),
    JSON.stringify(
      {
        passed: true,
        widths: [320, 390, 768, 1440],
        languages: ["kk", "ru"],
        errors,
        externalMediaRequests: false,
      },
      null,
      2,
    ),
  );
  console.log(`${safari ? "WebKit" : "Chromium"} history sources PASS`);
} finally {
  await browser.close();
  await new Promise<void>((r) => server.close(() => r()));
}
