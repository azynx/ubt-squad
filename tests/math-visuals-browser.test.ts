import assert from "node:assert/strict";
import { build } from "esbuild";
import express from "express";
import { mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { demoSpecs } from "../src/features/mathVisuals/demoSpecs";
const artifacts = resolve("../../outputs/math-visuals");
mkdirSync(artifacts, { recursive: true });
const output = await build({
  stdin: {
    contents: `import React from 'react';import{createRoot}from'react-dom/client';import{MathVisualGallery}from'./src/features/mathVisuals/MathVisualGallery';import{MathVisual}from'./src/features/mathVisuals/MathVisual';createRoot(document.getElementById('root')).render(<React.StrictMode><MathVisualGallery/><div id="invalid"><MathVisual visual={{type:'triangle',points:[null]}}/></div></React.StrictMode>);`,
    resolveDir: process.cwd(),
    loader: "tsx",
  },
  bundle: true,
  external: ["/fonts/*"],
  write: false,
  outfile: "gallery.js",
  format: "iife",
});
const app = express();
app.use("/fonts", express.static("public/fonts"));
app.get("/", (_req, res) =>
  res
    .type("html")
    .send(
      '<!doctype html><html lang="kk"><meta name="viewport" content="width=device-width,initial-scale=1"><body style="margin:0"><link rel="stylesheet" href="/gallery.css"><div id="root"></div><script src="/gallery.js"></script></body></html>',
    ),
);
app.get("/gallery.js", (_req, res) =>
  res
    .type("js")
    .send(output.outputFiles.find((f) => f.path.endsWith(".js"))!.text),
);
app.get("/gallery.css", (_req, res) =>
  res
    .type("css")
    .send(output.outputFiles.find((f) => f.path.endsWith(".css"))!.text),
);
const server = app.listen(0, "127.0.0.1");
await new Promise<void>((r) => server.once("listening", r));
const address = server.address();
assert.ok(address && typeof address !== "string");
const { chromium, webkit } = await import(
  process.env.PLAYWRIGHT_MODULE
    ? pathToFileURL(process.env.PLAYWRIGHT_MODULE).href
    : "playwright"
);
const safari = process.env.MATH_WEBKIT === "1";
const browser = await (safari
  ? webkit.launch({ headless: true })
  : chromium.launch({
      executablePath:
        "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
      headless: true,
    }));
const page = await browser.newPage();
const errors: string[] = [];
page.on("pageerror", (e: Error) => errors.push(e.message));
try {
  await page.goto(`http://127.0.0.1:${address.port}/`);
  await page
    .getByRole("heading", { name: "Үшбұрыш · Triangle", exact: true })
    .waitFor();
  assert.equal(await page.locator("#invalid [role=status]").count(), 1);
  assert.equal(
    await page.locator("svg.mv-canvas").count(),
    demoSpecs.length + 1,
  );
  assert.equal(await page.locator("msqrt").count(), 2);
  assert.ok((await page.locator("msup").count()) >= 4);
  assert.equal(await page.locator("mfrac").count(), 1);
  assert.equal(await page.locator("msub").count(), 1);
  assert.equal(
    await page
      .locator("math")
      .evaluateAll((nodes: any[]) =>
        nodes.some((n) => n.textContent.includes("sqrt(")),
      ),
    false,
  );
  assert.ok(await page.locator('[data-element="altitude"]').count());
  assert.ok(await page.locator('[data-element="side:2"].mv-highlight').count());
  assert.equal(
    await page
      .locator("svg.mv-canvas")
      .evaluateAll((nodes: any[]) =>
        nodes.every(
          (n) =>
            n.querySelector("title")?.textContent &&
            n.querySelector("desc")?.textContent,
        ),
      ),
    true,
  );
  const ids = await page
    .locator("[id]")
    .evaluateAll((nodes: any[]) => nodes.map((n) => n.id));
  assert.equal(new Set(ids).size, ids.length);
  for (const width of [320, 390, 768, 1440])
    for (const theme of ["Warm paper", "Dark Focus"]) {
      await page.setViewportSize({ width, height: 900 });
      await page.getByRole("button", { name: theme, exact: true }).click();
      const dimensions = await page
        .locator("svg.mv-canvas")
        .evaluateAll((nodes: any[]) =>
          nodes.map((n) => {
            const box = n.getBoundingClientRect();
            return {
              left: box.left,
              right: box.right,
              width: box.width,
              height: box.height,
              labelSize:
                (parseFloat(
                  getComputedStyle(n.querySelector(".mv-label")).fontSize,
                ) *
                  box.width) /
                360,
            };
          }),
        );
      assert.ok(
        dimensions.every(
          (d: any) =>
            d.left >= 0 &&
            d.right <= width &&
            d.width > 245 &&
            Math.abs(d.height / d.width - 280 / 360) < 0.01 &&
            d.labelSize >= 11.5,
        ),
        `${width} ${theme}: ${JSON.stringify(dimensions)}`,
      );
      assert.ok(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      );
      await page.locator(".mv-gallery").screenshot({
        path: resolve(
          artifacts,
          `${safari ? "webkit" : "chromium"}-${width}-${theme === "Warm paper" ? "paper" : "dark"}.png`,
        ),
        animations: "disabled",
      });
    }
  await page
    .getByRole("button", { name: "Қате қатынасты тексеру", exact: true })
    .click();
  assert.equal(
    await page.locator(".mv-composition[data-state=misconception]").count(),
    1,
  );
  assert.ok(
    await page
      .locator('.mv-composition [data-element="side:0"].mv-highlight')
      .count(),
  );
  await page
    .getByRole("button", { name: "Байланысты көрсету", exact: true })
    .click();
  assert.equal(
    await page.locator(".mv-composition[data-state=explain]").count(),
    1,
  );
  assert.equal(
    await page.locator('.mv-composition [data-element^="square:"]').count(),
    3,
  );
  await page.getByLabel("Бұрыш / Угол", { exact: true }).fill("90");
  await page.getByText("tan: ∄", { exact: true }).waitFor();
  assert.ok(await page.getByText("tan: ∄", { exact: true }).count());
  await page.getByLabel("Бұрыш / Угол", { exact: true }).focus();
  await page.keyboard.press("ArrowLeft");
  await page.waitForTimeout(450);
  assert.equal(
    await page.getByLabel("Бұрыш / Угол", { exact: true }).inputValue(),
    "75",
  );
  await page.getByLabel("Ығысу / Сдвиг", { exact: true }).fill("1");
  assert.ok(
    (await page.locator('[data-element="f"]').getAttribute("d"))?.includes("M"),
  );
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.waitForFunction(
    () =>
      window.matchMedia("(prefers-reduced-motion: reduce)").matches &&
      Array.from(
        document.querySelectorAll(
          ".mv-draw,.mv-square,.mv-point,.mv-pulse,.mv-emphasize",
        ),
      ).every((n) => getComputedStyle(n).animationName === "none"),
  );
  const animations = await page
    .locator(".mv-canvas")
    .evaluateAll((nodes: any[]) =>
      nodes.flatMap((n) =>
        Array.from(
          n.querySelectorAll(".mv-draw,.mv-square,.mv-point,.mv-pulse"),
        ).map((c: any) => getComputedStyle(c).animationName),
      ),
    );
  assert.ok(animations.every((a: string) => a === "none"));
  await page.getByLabel("Бұрыш / Угол", { exact: true }).fill("180");
  await page.getByText("θ = 180°", { exact: true }).waitFor();
  assert.ok(await page.getByText("θ = 180°", { exact: true }).count());
  assert.deepEqual(errors, []);
  writeFileSync(
    resolve(artifacts, `${safari ? "webkit" : "chromium"}-result.json`),
    JSON.stringify(
      {
        passed: true,
        widths: [320, 390, 768, 1440],
        themes: ["paper", "dark"],
        reducedMotion: true,
        errors,
      },
      null,
      2,
    ),
  );
  console.log(
    "PASS math visuals:",
    safari ? "WebKit" : "Chromium",
    "responsive, labels, highlights, invalid JSON, MathML, keyboard and reduced motion",
  );
} finally {
  await browser.close();
  server.close();
}
